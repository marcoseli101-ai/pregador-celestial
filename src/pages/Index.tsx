import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { shareContent } from "@/lib/share";
import {
  BookOpen, Sparkles, FileText, Mic, GraduationCap, Languages,
  HelpCircle, Calendar, ArrowRight, Star, Users, ChevronRight, BookMarked, ScrollText,
  StickyNote, Bookmark, Zap, Heart, Shield, Loader2, Share2, Music, DownloadCloud
} from "lucide-react";
import { useRef } from "react";
import { useDailyDevotional } from "@/hooks/useDailyDevotional";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { HeroBackgroundCarousel } from "@/components/HeroBackgroundCarousel";
import { DailyEngagementHub } from "@/components/DailyEngagementHub";

import bibleLandscape from "@/assets/bible-landscape.jpg";
import bibleScrolls from "@/assets/bible-scrolls.jpg";
import bibleCross from "@/assets/bible-cross.jpg";

const features = [
  { icon: BookOpen, title: "Estudo Bíblico Avançado", desc: "Bíblia completa com busca, comparação e comentários teológicos.", link: "/estudo-biblico", color: "from-[hsl(220,55%,50%)] to-[hsl(250,50%,60%)]" },
  { icon: Sparkles, title: "Estruturador de Esboços", desc: "Estruture seus sermões com introdução, desenvolvimento, referências cruzadas e aplicação prática com base bíblica sólida.", link: "/gerador-pregacoes", color: "from-[hsl(38,70%,50%)] to-[hsl(45,65%,58%)]" },
  { icon: FileText, title: "Biblioteca de Mensagens", desc: "Pregações organizadas por temas com texto base e aplicação.", link: "/biblioteca", color: "from-[hsl(260,45%,52%)] to-[hsl(280,50%,58%)]" },
  { icon: GraduationCap, title: "Curso de Teologia", desc: "Estudo completo de teologia sistemática para tirar dúvidas.", link: "/curso-teologia", color: "from-[hsl(195,65%,42%)] to-[hsl(210,60%,52%)]" },
  { icon: Languages, title: "Dicionário Hebraico/Grego", desc: "Palavras bíblicas com significado teológico e pronúncia.", link: "/dicionario", color: "from-[hsl(155,50%,38%)] to-[hsl(170,55%,48%)]" },
  { icon: HelpCircle, title: "Questionários Espirituais", desc: "Testes bíblicos, desafios e reflexões para crescimento.", link: "/questionarios", color: "from-[hsl(335,55%,52%)] to-[hsl(350,60%,58%)]" },
  { icon: Calendar, title: "Devocional Diário", desc: "Versículo do dia, reflexão e oração para sua edificação.", link: "/devocional", color: "from-[hsl(25,65%,48%)] to-[hsl(38,60%,55%)]" },
  { icon: BookMarked, title: "Plano de Leitura", desc: "Planos de leitura bíblica organizados para acompanhar seu progresso.", link: "/plano-leitura", color: "from-[hsl(185,60%,42%)] to-[hsl(200,65%,52%)]" },
  { icon: GraduationCap, title: "Área do Pregador", desc: "Salve seus sermões, anotações e acesse seu histórico.", link: "/area-pregador", color: "from-[hsl(220,50%,48%)] to-[hsl(240,55%,58%)]" },
  { icon: StickyNote, title: "Notas Pessoais", desc: "Crie e organize suas anotações de estudo, pregações e reflexões.", link: "/notas", color: "from-[hsl(42,70%,48%)] to-[hsl(50,65%,55%)]" },
  { icon: Bookmark, title: "Marcadores de Versículos", desc: "Salve e destaque versículos importantes com cores e anotações.", link: "/marcadores", color: "from-[hsl(275,50%,52%)] to-[hsl(295,45%,55%)]" },
  { icon: Music, title: "Harpa Cristã Completa", desc: "640 hinos para louvor, edificação e devocional com cifras e letras.", link: "/harpa", color: "from-[hsl(230,60%,48%)] to-[hsl(260,65%,58%)]" },
  { icon: GraduationCap, title: "Escola Bíblica (EBD)", desc: "Lições completas, subsídios e ferramentas inteligentes de subsídio e apoio ao professor.", link: "/ebd", color: "from-[hsl(35,80%,48%)] to-[hsl(45,85%,55%)]" },
  { icon: DownloadCloud, title: "Modo Offline & Downloads", desc: "Baixe a Bíblia e a Harpa para ler e cantar mesmo sem sinal de internet.", link: "/downloads", color: "from-[hsl(160,50%,40%)] to-[hsl(180,55%,45%)]" },
];

const themes = [
  "Avivamento", "Fé", "Santidade", "Salvação", "Arrependimento",
  "Espírito Santo", "Escatologia", "Evangelismo", "Oração", "Graça",
  "Santa Ceia", "Família", "Jovens", "Missões", "Consolo e Esperança", "Liderança e Obreiros"
];

const testimonials = [
  { name: "Pr. Marcos Silva", role: "Pastor Titular", text: "Esta plataforma revolucionou minha preparação para os cultos. Os esboços gerados são profundos e cheios de unção." },
  { name: "Ev. Ana Beatriz", role: "Evangelista", text: "As ferramentas de estudo e esboço me ajudam a organizar mensagens com base bíblica profunda e clareza para as cruzadas." },
  { name: "Dc. Pedro Santos", role: "Diácono e Líder", text: "Os questionários bíblicos são perfeitos para o discipulado dos novos convertidos na nossa igreja." },
];

const stats = [
  { icon: Users, value: "+1.000", label: "Pregadores Ativos" },
  { icon: BookOpen, value: "66", label: "Livros da Bíblia" },
  { icon: Sparkles, value: "11", label: "Ferramentas de Apoio" },
  { icon: Heart, value: "∞", label: "Vidas Transformadas" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 25 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.9, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } },
};

const floatingParticle = (delay: number, duration: number) => ({
  y: [0, -25, 0],
  x: [0, 8, 0],
  opacity: [0.2, 0.8, 0.2],
  scale: [0.8, 1.2, 0.8],
  transition: { duration, delay, repeat: Infinity, ease: "easeInOut" as const },
});

const Index = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const { devotional, loading: devLoading, generating: devGenerating, refetch: refetchDevotional } = useDailyDevotional();
  const { isAuthenticated, requireLoginAction } = useRequireAuth();

  const shareWhatsApp = (text: string) => {
    void shareContent(text, "Devocional Diário");
  };

  return (
    <div className="overflow-hidden">
      {/* Hero Section — Enhanced with particles and parallax */}
      <section ref={heroRef} className="relative min-h-[95vh] flex items-center justify-center overflow-hidden">
        <HeroBackgroundCarousel />
        {/* Animated background layers */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] h-[90vw] max-w-[900px] max-h-[900px] rounded-full bg-[radial-gradient(circle,hsl(250,55%,30%/0.4)_0%,transparent_55%)]" />
          <div className="absolute top-[35%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[55vw] h-[55vw] max-w-[560px] max-h-[560px] rounded-full bg-[radial-gradient(circle,hsl(38,75%,55%/0.2)_0%,transparent_60%)]" />
          {/* Animated glow ring */}
          <motion.div
            className="absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[650px] max-h-[650px] rounded-full border-2 border-[hsl(42,65%,55%/0.2)]"
            animate={{ scale: [1, 1.06, 1], opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* Second subtle ring */}
          <motion.div
            className="absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[45vw] h-[45vw] max-w-[480px] max-h-[480px] rounded-full border border-[hsl(265,40%,55%/0.12)]"
            animate={{ scale: [1.05, 1, 1.05], opacity: [0.15, 0.35, 0.15] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          />
        </div>

        {/* Floating particles — multi-colored */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[
            { color: "bg-[hsl(42,70%,55%)]", size: "w-2 h-2" },
            { color: "bg-[hsl(265,45%,60%)]", size: "w-1.5 h-1.5" },
            { color: "bg-[hsl(42,70%,55%)]", size: "w-1 h-1" },
            { color: "bg-[hsl(225,50%,60%)]", size: "w-2 h-2" },
            { color: "bg-[hsl(42,70%,55%)]", size: "w-1.5 h-1.5" },
            { color: "bg-[hsl(265,45%,60%)]", size: "w-1 h-1" },
            { color: "bg-[hsl(42,70%,55%)]", size: "w-1.5 h-1.5" },
            { color: "bg-[hsl(195,60%,50%)]", size: "w-1 h-1" },
          ].map((p, i) => (
            <motion.div
              key={i}
              className={`absolute rounded-full ${p.color} ${p.size}`}
              style={{
                left: `${10 + i * 11}%`,
                top: `${18 + (i % 4) * 18}%`,
              }}
              animate={floatingParticle(i * 0.5, 3.5 + i * 0.4)}
            />
          ))}
        </div>

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="container relative z-10 py-20 sm:py-28">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="mx-auto max-w-4xl text-center"
          >
            {/* Sacred Top Badge */}
            <motion.div custom={0} variants={fadeUp} className="mb-6">
              <motion.span
                className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-5 py-1.5 text-xs sm:text-sm font-semibold text-amber-700 dark:text-amber-400 shadow-sm backdrop-blur-md"
                whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(245, 158, 11, 0.35)" }}
              >
                <Star className="h-3.5 w-3.5 animate-[pulse_2s_ease-in-out_infinite]" /> Estudo Bíblico, Devoção e Preparo Ministerial
              </motion.span>
            </motion.div>

            {/* Central Majestic Glass Panel */}
            <motion.div
              custom={1}
              variants={fadeUp}
              className="glass-card-gold p-8 sm:p-12 md:p-14 rounded-3xl relative overflow-hidden mb-8"
            >
              {/* Focused Volumetric Celestial Beam Behind Heading */}
              <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[350px] sm:w-[500px] h-[350px] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.22)_0%,rgba(99,102,241,0.1)_40%,transparent_70%)] pointer-events-none blur-xl" />

              <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] tracking-tight uppercase mb-6 text-foreground">
                Palavra que <br className="hidden sm:inline" />
                Fortalece e <br />
                <span className="text-gradient-gold">Transforma Vidas</span>
              </h1>

              <p className="text-base sm:text-lg md:text-xl leading-relaxed text-muted-foreground max-w-2xl mx-auto font-sans">
                Um espaço de acolhimento e estudo para quem deseja aprofundar‑se na Palavra de Deus e levar esperança a cada coração.
              </p>
            </motion.div>

            {/* Action Buttons */}
            <motion.div custom={2} variants={fadeUp} className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link to="/biblioteca">
                <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}>
                  <Button size="lg" className="glow-btn-gold text-foreground dark:text-background font-bold gap-2 text-base px-9 py-6 rounded-2xl relative overflow-hidden group">
                    <BookOpen className="h-5 w-5" /> Explorar pregações
                  </Button>
                </motion.div>
              </Link>
              <Link to="/estudo-biblico">
                <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}>
                  <Button size="lg" variant="outline" className="gap-2 text-base border-border/80 glass-card text-foreground hover:bg-accent/15 px-8 py-6 rounded-2xl">
                    <Sparkles className="h-5 w-5 text-amber-500" /> Estudar a Bíblia
                  </Button>
                </motion.div>
              </Link>
            </motion.div>

            {/* Animated scroll indicator */}
            <motion.div
              custom={3}
              variants={fadeUp}
              className="mt-14 flex justify-center"
            >
              <motion.div
                className="w-6 h-10 rounded-full border-2 border-amber-500/30 flex justify-center pt-2 backdrop-blur-sm"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <motion.div
                  className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]"
                  animate={{ y: [0, 12, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                />
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Counter Section */}
      <section className="relative py-20 bg-gradient-to-b from-muted/40 to-background border-y border-border/20">
        <div className="container">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                custom={i}
                variants={fadeUp}
                className="text-center group"
              >
                <motion.div
                  className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent/20 to-accent/5 text-accent shadow-sm"
                  whileHover={{ scale: 1.2, rotate: 8, boxShadow: "0 8px 25px hsl(265 30% 55% / 0.25)" }}
                  transition={{ type: "spring", stiffness: 250, damping: 15 }}
                >
                  <s.icon className="h-6 w-6" />
                </motion.div>
                <motion.p
                  className="text-3xl font-serif font-bold text-foreground"
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.15, type: "spring" }}
                >
                  {s.value}
                </motion.p>
                <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Daily Engagement Hub (Versículo do Dia + Imagem, Plano de Leitura, Hino do Dia, Rascunhos) */}
      <DailyEngagementHub />

      {/* Bible Landscape Parallax Divider */}
      <section className="relative h-[40vh] min-h-[260px] overflow-hidden flex items-center justify-center">
        <motion.img
          src={bibleLandscape}
          alt="Paisagem bíblica - Monte das Oliveiras ao pôr do sol"
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
          initial={{ scale: 1.1 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-black/55 to-background/80" />
        <div className="relative z-10 container flex items-center justify-center px-4">
          <motion.div
            className="max-w-2xl w-full px-6 sm:px-10 py-5 sm:py-6 rounded-3xl bg-black/60 backdrop-blur-md border border-amber-500/30 shadow-[0_12px_40px_rgba(0,0,0,0.65)] text-center relative overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {/* Subtle golden ambient glow inside card */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-amber-500/20 rounded-full blur-2xl pointer-events-none" />

            <p className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-wide leading-relaxed drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
              “Lâmpada para os meus pés é a tua <span className="text-amber-400 font-extrabold text-gradient-gold drop-shadow-[0_0_20px_rgba(245,158,11,0.6)]">Palavra</span>”
            </p>
            <p className="mt-2.5 font-sans text-xs sm:text-sm font-semibold uppercase tracking-widest text-amber-300/90 flex items-center justify-center gap-2.5">
              <span className="w-8 h-px bg-amber-400/50" />
              Salmo 119:105
              <span className="w-8 h-px bg-amber-400/50" />
            </p>
          </motion.div>
        </div>
      </section>

      {/* Features Grid — Enhanced with colored gradients and hover glow */}
      <section className="py-24 bg-background relative">
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[radial-gradient(circle,hsl(42,55%,52%/0.05)_0%,transparent_70%)] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-[radial-gradient(circle,hsl(265,30%,55%/0.05)_0%,transparent_70%)] pointer-events-none" />

        <div className="container relative">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.div custom={0} variants={fadeUp}>
              <span className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-1 text-xs font-semibold text-accent uppercase tracking-widest mb-4">
                <Zap className="h-3 w-3" /> 11 Ferramentas Integradas
              </span>
            </motion.div>
            <motion.h2 custom={1} variants={fadeUp} className="font-serif text-3xl font-bold sm:text-5xl">
              Tudo que o <span className="text-gradient-gold">Pregador</span> Precisa
            </motion.h2>
            <motion.p custom={2} variants={fadeUp} className="mt-4 text-muted-foreground max-w-2xl mx-auto text-lg">
              Ferramentas completas para estudo, preparação e apresentação de mensagens bíblicas com profundidade e unção.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                custom={i}
                variants={fadeUp}
                whileHover={{ y: -6, transition: { duration: 0.3, ease: "easeOut" } }}
              >
                <Link to={f.link}>
                  <Card className="group h-full cursor-pointer glass-card border border-border/80 transition-all duration-300 hover:border-amber-500/50 hover:shadow-gold rounded-2xl relative overflow-hidden">
                    {/* Hover gold shine effect */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_0%,rgba(245,158,11,0.12)_0%,transparent_65%)]" />
                    <CardContent className="p-6 relative flex flex-col justify-between h-full">
                      <div>
                        <motion.div
                          className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${f.color} shadow-md`}
                          whileHover={{ rotate: [0, -6, 6, 0], scale: 1.08 }}
                          transition={{ duration: 0.3 }}
                        >
                          <f.icon className="h-6 w-6 text-white" />
                        </motion.div>
                        <h3 className="mb-2 font-serif text-lg font-bold text-foreground group-hover:text-amber-500 transition-colors">
                          {f.title}
                        </h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {f.desc}
                        </p>
                      </div>
                      <div className="mt-5 flex items-center text-xs font-bold text-amber-700 dark:text-amber-400 gap-1 group-hover:gap-2 transition-all">
                        Acessar Ferramenta <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Scrolls Image Divider */}
      <section className="relative h-[35vh] min-h-[220px] overflow-hidden">
        <motion.img
          src={bibleScrolls}
          alt="Pergaminhos bíblicos antigos com cruz e luz dourada"
          className="w-full h-full object-cover"
          loading="lazy"
          initial={{ scale: 1.1 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background/40" />
      </section>

      {/* Conteúdos em Destaque — Enhanced */}
      <section className="py-24">
        <div className="container">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-60px" }} variants={stagger} className="text-center mb-14">
            <motion.h2 custom={0} variants={fadeUp} className="font-serif text-3xl font-bold sm:text-5xl">
              Conteúdos <span className="text-gradient-gold">em Destaque</span>
            </motion.h2>
            <motion.p custom={1} variants={fadeUp} className="mt-4 text-muted-foreground max-w-2xl mx-auto text-lg">
              Materiais prontos para edificar sua vida e fortalecer seu ministério.
            </motion.p>
          </motion.div>

          <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            {[
              { icon: Mic, title: "Esboços de Pregação", desc: "Estruture seus sermões com introdução, desenvolvimento, referências cruzadas e aplicação prática com base bíblica sólida.", link: "/gerador-pregacoes", cta: "Criar esboço" },
              { icon: BookMarked, title: "Mensagens Bíblicas", desc: "Pregações organizadas por temas como Fé, Avivamento, Santidade e Salvação, prontas para uso no púlpito.", link: "/biblioteca", cta: "Ver mensagens" },
              { icon: ScrollText, title: "Estudos Bíblicos", desc: "Estudos aprofundados dos 66 livros da Bíblia com esboços, temas centrais e análises temáticas transversais.", link: "/estudo-biblico", cta: "Explorar estudos" },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30, rotateX: 5 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                whileHover={{ y: -6 }}
              >
                <Link to={item.link}>
                  <Card className="group h-full border-border/40 hover:border-accent/30 transition-all duration-300 hover:shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-gold opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <CardContent className="p-8 text-center">
                      <motion.div
                        className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10"
                        whileHover={{ scale: 1.15, rotate: 5 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <item.icon className="h-8 w-8 text-accent" />
                      </motion.div>
                      <h3 className="font-serif text-xl font-bold mb-2">{item.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-4">{item.desc}</p>
                      <span className="text-sm font-medium text-accent flex items-center justify-center gap-1 group-hover:gap-2 transition-all">
                        {item.cta} <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Theme Tags — Enhanced with floating animation */}
      <section className="py-20 bg-muted/50 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,hsl(42,55%,52%/0.06)_0%,transparent_60%)] pointer-events-none" />
        <div className="container text-center relative">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-60px" }} variants={stagger}>
            <motion.h2 custom={0} variants={fadeUp} className="font-serif text-3xl font-bold sm:text-4xl mb-4">
              Pregações por <span className="text-gradient-gold">Temas</span>
            </motion.h2>
            <motion.p custom={1} variants={fadeUp} className="text-muted-foreground mb-10 max-w-xl mx-auto">
              Encontre mensagens prontas organizadas por categorias espirituais.
            </motion.p>
            <motion.div custom={2} variants={fadeUp} className="flex flex-wrap justify-center gap-3">
              {themes.map((t, i) => (
                <motion.div
                  key={t}
                  initial={{ opacity: 0, scale: 0.8, y: 10 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05, duration: 0.4, type: "spring" }}
                  whileHover={{ scale: 1.1, y: -3 }}
                >
                  <Link to={`/biblioteca?tema=${t.toLowerCase()}`}>
                    <span className="inline-flex items-center rounded-full border border-[hsl(var(--gold)/0.3)] bg-card px-6 py-2.5 text-sm font-medium text-foreground transition-all hover:bg-accent hover:text-accent-foreground hover:shadow-gold hover:border-accent cursor-pointer">
                      {t}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Devocional do Dia — Dynamic */}
      <section className="relative py-28 overflow-hidden">
        <div className="absolute inset-0">
          <motion.img
            src={bibleCross}
            alt="Cruz ao nascer do sol"
            className="w-full h-full object-cover"
            loading="lazy"
            initial={{ scale: 1.1 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2, ease: "easeOut" }}
          />
          <div className="absolute inset-0 bg-background/70 backdrop-blur-[2px]" />
        </div>
        <div className="container relative z-10">
          <div className="mx-auto max-w-2xl text-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.h2 custom={0} variants={fadeUp} className="font-serif text-3xl sm:text-4xl font-bold mb-2 text-foreground">
                ✨ Devocional do Dia
              </motion.h2>
              <motion.div custom={1} variants={fadeUp}>
                <Card className="mt-8 overflow-hidden border-[hsl(42,65%,55%/0.35)] bg-card/92 backdrop-blur-lg shadow-[0_20px_60px_-15px_hsl(42,55%,52%/0.2)]">
                  <div className="h-1.5 bg-gradient-to-r from-[hsl(42,70%,50%)] via-[hsl(38,65%,58%)] to-[hsl(42,70%,50%)]" />
                  <CardContent className="p-10">
                    {(devLoading || devGenerating) ? (
                      <div className="flex flex-col items-center gap-3 py-8">
                        <Loader2 className="h-8 w-8 animate-spin text-accent" />
                        <p className="text-sm text-muted-foreground">
                          {devGenerating ? "Gerando devocional de hoje..." : "Carregando..."}
                        </p>
                      </div>
                    ) : devotional ? (
                      <>
                        <span className="inline-block rounded-full bg-accent/10 px-4 py-1 text-xs font-semibold text-accent uppercase tracking-widest mb-4">
                          Devocional de hoje — {new Date(devotional.data + "T12:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })}
                        </span>
                        <motion.p
                          className="font-serif text-sm font-semibold text-accent uppercase tracking-[0.25em] mb-4"
                          animate={{ opacity: [0.4, 1, 0.4] }}
                          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                        >
                          Versículo do Dia
                        </motion.p>
                        {devotional.versiculo_base && (
                          <p className="text-sm font-semibold text-muted-foreground mb-2">— {devotional.versiculo_base}</p>
                        )}
                        {devotional.titulo && (
                          <h3 className="font-serif text-xl font-bold mb-4">{devotional.titulo}</h3>
                        )}
                        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4 mb-6">
                          {(devotional?.conteudo || (devotional as any)?.content || "").replace(/[#*_📖💛🙏✅]/g, "").slice(0, 250).trim()}...
                        </p>
                        <div className="flex gap-3 justify-center flex-wrap">
                          <Link to="/devocional">
                            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                              <Button className="bg-gradient-gold text-foreground dark:text-background hover:opacity-90 gap-2 shadow-gold">
                                Ler Devocional Completo <ArrowRight className="h-4 w-4" />
                              </Button>
                            </motion.div>
                          </Link>
                          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                            <Button
                              variant="outline"
                              className="gap-2 border-emerald-600/40 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10"
                              onClick={() => {
                                const shareText = `📖 Devocional de Hoje\n\n${devotional?.titulo || ""}\n\n${(devotional?.conteudo || (devotional as any)?.content || "").slice(0, 400)}\n\n🔗 Leia mais em: ${window.location.origin}/devocional`;
                                requireLoginAction(
                                  () => shareWhatsApp(shareText),
                                  "Entre para compartilhar o devocional e o versículo do dia.",
                                  {
                                    id: "compartilhar-versiculo",
                                    params: { text: shareText, title: "Devocional Diário" },
                                  }
                                );
                              }}
                            >
                              <Share2 className="h-4 w-4" /> Compartilhar
                            </Button>
                          </motion.div>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-5 py-2">
                        <p className="font-serif text-lg sm:text-xl font-semibold text-foreground">
                          O devocional de hoje ainda não foi gerado
                        </p>
                        <p className="text-sm text-muted-foreground max-w-md mx-auto">
                          {isAuthenticated
                            ? "Clique abaixo para tentar gerar o devocional de hoje ou confira o histórico de devocionais anteriores."
                            : "Entre na sua conta para gerar o devocional inédito de hoje, ou acesse o histórico de devocionais já publicados."}
                        </p>
                        <div className="flex gap-3 justify-center flex-wrap pt-2">
                          {!isAuthenticated ? (
                            <Button
                              onClick={() =>
                                requireLoginAction(
                                  () => {
                                    void refetchDevotional();
                                  },
                                  "Entre para gerar e ler o devocional de hoje."
                                )
                              }
                              className="bg-gradient-gold text-foreground dark:text-background hover:opacity-90 gap-2 shadow-gold"
                            >
                              Entrar para gerar <ArrowRight className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button
                              onClick={() => void refetchDevotional()}
                              className="bg-gradient-gold text-foreground dark:text-background hover:opacity-90 gap-2 shadow-gold"
                            >
                              Gerar Devocional <ArrowRight className="h-4 w-4" />
                            </Button>
                          )}
                          <Link to="/devocional">
                            <Button variant="outline" className="gap-2">
                              Ver Devocional e Histórico
                            </Button>
                          </Link>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials — Enhanced with glass morphism */}
      <section className="py-24 bg-muted/40 dark:bg-gradient-celestial text-foreground border-y border-border/40 relative overflow-hidden">
        {/* Decorative orbs — more vibrant */}
        <motion.div
          className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-[hsl(38,70%,55%/0.12)]"
          animate={{ scale: [1, 1.15, 1], rotate: [0, 45, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-[hsl(260,45%,55%/0.12)]"
          animate={{ scale: [1, 1.25, 1] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[hsl(42,65%,55%/0.04)]"
          animate={{ scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="container relative">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={stagger}
            className="text-center mb-14"
          >
            <motion.h2 custom={0} variants={fadeUp} className="font-serif text-3xl font-bold sm:text-4xl text-foreground">
              Impacto no <span className="text-gradient-gold">Ministério</span>
            </motion.h2>
            <motion.p custom={1} variants={fadeUp} className="mt-3 text-muted-foreground max-w-xl mx-auto">
              Veja como pregadores estão sendo transformados pela plataforma.
            </motion.p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2, duration: 0.8, type: "spring", stiffness: 120 }}
                whileHover={{ y: -4, transition: { duration: 0.4 } }}
              >
                <Card className="glass-card border-border/80 text-card-foreground h-full hover:border-amber-500/40 transition-colors duration-300">
                  <CardContent className="p-7">
                    <div className="flex gap-1.5 mb-4">
                      {[...Array(5)].map((_, j) => (
                        <motion.div
                          key={j}
                          initial={{ opacity: 0, scale: 0 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.15 + j * 0.08, duration: 0.3 }}
                        >
                          <Star className="h-4 w-4 fill-[hsl(var(--gold))] text-[hsl(var(--gold))]" />
                        </motion.div>
                      ))}
                    </div>
                    <p className="text-sm italic mb-5 text-foreground/90 leading-relaxed">"{t.text}"</p>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-gold text-foreground dark:text-background font-bold text-sm">
                        {t.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-serif font-semibold text-sm text-foreground">{t.name}</p>
                        <p className="text-xs text-muted-foreground">{t.role}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA — Enhanced with shimmer effect */}
      <section className="py-24 bg-background relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full bg-[radial-gradient(ellipse,hsl(42,55%,52%/0.08)_0%,transparent_60%)]" />
        </div>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={stagger}
          className="container text-center relative"
        >
          <motion.div custom={0} variants={fadeUp} className="mb-6">
            <Shield className="h-12 w-12 mx-auto text-accent mb-4" />
          </motion.div>
          <motion.h2 custom={1} variants={fadeUp} className="font-serif text-3xl font-bold sm:text-5xl mb-5">
            Comece a Preparar Pregações <span className="text-gradient-gold">Poderosas</span>
          </motion.h2>
          <motion.p custom={2} variants={fadeUp} className="text-muted-foreground mb-10 max-w-xl mx-auto text-lg">
            Cadastre-se gratuitamente e tenha acesso a todas as ferramentas para fortalecer seu ministério.
          </motion.p>
          <motion.div custom={3} variants={fadeUp}>
            <Link to="/login">
              <motion.div whileHover={{ scale: 1.07, y: -3 }} whileTap={{ scale: 0.97 }}>
                <Button size="lg" className="bg-gradient-gold text-foreground dark:text-background hover:opacity-90 gap-2 text-lg px-12 py-6 shadow-gold relative overflow-hidden group">
                  <span className="absolute inset-0 bg-[hsl(0,0%,100%/0.15)] translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-[-20deg]" />
                  Começar Agora <ArrowRight className="h-5 w-5" />
                </Button>
              </motion.div>
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
};

export default Index;
