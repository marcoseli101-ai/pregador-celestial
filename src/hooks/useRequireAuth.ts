import { useAuth } from "@/contexts/AuthContext";
import { useLoginPrompt } from "@/contexts/LoginPromptContext";

/**
 * Guard reutilizável para ações protegidas por autenticação.
 * Permite navegação livre no site e exige login apenas quando o usuário
 * interage com recursos de IA/TTS ou ações autenticadas, retomando a ação
 * pendente automaticamente após o login.
 */
export function useRequireAuth() {
  const { user, loading } = useAuth();
  const { requireLogin, requireLoginAction, openLogin, closeLogin } = useLoginPrompt();

  return {
    user,
    isAuthenticated: Boolean(user),
    authLoading: loading,
    requireLogin,
    requireLoginAction,
    openLogin,
    closeLogin,
  };
}
