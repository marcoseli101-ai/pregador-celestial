// Funções compartilhadas de segurança para as Edge Functions (A-01).
//
// - Exige um usuário autenticado: valida o token JWT de sessão com
//   `supabase.auth.getUser()`. A chave publicável (anon) NÃO é aceita como
//   sessão de usuário — ela passa na verificação JWT do gateway, mas não
//   corresponde a nenhum usuário, então `getUser()` a rejeita.
// - Restringe o CORS aos domínios oficiais do projeto. Origens fora da
//   lista não recebem `Access-Control-Allow-Origin` e o navegador bloqueia
//   a leitura da resposta.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ALLOWED_ORIGINS = [
  "https://pregador.site",
  "http://localhost:8080",
];

const ALLOWED_HEADERS =
  "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version";

export function getCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") ?? "";
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": ALLOWED_HEADERS,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (ALLOWED_ORIGINS.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function unauthorized(req: Request, message: string): Response {
  return new Response(JSON.stringify({ error: message }), {
    status: 401,
    headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
  });
}

export async function requireAuth(
  req: Request,
): Promise<{ user: { id: string; email?: string } } | { error: Response }> {
  const header = req.headers.get("Authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "").trim();

  if (!token) {
    return {
      error: unauthorized(
        req,
        "Não autenticado. Faça login para usar este recurso.",
      ),
    };
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !anonKey) {
    return {
      error: unauthorized(req, "Autenticação indisponível no servidor."),
    };
  }

  const supabase = createClient(supabaseUrl, anonKey);
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return {
      error: unauthorized(
        req,
        "Sessão inválida ou expirada. Faça login novamente.",
      ),
    };
  }

  return { user: data.user };
}
