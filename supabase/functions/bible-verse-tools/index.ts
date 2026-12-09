// ============================================================
// supabase/functions/bible-verse-tools/index.ts
//
// Uma única Edge Function que atende todas as ferramentas do menu
// de seleção de versículo: comparar, explicar, referências, temas.
// O frontend chama com { action, ref, translationCode, compareWith? }.
//
// Usa a mesma LOVABLE_API_KEY e gateway que todas as outras
// Edge Functions do projeto (generate-sermon, theology-chat, etc.).
// ============================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getCorsHeaders, requireAuth } from "../_shared/auth.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { fetchVerseInMultipleTranslations, fetchVerseText } from "../../../bible-engine/core/bibleApiClient.ts";
import {
  getChapterInTranslation,
  getOrCreateCrossReferences,
  getOrCreateExplanation,
  getOrCreateThemeSuggestions,
  getVerseComparisons,
} from "../../../bible-engine/core/explanationEngine.ts";
import { parseVerseRef } from "../../../bible-engine/core/verseRef.ts";

// A-01: validação da referência bíblica antes de qualquer chamada à IA ou
// gravação no cache compartilhado (também cobre parte do M-05).
// Livros canônicos (66) com o número de capítulos de cada um.
// [slug em português, slug em inglês, capítulos]
const BIBLE_BOOKS: Array<[string, string, number]> = [
  ["genesis", "genesis", 50],
  ["exodo", "exodus", 40],
  ["levitico", "leviticus", 27],
  ["numeros", "numbers", 36],
  ["deuteronomio", "deuteronomy", 34],
  ["josue", "joshua", 24],
  ["juizes", "judges", 21],
  ["rute", "ruth", 4],
  ["1-samuel", "1-samuel", 31],
  ["2-samuel", "2-samuel", 24],
  ["1-reis", "1-kings", 22],
  ["2-reis", "2-kings", 25],
  ["1-cronicas", "1-chronicles", 29],
  ["2-cronicas", "2-chronicles", 36],
  ["esdras", "ezra", 10],
  ["neemias", "nehemiah", 13],
  ["ester", "esther", 10],
  ["jo", "job", 42],
  ["salmos", "psalms", 150],
  ["proverbios", "proverbs", 31],
  ["eclesiastes", "ecclesiastes", 12],
  ["cantares", "song-of-solomon", 8],
  ["isaias", "isaiah", 66],
  ["jeremias", "jeremiah", 52],
  ["lamentacoes", "lamentations", 5],
  ["ezequiel", "ezekiel", 48],
  ["daniel", "daniel", 12],
  ["oseias", "hosea", 14],
  ["joel", "joel", 3],
  ["amos", "amos", 9],
  ["obadias", "obadiah", 1],
  ["jonas", "jonah", 4],
  ["miqueias", "micah", 7],
  ["naum", "nahum", 3],
  ["habacuque", "habakkuk", 3],
  ["sofonias", "zephaniah", 3],
  ["ageu", "haggai", 2],
  ["zacarias", "zechariah", 14],
  ["malaquias", "malachi", 4],
  ["mateus", "matthew", 28],
  ["marcos", "mark", 16],
  ["lucas", "luke", 24],
  ["joao", "john", 21],
  ["atos", "acts", 28],
  ["romanos", "romans", 16],
  ["1-corintios", "1-corinthians", 16],
  ["2-corintios", "2-corinthians", 13],
  ["galatas", "galatians", 6],
  ["efesios", "ephesians", 6],
  ["filipenses", "philippians", 4],
  ["colossenses", "colossians", 4],
  ["1-tessalonicenses", "1-thessalonians", 5],
  ["2-tessalonicenses", "2-thessalonians", 3],
  ["1-timoteo", "1-timothy", 6],
  ["2-timoteo", "2-timothy", 4],
  ["tito", "titus", 3],
  ["filemom", "philemon", 1],
  ["hebreus", "hebrews", 13],
  ["tiago", "james", 5],
  ["1-pedro", "1-peter", 5],
  ["2-pedro", "2-peter", 3],
  ["1-joao", "1-john", 5],
  ["2-joao", "2-john", 1],
  ["3-joao", "3-john", 1],
  ["judas", "jude", 1],
  ["apocalipse", "revelation", 22],
];

const BIBLE_BOOK_CHAPTERS = new Map<string, number>();
for (const [pt, en, chapters] of BIBLE_BOOKS) {
  BIBLE_BOOK_CHAPTERS.set(pt, chapters);
  BIBLE_BOOK_CHAPTERS.set(en, chapters);
}

// Salmos 119, o capítulo mais longo da Bíblia.
const MAX_VERSE_IN_CHAPTER = 176;
const MAX_VERSE_RANGE = 50;

const VALID_TRANSLATIONS = [
  "ARC", "ACF", "ARA", "AA", "NAA", "NVI", "NVT",
  "NTLH", "KJA", "AME", "KJV", "BBE", "RVR",
];

function slugifyBookName(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .trim();
}

// Retorna null quando a requisição é válida; senão, a mensagem de erro.
function validateVerseRequest(body: Record<string, unknown>): string | null {
  const validActions = [
    "get_chapter", "get_verse", "compare",
    "explain", "cross_references", "suggest_themes",
  ];
  if (typeof body.action !== "string" || !validActions.includes(body.action)) {
    return `Ação desconhecida: ${String(body.action)}`;
  }

  const maxChapters =
    BIBLE_BOOK_CHAPTERS.get(slugifyBookName(body.book)) ??
    BIBLE_BOOK_CHAPTERS.get(slugifyBookName(body.bookLabel));
  if (maxChapters === undefined) {
    return "Livro inválido. Informe um dos 66 livros canônicos.";
  }

  const chapter = Number(body.chapter);
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > maxChapters) {
    return `Capítulo inválido. O livro informado tem ${maxChapters} capítulo(s).`;
  }

  const needsVerse = body.action !== "get_chapter";
  const verse = body.verse === undefined ? undefined : Number(body.verse);
  if (needsVerse && (verse === undefined || !Number.isInteger(verse))) {
    return "Versículo inválido.";
  }
  if (
    verse !== undefined &&
    (!Number.isInteger(verse) || verse < 1 || verse > MAX_VERSE_IN_CHAPTER)
  ) {
    return `Versículo inválido. Informe um número entre 1 e ${MAX_VERSE_IN_CHAPTER}.`;
  }

  if (body.verseEnd !== undefined) {
    const verseEnd = Number(body.verseEnd);
    const start = verse ?? 1;
    if (
      !Number.isInteger(verseEnd) ||
      verseEnd < start ||
      verseEnd > MAX_VERSE_IN_CHAPTER ||
      verseEnd - start > MAX_VERSE_RANGE
    ) {
      return `Intervalo de versículos inválido (máximo de ${MAX_VERSE_RANGE} versículos por consulta).`;
    }
  }

  if (body.translationCode !== undefined) {
    const code = String(body.translationCode).toUpperCase();
    if (!VALID_TRANSLATIONS.includes(code)) {
      return `Tradução inválida: ${String(body.translationCode)}`;
    }
  }

  if (
    body.verseText !== undefined &&
    (typeof body.verseText !== "string" || body.verseText.length > 5000)
  ) {
    return "Texto do versículo inválido ou muito longo.";
  }

  if (body.compareWith !== undefined) {
    if (
      !Array.isArray(body.compareWith) ||
      body.compareWith.length > VALID_TRANSLATIONS.length ||
      body.compareWith.some(
        (c) => typeof c !== "string" || !VALID_TRANSLATIONS.includes(c.toUpperCase()),
      )
    ) {
      return "Lista de traduções para comparação inválida.";
    }
  }

  return null;
}

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const auth = await requireAuth(req);
  if ("error" in auth) return auth.error;

  try {
    const apiKey =
      Deno.env.get("GEMINI_API_CHATGPT") ||
      Deno.env.get("OPENAI_API_KEY") ||
      Deno.env.get("CHATGPT_API_KEY") ||
      Deno.env.get("GEMINI_API_KEY") ||
      Deno.env.get("LOVABLE_API_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!apiKey || !supabaseUrl || !serviceRoleKey) {
      throw new Error("Chave de IA não configurada no Supabase. Configure o secret (OPENAI_API_KEY, GEMINI_API_KEY ou LOVABLE_API_KEY) no painel do Supabase.");
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const body = await req.json();
    const { action, book, bookLabel, chapter, verse, verseEnd, translationCode, verseText, compareWith, compareAll } = body;

    const validationError = validateVerseRequest(body);
    if (validationError) {
      return new Response(JSON.stringify({ error: validationError }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    const ref = parseVerseRef({ book, bookLabel: bookLabel || book, chapter: Number(chapter) || 1, verse: Number(verse) || 1, verseEnd });

    let result: unknown;

    switch (action) {
      case "get_chapter": {
        result = await getChapterInTranslation(bookLabel || book, Number(chapter) || 1, translationCode || "ARC", apiKey);
        break;
      }

      case "get_verse":
        result = await fetchVerseText(ref, translationCode);
        break;

      case "compare": {
        const { listTranslationCodes } = await import("../../../bible-engine/config/translations.ts");
        const codes = compareAll ? listTranslationCodes() : (compareWith || []);
        const versions = await getVerseComparisons(ref, translationCode, verseText, codes, apiKey);
        result = { ref, versions };
        break;
      }

      case "explain":
        result = await getOrCreateExplanation(supabase, ref, translationCode, apiKey, verseText);
        break;

      case "cross_references":
        result = await getOrCreateCrossReferences(supabase, ref, translationCode, apiKey, verseText);
        break;

      case "suggest_themes":
        result = await getOrCreateThemeSuggestions(supabase, ref, translationCode, apiKey, verseText);
        break;

      default:
        throw new Error(`Ação desconhecida: ${action}`);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
    );
  }
});
