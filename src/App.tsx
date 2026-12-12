import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { LoginPromptProvider } from "@/contexts/LoginPromptContext";
import { Layout } from "@/components/Layout";
import { AdminRoute } from "@/components/AdminRoute";
import { InstallPWAPrompt } from "@/components/InstallPWAPrompt";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import Index from "./pages/Index";
import EstudoBiblico from "./pages/EstudoBiblico";
import GeradorPregacoes from "./pages/GeradorPregacoes";
import Biblioteca from "./pages/Biblioteca";
import CursoTeologia from "./pages/CursoTeologia";
import Dicionario from "./pages/Dicionario";
import Questionarios from "./pages/Questionarios";
import Devocional from "./pages/Devocional";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import AreaPregador from "./pages/AreaPregador";
import PlanoLeitura from "./pages/PlanoLeitura";
import NotasPessoais from "./pages/NotasPessoais";
import Marcadores from "./pages/Marcadores";
import HarpaCrista from "./pages/HarpaCrista";
import Downloads from "./pages/Downloads";
import EscolaBiblica from "./pages/EscolaBiblica";
import Privacidade from "./pages/Privacidade";
import Termos from "./pages/Termos";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <LoginPromptProvider>
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/login" element={<Login />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/" element={<Index />} />
                  <Route path="/estudo-biblico" element={<EstudoBiblico />} />
                  <Route path="/plano-leitura" element={<PlanoLeitura />} />
                  <Route path="/gerador-pregacoes" element={<GeradorPregacoes />} />
                  <Route path="/gerador" element={<Navigate to="/gerador-pregacoes" replace />} />
                  <Route path="/pregacao" element={<Navigate to="/gerador-pregacoes" replace />} />
                  <Route path="/biblioteca" element={<Biblioteca />} />
                  <Route path="/curso-teologia" element={<CursoTeologia />} />
                  <Route path="/dicionario" element={<Dicionario />} />
                  <Route path="/questionarios" element={<Questionarios />} />
                  <Route path="/devocional" element={<Devocional />} />
                  <Route path="/area-pregador" element={<AreaPregador />} />
                  <Route path="/notas" element={<NotasPessoais />} />
                  <Route path="/marcadores" element={<Marcadores />} />
                  <Route path="/harpa" element={<HarpaCrista />} />
                  <Route path="/downloads" element={<Downloads />} />
                  <Route path="/ebd" element={<EscolaBiblica />} />
                  <Route path="/escola-biblica" element={<Navigate to="/ebd" replace />} />
                  <Route path="/privacidade" element={<Privacidade />} />
                  <Route path="/termos" element={<Termos />} />
                </Route>
                <Route element={<AdminRoute><Layout /></AdminRoute>}>
                  <Route path="/admin" element={<Admin />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
              <InstallPWAPrompt />
            </LoginPromptProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
