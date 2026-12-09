import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getCorsHeaders, requireAuth } from "../_shared/auth.ts";

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const auth = await requireAuth(req);
  if ("error" in auth) return auth.error;

  try {
    const { book, theme, description } = await req.json();

    // A-01: limite de entrada.
    if (typeof book !== "string" || !book.trim() || book.length > 100) {
      return new Response(JSON.stringify({ error: "Informe um livro válido (máximo de 100 caracteres)." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (
      (theme !== undefined && (typeof theme !== "string" || theme.length > 500)) ||
      (description !== undefined && (typeof description !== "string" || description.length > 2000))
    ) {
      return new Response(JSON.stringify({ error: "Tema ou descrição muito longo." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `Você é um teólogo evangélico pentecostal com profundo conhecimento bíblico.
Gere um comentário teológico conciso e edificante sobre o livro solicitado.
Inclua:
- Contexto histórico e autoria
- Principais temas teológicos
- Relevância cristológica (como o livro aponta para Cristo)
- Lições espirituais para a igreja hoje
- Uma reflexão devocional final

Use linguagem acessível mas teologicamente precisa. Formate em markdown com subtítulos.
Limite o comentário a aproximadamente 400 palavras.`;

    const userPrompt = `Gere um comentário teológico sobre o livro de ${book}.
Tema principal: ${theme}
Descrição: ${description}`;

    const response = await fetch(`https://ai.gateway.lovable.dev/v1/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        stream: true,
      }),
    });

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
    console.error("generate-bible-commentary error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
