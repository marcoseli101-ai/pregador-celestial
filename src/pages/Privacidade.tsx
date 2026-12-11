import { Link } from "react-router-dom";
import { Shield, Mail, ArrowLeft, FileText } from "lucide-react";
import { AnimatedPage, AnimatedSection } from "@/components/AnimatedSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const Privacidade = () => {
  return (
    <AnimatedPage className="container py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <AnimatedSection className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
            <Shield className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">
            Política de <span className="text-gradient-gold">Privacidade</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Pregador Fiel (pregador.site) — Última atualização: dezembro de 2026
          </p>
        </AnimatedSection>

        <Card className="glass-card border-border/80">
          <CardContent className="p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-foreground/90">
            <section className="space-y-2">
              <h2 className="font-serif text-lg font-bold text-foreground">
                1. Dados coletados
              </h2>
              <p className="text-muted-foreground">
                Ao criar uma conta ou entrar com sua conta Google, coletamos apenas as
                informações básicas necessárias para sua identificação: <strong>nome</strong>,{" "}
                <strong>e-mail</strong> e <strong>foto de perfil</strong> (quando fornecida pelo
                provedor de login). Também armazenamos os conteúdos que você salva voluntariamente na
                plataforma, como esboços de pregações, anotações pessoais, marcadores de versículos,
                progresso de leitura bíblica e pontuações nos questionários.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-lg font-bold text-foreground">
                2. Como usamos seus dados
              </h2>
              <p className="text-muted-foreground">
                Suas informações são utilizadas exclusivamente para autenticar seu acesso, manter
                seus estudos e sermões sincronizados entre dispositivos e viabilizar os recursos da
                sua Área do Pregador.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-lg font-bold text-foreground">
                3. Uso de Inteligência Artificial
              </h2>
              <p className="text-muted-foreground">
                Os recursos assistidos por Inteligência Artificial (como estruturação de esboços,
                chat teológico, comentários bíblicos, dicionário Hebraico/Grego, geração de slides,
                questionários e narração em áudio) exigem login e processam apenas o texto ou
                referência enviada no momento da consulta para gerar a resposta solicitada.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-lg font-bold text-foreground">
                4. Sem venda ou compartilhamento comercial de dados
              </h2>
              <p className="text-muted-foreground">
                Nós <strong>não vendemos, não alugamos e não comercializamos</strong> seus dados
                pessoais com terceiros. Os dados da conta e dos seus estudos são armazenados com
                segurança na infraestrutura do Supabase com controle de acesso por usuário.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-lg font-bold text-foreground">
                5. Seus direitos e exclusão de conta
              </h2>
              <p className="text-muted-foreground">
                Você pode solicitar o acesso, correção ou exclusão da sua conta e de todos os dados
                associados a qualquer momento entrando em contato pelo e-mail abaixo.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-lg font-bold text-foreground">
                6. Contato
              </h2>
              <p className="text-muted-foreground">
                Em caso de dúvidas sobre esta Política de Privacidade ou sobre seus dados, entre em
                contato pelo e-mail{" "}
                <a
                  href="mailto:pregadorcelestial@gmail.com"
                  className="text-amber-500 hover:underline font-medium inline-flex items-center gap-1"
                >
                  <Mail className="h-3.5 w-3.5" /> pregadorcelestial@gmail.com
                </a>{" "}
                ou acesse{" "}
                <a
                  href="https://pregador.site"
                  className="text-amber-500 hover:underline font-medium"
                >
                  https://pregador.site
                </a>
                .
              </p>
            </section>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/termos">
            <Button variant="outline" size="sm" className="gap-1.5">
              <FileText className="h-4 w-4" /> Ler Termos de Uso
            </Button>
          </Link>
          <Link to="/">
            <Button variant="ghost" size="sm" className="gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Voltar ao Início
            </Button>
          </Link>
        </div>
      </div>
    </AnimatedPage>
  );
};

export default Privacidade;
