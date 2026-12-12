import { toast } from "sonner";

const cleanText = (t: string) => t.replace(/[#*_]/g, "").trim();

/**
 * Shares full content using the device native share sheet when available,
 * otherwise falls back to WhatsApp. For long content that exceeds WhatsApp's
 * URL limit, copies the full text to the clipboard so nothing is truncated.
 */
export async function shareContent(rawContent: string, title?: string): Promise<boolean> {
  const text = cleanText(rawContent);
  const message = title ? `*${title}*\n\n${text}` : text;

  const nav = navigator as Navigator & { share?: (data: ShareData) => Promise<void> };
  if (nav.share) {
    try {
      await nav.share({ title: title ?? "Pregador Fiel", text: message });
      return true;
    } catch {
      // user cancelled or share failed → fall through to WhatsApp
    }
  }

  return await openWhatsApp(message);
}

async function openWhatsApp(message: string): Promise<boolean> {
  const MAX = 1800;
  if (message.length <= MAX) {
    const opened = window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
    return Boolean(opened);
  }
  try {
    await navigator.clipboard.writeText(message);
    toast.success("Texto completo copiado! Cole no WhatsApp para enviar.");
    const preview = `${message.slice(0, 300)}...\n\n(Conteúdo completo copiado — cole aqui no WhatsApp)`;
    const opened = window.open(`https://wa.me/?text=${encodeURIComponent(preview)}`, "_blank");
    return Boolean(opened);
  } catch {
    const opened = window.open(`https://wa.me/?text=${encodeURIComponent(message.slice(0, MAX))}`, "_blank");
    return Boolean(opened);
  }
}