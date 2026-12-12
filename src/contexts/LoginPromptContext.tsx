import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { User } from "@supabase/supabase-js";
import { Mail, Lock, User as UserIcon, LogIn } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { shareContent } from "@/lib/share";
import {
  clearPendingAuthAction,
  getResumableActionHandler,
  PendingActionDescriptor,
  readPendingAuthAction,
  registerResumableAction,
  savePendingAuthAction,
  subscribeResumableActions,
} from "@/lib/pendingAuthAction";
import { toast } from "sonner";

type PendingAuthAction = (authedUser: User) => void | Promise<void>;

interface LoginPromptContextType {
  /** Returns true if user is logged in. Opens login dialog otherwise and returns false. */
  requireLogin: (message?: string) => boolean;
  /** Runs `action` immediately if authenticated, or opens login modal and runs it once authenticated. */
  requireLoginAction: (
    action: PendingAuthAction,
    message?: string,
    descriptor?: PendingActionDescriptor
  ) => void;
  openLogin: (message?: string) => void;
  closeLogin: () => void;
}

const LoginPromptContext = createContext<LoginPromptContextType | undefined>(undefined);

export function LoginPromptProvider({ children }: { children: ReactNode }) {
  const { user, signIn, signUp, signInWithGoogle } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [promptMessage, setPromptMessage] = useState<string | null>(null);
  const [tab, setTab] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [registryVersion, setRegistryVersion] = useState(0);
  const pendingActionRef = useRef<PendingAuthAction | null>(null);
  const pendingDescriptorRef = useRef<PendingActionDescriptor | null>(null);

  useEffect(() => {
    return subscribeResumableActions(() => {
      setRegistryVersion((v) => v + 1);
    });
  }, []);

  useEffect(() => {
    return registerResumableAction("compartilhar-versiculo", async (params) => {
      const text = typeof params?.text === "string" ? params.text : "";
      const title = typeof params?.title === "string" ? params.title : undefined;
      if (!text.trim()) {
        toast.info("Você entrou. Clique novamente para continuar.");
        return;
      }
      const ok = await shareContent(text, title);
      if (!ok) {
        toast.info("Você entrou. Clique novamente para continuar.");
      }
    });
  }, []);

  const openLogin = useCallback((message?: string) => {
    pendingActionRef.current = null;
    pendingDescriptorRef.current = null;
    setPromptMessage(message ?? null);
    setOpen(true);
  }, []);

  const closeLogin = useCallback(() => {
    setOpen(false);
    setPromptMessage(null);
    pendingActionRef.current = null;
    pendingDescriptorRef.current = null;
  }, []);

  const requireLogin = useCallback(
    (message?: string) => {
      if (user) return true;
      pendingActionRef.current = null;
      pendingDescriptorRef.current = null;
      setPromptMessage(message ?? null);
      setOpen(true);
      return false;
    },
    [user]
  );

  const requireLoginAction = useCallback(
    (
      action: PendingAuthAction,
      message?: string,
      descriptor?: PendingActionDescriptor
    ) => {
      if (user) {
        void action(user);
        return;
      }
      pendingActionRef.current = action;
      pendingDescriptorRef.current = descriptor ?? {
        id: "aviso-continuar",
        rota: `${window.location.pathname}${window.location.search}`,
      };
      setPromptMessage(message ?? null);
      setOpen(true);
    },
    [user]
  );

  // Retoma ação em memória (login por e-mail/senha na mesma aba)
  useEffect(() => {
    if (user && pendingActionRef.current) {
      const pending = pendingActionRef.current;
      pendingActionRef.current = null;
      pendingDescriptorRef.current = null;
      clearPendingAuthAction();
      setOpen(false);
      setPromptMessage(null);
      void pending(user);
    }
  }, [user]);

  // Retoma ação persistida em sessionStorage após redirect do Google OAuth
  useEffect(() => {
    if (!user || pendingActionRef.current) return;

    const pending = readPendingAuthAction();
    if (!pending) return;

    const currentRoute = `${location.pathname}${location.search}`;
    if (
      pending.rota &&
      pending.rota !== currentRoute &&
      pending.rota !== location.pathname
    ) {
      navigate(pending.rota, { replace: true });
      return;
    }

    if (pending.id === "aviso-continuar") {
      clearPendingAuthAction();
      toast.info("Você entrou. Clique novamente para continuar.");
      return;
    }

    const handler = getResumableActionHandler(pending.id);
    if (handler) {
      clearPendingAuthAction();
      void handler(pending.params);
      return;
    }

    const timer = window.setTimeout(() => {
      const delayedHandler = getResumableActionHandler(pending.id);
      clearPendingAuthAction();
      if (delayedHandler) {
        void delayedHandler(pending.params);
      } else {
        toast.info("Você entrou. Clique novamente para continuar.");
      }
    }, 500);

    return () => window.clearTimeout(timer);
  }, [user, location.pathname, location.search, registryVersion, navigate]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen);
      if (!nextOpen) {
        setPromptMessage(null);
        if (!user) {
          pendingActionRef.current = null;
          pendingDescriptorRef.current = null;
        }
      }
    },
    [user]
  );

  const friendlyError = (msg: string): string => {
    const m = (msg || "").toLowerCase();
    if (m.includes("invalid login") || m.includes("invalid_grant") || m.includes("invalid credentials")) {
      return "E-mail ou senha incorretos. Verifique os dados digitados.";
    }
    if (m.includes("email not confirmed") || m.includes("not confirmed")) {
      return "Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada ou solicite reenvio na página de login.";
    }
    if (m.includes("user not found")) {
      return "Nenhuma conta encontrada com este e-mail. Crie uma conta na aba 'Cadastrar'.";
    }
    if (m.includes("user already registered") || m.includes("already registered") || m.includes("already exists")) {
      return "Você já tem uma conta com este e-mail. Entre com seu e-mail e senha ou com o Google.";
    }
    if (m.includes("password should be") || m.includes("weak_password")) {
      return "A senha deve ter pelo menos 6 caracteres.";
    }
    if (m.includes("rate limit") || m.includes("too many requests")) {
      return "Muitas tentativas. Aguarde alguns minutos antes de tentar novamente.";
    }
    return msg || "Erro ao processar autenticação. Tente novamente.";
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      toast.error("Preencha o e-mail e a senha.");
      return;
    }
    setLoading(true);
    try {
      await signIn(cleanEmail, password);
      setOpen(false);
      setEmail(""); setPassword("");
    } catch (err: any) {
      toast.error(friendlyError(err?.message || ""));
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      toast.error("Preencha o e-mail.");
      return;
    }
    if (password.length < 6) { 
      toast.error("A senha deve ter pelo menos 6 caracteres"); 
      return; 
    }
    setLoading(true);
    try {
      await signUp(cleanEmail, password, name);
      setTab("login");
    } catch (err: any) {
      toast.error(friendlyError(err?.message || ""));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    if (pendingDescriptorRef.current) {
      savePendingAuthAction(pendingDescriptorRef.current);
    }
    try {
      await signInWithGoogle();
      setOpen(false);
    } catch (err: any) {
      clearPendingAuthAction();
      toast.error(friendlyError(err?.message || "Erro ao conectar com o Google"));
      setGoogleLoading(false);
    }
  };

  return (
    <LoginPromptContext.Provider value={{ requireLogin, requireLoginAction, openLogin, closeLogin }}>
      {children}
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-center">Entre para continuar</DialogTitle>
            <DialogDescription className="text-center">
              {promptMessage || "Salve seus estudos e acesse seu histórico em qualquer lugar."}
            </DialogDescription>
          </DialogHeader>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Entrar</TabsTrigger>
              <TabsTrigger value="cadastro">Cadastrar</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4 mt-4">
                <div>
                  <Label>E-mail</Label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" className="w-full rounded-lg border border-input bg-background px-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                </div>
                <div>
                  <Label>Senha</Label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-lg border border-input bg-background px-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                </div>
                <Button type="submit" disabled={loading} className="w-full bg-gradient-gold text-background hover:opacity-90 gap-2">
                  <LogIn className="h-4 w-4" /> {loading ? "Entrando..." : "Entrar"}
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="cadastro">
              <form onSubmit={handleSignUp} className="space-y-4 mt-4">
                <div>
                  <Label>Nome Completo</Label>
                  <div className="relative mt-1">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome" className="w-full rounded-lg border border-input bg-background px-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                </div>
                <div>
                  <Label>E-mail</Label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" className="w-full rounded-lg border border-input bg-background px-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                </div>
                <div>
                  <Label>Senha</Label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" className="w-full rounded-lg border border-input bg-background px-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                </div>
                <Button type="submit" disabled={loading} className="w-full bg-gradient-gold text-background hover:opacity-90 gap-2">
                  <UserIcon className="h-4 w-4" /> {loading ? "Criando..." : "Criar Conta"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          {/* Divisor Google */}
          <div className="relative my-3">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border/80" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase">
              <span className="bg-card px-2 text-muted-foreground font-medium">ou continue com</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={googleLoading}
            onClick={handleGoogleLogin}
            className="w-full h-10 rounded-xl border-border/80 hover:bg-accent/15 flex items-center justify-center gap-2.5 font-semibold text-xs transition-all shadow-xs"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{googleLoading ? "Conectando ao Google..." : "Continuar com o Google"}</span>
          </Button>
        </DialogContent>
      </Dialog>
    </LoginPromptContext.Provider>
  );
}

export function useLoginPrompt() {
  const ctx = useContext(LoginPromptContext);
  if (!ctx) throw new Error("useLoginPrompt must be used within LoginPromptProvider");
  return ctx;
}