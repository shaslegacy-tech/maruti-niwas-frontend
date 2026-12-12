import Link from "next/link";
import { type AiBlock, type Tone } from "@/lib/ai";

const TEXT_TONE: Record<Tone, string> = { good: "text-income", warn: "text-warn", bad: "text-expense", neutral: "text-muted" };
const BOX_TONE: Record<Tone, string> = { good: "bg-income/10 text-income", warn: "bg-warn/10 text-warn", bad: "bg-expense/10 text-expense", neutral: "bg-foreground/6" };

/** Draws the exact, verified figures the server sends. Everything is plain text (never HTML) and links stay inside the app. */
export function AiBlocks({ blocks }: { blocks: AiBlock[] }) {
  return (
    <div className="w-full min-w-0 space-y-2.5">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "text":
            return <p key={i} className="break-words text-sm text-muted">{b.text}</p>;
          case "alert":
            return <p key={i} className={`break-words rounded-lg px-3 py-2 text-sm ${BOX_TONE[b.tone]}`}>{b.text}</p>;
          case "stats":
            return (
              <div key={i} className="min-w-0 rounded-xl bg-foreground/5 p-3">
                {b.title && <p className="mb-2 text-xs font-medium text-muted">{b.title}</p>}
                <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
                  {b.items.map((it, j) => (
                    <div key={j} className="min-w-0"><dt className="break-words text-[11px] text-muted">{it.label}</dt><dd className="break-words text-sm font-semibold tabular-nums">{it.value}</dd></div>
                  ))}
                </dl>
              </div>
            );
          case "list":
            return (
              <div key={i} className="min-w-0 rounded-xl bg-foreground/5 p-3">
                {b.title && <p className="mb-1.5 text-xs font-medium text-muted">{b.title}</p>}
                <ul className="divide-y divide-border">
                  {b.items.map((it, j) => (
                    <li key={j} className="flex min-w-0 items-start justify-between gap-3 py-1.5 text-sm">
                      <span className="min-w-0 break-words">{it.label}</span>
                      <span className={`max-w-[45%] shrink-0 break-words text-right text-xs font-medium ${TEXT_TONE[it.tone]}`}>{it.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          case "table":
            return (
              <div key={i} className="min-w-0 rounded-xl bg-foreground/5 p-3">
                {b.title && <p className="mb-1.5 text-xs font-medium text-muted">{b.title}</p>}
                <div className="max-w-full overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead><tr>{b.headers.map((h, j) => <th key={j} className="pb-1 pr-3 font-medium text-muted">{h}</th>)}</tr></thead>
                    <tbody>
                      {b.rows.map((r, j) => (
                        <tr key={j} className="border-t border-border">{r.map((c, k) => <td key={k} className="py-1.5 pr-3 tabular-nums">{c}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          case "buttons":
            return b.items.length === 0 ? null : (
              <div key={i} className="flex flex-wrap gap-2">
                {b.items.map((it, j) => (
                  <Link key={j} href={it.href} className="rounded-lg bg-accent/12 px-3 py-1.5 text-xs font-medium text-accent transition hover:bg-accent/20">{it.label}</Link>
                ))}
              </div>
            );
        }
      })}
    </div>
  );
}
