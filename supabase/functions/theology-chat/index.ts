import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getCorsHeaders, requireAuth } from "../_shared/auth.ts";

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const auth = await requireAuth(req);
  if ("error" in auth) return auth.error;

  try {
    const { messages, context } = await req.json();

    // A-01: limite de entrada — evita abuso do modelo com payloads gigantes.
    const badRequest = (message: string) =>
      new Response(JSON.stringify({ error: message }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) {
      return badRequest("Envie de 1 a 20 mensagens.");
    }
    let totalChars = 0;
    for (const m of messages) {
      if (
        !m || typeof m !== "object" ||
        (m.role !== "user" && m.role !== "assistant" && m.role !== "system") ||
        typeof m.content !== "string"
      ) {
        return badRequest("Formato de mensagem inválido.");
      }
      totalChars += m.content.length;
      if (m.content.length > 4000 || totalChars > 20000) {
        return badRequest(
          "Mensagem muito longa. Limite de 4.000 caracteres por mensagem e 20.000 no total.",
        );
      }
    }
    if (context !== undefined && (typeof context !== "string" || context.length > 2000)) {
      return badRequest("Contexto muito longo (máximo de 2.000 caracteres).");
    }

    const apiKey =
      Deno.env.get("GEMINI_API_CHATGPT") ||
      Deno.env.get("OPENAI_API_KEY") ||
      Deno.env.get("CHATGPT_API_KEY") ||
      Deno.env.get("GEMINI_API_KEY") ||
      Deno.env.get("LOVABLE_API_KEY");

    if (!apiKey) throw new Error("Chave de IA não configurada no Supabase.");

    const cleanKey = apiKey.replace(/^["']|["']$/g, "").trim();
    const isOpenAI = cleanKey.startsWith("sk-proj-") || cleanKey.startsWith("sk-");

    const systemPrompt = `Você é um professor de teologia das Assembleias de Deus (CGADB — Convenção Geral das Assembleias de Deus no Brasil). Responda dúvidas teológicas com profundidade acadêmica e fidelidade à doutrina pentecostal clássica.

Contexto atual do aluno: ${context || "Curso de Teologia CGADB"}

Diretrizes:
- Siga fielmente o Credo das Assembleias de Deus e as posições doutrinárias da CGADB
- Enfatize a atualidade dos dons espirituais, o batismo no Espírito Santo com evidência de línguas, e a segunda vinda pré-milenista e pré-tribulacionista
- Cite versículos bíblicos relevantes abundantemente
- Quando apropriado, mencione termos nos idiomas originais (hebraico/grego/aramaico)
- Referencie publicações da CPAD e lições da Escola Bíblica Dominical quando relevante
- Use linguagem acessível mas teologicamente precisa
- Seja pastoral e encorajador
- Use markdown para formatar (negrito, listas, títulos)
- Respostas em português do Brasil`;

    let response: Response;

    if (isOpenAI) {
      response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cleanKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "system", content: systemPrompt }, ...messages],
          stream: true,
          temperature: 0.5,
        }),
      });
    } else if (cleanKey.startsWith("AIza")) {
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${cleanKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: messages.map((m: any) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }]
          }))
        })
      });
    } else {
      response = await fetch(`https://ai.gateway.lovable.dev/v1/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cleanKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [{ role: "system", content: systemPrompt }, ...messages],
          stream: true,
        }),
      });
    }

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Ocorreu um erro ao processar sua solicitação. Tente novamente." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Ocorreu um erro ao processar sua solicitação. Tente novamente." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "Ocorreu um erro ao processar sua solicitação. Tente novamente." }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("theology-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Erro desconhecido" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
