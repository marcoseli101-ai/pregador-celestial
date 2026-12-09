import { supabase } from "@/integrations/supabase/client";

/**
 * Retorna o token de acesso do usuário logado para chamadas autenticadas
 * às Edge Functions.
 *
 * A-01: retorna `null` quando não há sessão. As Edge Functions de IA/TTS
 * exigem usuário autenticado e rejeitam a chave publicável (anon) com 401,
 * então os chamadores devem tratar `null` exibindo "faça login" em vez de
 * enviar a chave anônima como se fosse um token de usuário.
 */
export async function getAuthToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token ?? null;
}
