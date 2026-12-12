import Link from "next/link";
import type { InsightAlert, InsightReminder } from "@/lib/api";

const PRIORITY: Record<InsightReminder["priority"], string> = {
  URGENT: "bg-expense text-white", HIGH: "bg-expense/15 text-expense", MEDIUM: "bg-warn/15 text-warn", LOW: "bg-foreground/10 text-muted",
};
const SEVERITY: Record<InsightAlert["severity"], string> = { HIGH: "bg-expense/15 text-expense", WARNING: "bg-warn/15 text-warn", INFO: "bg-foreground/10 text-muted" };
export const OVERALL: Record<string, string> = { "STABLE": "bg-income/15 text-income", "NEEDS ATTENTION": "bg-warn/15 text-warn", "ACTION NEEDED": "bg-expense/15 text-expense" };
export const DOT: Record<string, string> = { GOOD: "bg-income", ATTENTION: "bg-warn", ACTION: "bg-expense" };

export function Chip({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide ${className}`}>{children}</span>;
}

export function ReminderList({ items, limit }: { items: InsightReminder[]; limit?: number }) {
  const shown = limit ? items.slice(0, limit) : items;
  return (
    <ul className="divide-y divide-border">
      {shown.map((r) => (
        <li key={r.id} className="flex items-start gap-3 py-3">
          <Chip className={PRIORITY[r.priority]}>{r.priority}</Chip>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{r.title}</p>
            <p className="mt-0.5 text-xs text-muted">{r.detail}</p>
          </div>
          <Link href={r.link} className="shrink-0 rounded-lg bg-accent/12 px-2.5 py-1 text-xs font-medium text-accent hover:bg-accent/20">{r.linkLabel}</Link>
        </li>
      ))}
    </ul>
  );
}

export function AlertList({ items }: { items: InsightAlert[] }) {
  return (
    <ul className="divide-y divide-border">
      {items.map((a) => (
        <li key={a.id} className="flex items-start gap-3 py-3">
          <Chip className={SEVERITY[a.severity]}>{a.severity}</Chip>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{a.title}</p>
            <p className="mt-0.5 text-xs text-muted">{a.detail}</p>
          </div>
          <Link href={a.link} className="shrink-0 rounded-lg bg-foreground/8 px-2.5 py-1 text-xs font-medium hover:bg-foreground/12">View</Link>
        </li>
      ))}
    </ul>
  );
}
