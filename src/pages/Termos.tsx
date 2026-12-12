import { Link } from "react-router-dom";
import { FileText, Mail, ArrowLeft, Shield } from "lucide-react";
import { AnimatedPage, AnimatedSection } from "@/components/AnimatedSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const Termos = () => {
  return (
    <AnimatedPage className="container py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <AnimatedSection className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
            <FileText className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">
            Termos de <span className="text-gradient-gold">Uso</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Pregador Fiel (pregador.site) — Última atualização: dezembro de 2026
          </p>
        </AnimatedSection>

        <Card className="glass-card border-border/80">
          <CardContent className="p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-foreground/90">
            <section className="space-y-2">
              <h2 className="font-serif text-lg font-bold text-foreground">
                1. Sobre a plataforma
              </h2>
              <p className="text-muted-foreground">
                O <strong>Pregador Fiel</strong> (<code>pregador.site</code>) é uma plataforma
                cristã de apoio ao estudo bíblico, devocional diário, hinos e preparo ministerial.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-lg font-bold text-foreground">
                2. Acesso e conta de usuário
              </h2>
              <p className="text-muted-foreground">
                A navegação pelos conteúdos públicos da plataforma é livre. O uso de ferramentas
                interativas com Inteligência Artificial e o salvamento pessoal de estudos exigem
                autenticação por e-mail/senha ou via login com o Google.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-lg font-bold text-foreground">
                3. Conteúdo gerado por Inteligência Artificial
              </h2>
              <p className="text-muted-foreground">
                Os esboços, comentários, respostas do chat teológico, slides, definições e
                questionários gerados por IA têm caráter auxiliar para estudo e preparo. Cabe ao
                usuário revisar todas as referências bíblicas, citações e aplicações antes de
                utilizá-las em ministrações ou publicações.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-lg font-bold text-foreground">
                4. Uso adequado da plataforma
              </h2>
              <p className="text-muted-foreground">
                O usuário compromete-se a utilizar a plataforma de forma ética e respeitosa, sendo
                proibido o uso abusivo, automatizado em massa ou que contrarie a legislação vigente.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-lg font-bold text-foreground">
                5. Privacidade e proteção de dados
              </h2>
              <p className="text-muted-foreground">
                Não vendemos nem comercializamos dados pessoais. Para saber exatamente quais dados
                são coletados (nome, e-mail e foto via login) e como são tratados, consulte nossa{" "}
                <Link to="/privacidade" className="text-amber-500 hover:underline font-medium">
                  Política de Privacidade
                </Link>
                .
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-lg font-bold text-foreground">
                6. Alterações e contato
              </h2>
              <p className="text-muted-foreground">
                Estes termos podem ser atualizados periodicamente para refletir melhorias no
                serviço. Para dúvidas ou solicitações, escreva para{" "}
                <a
                  href="mailto:pregadorcelestial@gmail.com"
                  className="text-amber-500 hover:underline font-medium inline-flex items-center gap-1"
                >
                  <Mail className="h-3.5 w-3.5" /> pregadorcelestial@gmail.com
                </a>
                .
              </p>
            </section>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/privacidade">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Shield className="h-4 w-4" /> Ler Política de Privacidade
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

export default Termos;
