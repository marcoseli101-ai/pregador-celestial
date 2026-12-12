import { useState, useEffect, useCallback } from "react";
import { supabase, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "@/integrations/supabase/client";
import { getAuthToken } from "@/lib/auth-helpers";
import { useAuth } from "@/contexts/AuthContext";

export interface DailyDevotional {
  id: string;
  data: string;
  titulo: string;
  versiculo_base: string;
  conteudo: string;
  created_at: string;
}

function getTodaySaoPaulo(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const brasiliaMs = utcMs - 3 * 60 * 60000;
    return new Date(brasiliaMs).toISOString().split("T")[0];
  }
}

// Deduplica chamadas simultâneas para a mesma data/modo (ex.: Index + DailyEngagementHub)
const inFlightByKey = new Map<string, Promise<DailyDevotional | null>>();

async function loadDailyDevotional(
  today: string,
  hasSession: boolean,
  onGenerating: (value: boolean) => void,
): Promise<DailyDevotional | null> {
  const { data, error: fetchError } = await supabase
    .from("devocional_diario" as any)
    .select("*")
    .eq("data", today)
    .maybeSingle();

  if (fetchError) {
    console.error("Fetch daily devotional error:", fetchError);
    throw new Error("Erro ao buscar devocional");
  }

  if (data) {
    return data as unknown as DailyDevotional;
  }

  // Sem sessão: apenas leitura pública na tabela, nunca chama Edge Function de IA
  if (!hasSession) {
    return null;
  }

  const token = await getAuthToken();
  if (!token) {
    return null;
  }

  onGenerating(true);
  try {
    const url = `${SUPABASE_URL}/functions/v1/generate-daily-devotional`;
    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({}),
    });

    if (!resp.ok) {
      const errData = await resp.json().catch(() => ({}));
      throw new Error(errData.error || "Erro ao gerar devocional");
    }

    const { data: newData } = await supabase
      .from("devocional_diario" as any)
      .select("*")
      .eq("data", today)
      .maybeSingle();

    return (newData as unknown as DailyDevotional) ?? null;
  } finally {
    onGenerating(false);
  }
}

export function useDailyDevotional() {
  const { user, loading: authLoading } = useAuth();
  const [devotional, setDevotional] = useState<DailyDevotional | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notGeneratedYet, setNotGeneratedYet] = useState(false);

  const hasSession = Boolean(user);

  const fetchToday = useCallback(async () => {
    if (authLoading) return;
    setLoading(true);
    setError(null);
    setNotGeneratedYet(false);

    const today = getTodaySaoPaulo();
    const key = `${today}:${hasSession ? "auth" : "anon"}`;

    let request = inFlightByKey.get(key);
    if (!request) {
      request = loadDailyDevotional(today, hasSession, setGenerating).finally(() => {
        inFlightByKey.delete(key);
      });
      inFlightByKey.set(key, request);
    }

    try {
      const result = await request;
      setDevotional(result);
      setNotGeneratedYet(!result);
    } catch (e) {
      console.error("Generate daily devotional error:", e);
      setError(e instanceof Error ? e.message : "Erro ao gerar devocional");
    } finally {
      setGenerating(false);
      setLoading(false);
    }
  }, [authLoading, hasSession]);

  useEffect(() => {
    if (!authLoading) {
      void fetchToday();
    }
  }, [authLoading, fetchToday]);

  return { devotional, loading, generating, error, notGeneratedYet, refetch: fetchToday };
}
