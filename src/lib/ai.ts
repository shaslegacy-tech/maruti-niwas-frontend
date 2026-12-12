export type Tone = "good" | "warn" | "bad" | "neutral";

export type AiBlock =
  | { type: "text"; text: string }
  | { type: "stats"; title: string; items: { label: string; value: string }[] }
  | { type: "list"; title: string; items: { label: string; value: string; tone: Tone }[] }
  | { type: "table"; title: string; headers: string[]; rows: string[][] }
  | { type: "alert"; tone: Tone; text: string }
  | { type: "buttons"; items: { label: string; href: string }[] };

export interface AiAnswer {
  reply: string; blocks: AiBlock[]; mode: "ai" | "basic"; notice: string | null; suggestions: string[]; denied: boolean;
}

export interface AiStatus { enabled: boolean; mode: "ai" | "basic"; label: string; placeholder: string; suggestions: string[] }

export interface ChatMessage {
  id: number; role: "user" | "assistant"; text: string;
  blocks?: AiBlock[]; notice?: string | null; denied?: boolean; suggestions?: string[];
}

const TONES = new Set(["good", "warn", "bad", "neutral"]);
const str = (v: unknown): string => (typeof v === "string" ? v : v == null ? "" : String(v));
const tone = (v: unknown): Tone => (typeof v === "string" && TONES.has(v) ? (v as Tone) : "neutral");

export const isInternalHref = (href: unknown): href is string =>
  typeof href === "string" && href.startsWith("/") && !href.startsWith("//") && !href.includes("\\") && !/[\u0000-\u001f]/.test(href);

export function safeBlocks(raw: unknown): AiBlock[] {
  if (!Array.isArray(raw)) return [];
  const out: AiBlock[] = [];
  for (const b of raw) {
    if (!b || typeof b !== "object") continue;
    const x = b as Record<string, unknown>;
    switch (x.type) {
      case "text": out.push({ type: "text", text: str(x.text) }); break;
      case "alert": out.push({ type: "alert", tone: tone(x.tone), text: str(x.text) }); break;
      case "stats":
        out.push({
          type: "stats",
          title: str(x.title),
          items: (Array.isArray(x.items) ? x.items : []).map((i: unknown) => {
            const item = i as Record<string, unknown>;
            return { label: str(item?.label), value: str(item?.value) };
          }),
        });
        break;
      case "list":
        out.push({
          type: "list",
          title: str(x.title),
          items: (Array.isArray(x.items) ? x.items : []).map((i: unknown) => {
            const item = i as Record<string, unknown>;
            return { label: str(item?.label), value: str(item?.value), tone: tone(item?.tone) };
          }),
        });
        break;
      case "table":
        out.push({
          type: "table",
          title: str(x.title),
          headers: (Array.isArray(x.headers) ? x.headers : []).map(str),
          rows: (Array.isArray(x.rows) ? x.rows : []).map((r: unknown) => (Array.isArray(r) ? r.map(str) : [])),
        });
        break;
      case "buttons":
        out.push({
          type: "buttons",
          items: (Array.isArray(x.items) ? x.items : [])
            .filter((i: unknown) => isInternalHref((i as Record<string, unknown>)?.href))
            .map((i: unknown) => {
              const item = i as Record<string, unknown>;
              return { label: str(item.label), href: item.href as string };
            }),
        });
        break;
      default: break;
    }
  }
  return out;
}

export function toHistory(messages: ChatMessage[], limit = 6): { role: "user" | "assistant"; text: string }[] {
  return messages
    .filter((m) => m.text.trim().length > 0)
    .slice(-limit)
    .map((m) => ({ role: m.role, text: m.text.slice(0, 600) }));
}
