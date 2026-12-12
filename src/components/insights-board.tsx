import { Lightbulb } from "lucide-react";
import Link from "next/link";
import type { InsightFinancial, InsightsOverview } from "@/lib/api";
import { inr } from "@/lib/format";
import { AlertList, Chip, DOT, OVERALL, ReminderList } from "./insights-parts";

const TREND: Record<string, string> = { UP: "rising", DOWN: "falling", STABLE: "steady", UNKNOWN: "not enough history" };
const monthText = (m: InsightFinancial["month"]) => {
  const [y, mo] = Array.isArray(m) ? m : String(m).split("-").map(Number);
  return new Date(y, mo - 1, 1).toLocaleString("en-IN", { month: "long", year: "numeric" });
};

/** The Insights page. What appears depends on the role; the server decides, this only draws what it was given. */
export function InsightsBoard({ data }: { data: InsightsOverview }) {
  const { health, reminders, alerts, financial, financialLast } = data;
  const subtitle = data.role === "RESIDENT" ? "What needs your attention." : data.role === "SECRETARY" ? "Meetings, notices, complaints and the society's health." : "The society's health, alerts and figures, worked out from the books.";
  return (
    <>
      <header className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight"><Lightbulb className="size-5 text-accent" />Insights</h1>
        <p className="text-sm text-muted">{subtitle}</p>
      </header>

      {health && (
        <section className="glass p-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 className="text-sm font-medium">Society health</h2>
            <Chip className={OVERALL[health.overall] ?? ""}>{health.overall}</Chip>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {health.areas.map((a) => (
              <div key={a.key} className="rounded-xl bg-foreground/5 p-3.5">
                <div className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${DOT[a.status]}`} aria-hidden /><p className="text-sm font-medium">{a.label}</p><span className="ml-auto text-[10px] font-semibold text-muted">{a.statusLabel}</span></div>
                <p className="mt-1.5 text-xs text-muted">{a.summary}</p>
              </div>
            ))}
          </div>
          {health.recommendations.length > 0 && (
            <div className="mt-5">
              <h3 className="mb-1 text-xs font-medium text-muted">Recommendations</h3>
              <p className="mb-2 text-[11px] text-muted">These are suggestions worked out from the figures. The decisions stay with the committee.</p>
              <ul className="divide-y divide-border">
                {health.recommendations.map((r, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 py-2.5"><span className="text-sm">{r.text}</span><Link href={r.link} className="shrink-0 rounded-lg bg-accent/12 px-2.5 py-1 text-xs font-medium text-accent hover:bg-accent/20">{r.linkLabel}</Link></li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section className="glass mt-4 p-5">
        <h2 className="mb-1 text-sm font-medium">Reminders</h2>
        <p className="mb-1 text-[11px] text-muted">Most important first. Nothing is sent automatically.</p>
        {reminders.length === 0 ? <p className="py-4 text-center text-sm text-muted">Nothing needs your attention right now.</p> : <ReminderList items={reminders} />}
      </section>

      {health && (
        <section className="glass mt-4 p-5">
          <h2 className="mb-1 text-sm font-medium">Alerts</h2>
          <p className="mb-1 text-[11px] text-muted">Things that look unusual. Alerts only report: they never change a record.</p>
          {alerts.length === 0 ? <p className="py-4 text-center text-sm text-muted">No alerts right now. Nothing looks unusual.</p> : <AlertList items={alerts} />}
        </section>
      )}

      {[financial, financialLast].map((f, i) => f && (
        <section key={i} className="glass mt-4 p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-medium">{i === 0 ? "This month" : "Last month"}: {monthText(f.month)}</h2>
            {f.expenseTrend !== "UNKNOWN" && <Chip className="bg-foreground/10 text-muted">Expenses {TREND[f.expenseTrend]}</Chip>}
            {f.collectionTrend !== "UNKNOWN" && <Chip className="bg-foreground/10 text-muted">Collection {TREND[f.collectionTrend]}</Chip>}
          </div>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {([["Opening", f.figures.opening], ["Income", f.figures.maintenance + f.figures.otherIncome], ["Expenses", f.figures.expenses], ["Closing", f.figures.closing]] as [string, number][]).map(([l, v]) => (
              <div key={l} className="rounded-xl bg-foreground/5 p-3"><dt className="text-[11px] text-muted">{l}</dt><dd className="text-base font-semibold tabular-nums">{inr(v)}</dd></div>
            ))}
          </dl>
          <ul className="mt-3 space-y-1.5">{f.lines.map((l, j) => <li key={j} className="text-sm text-muted">{l}</li>)}</ul>
          {f.categories.length > 0 && (
            <table className="mt-4 w-full text-left text-sm">
              <thead><tr className="text-xs text-muted"><th className="pb-1 font-medium">Where the money went</th><th className="pb-1 text-right font-medium">Amount</th><th className="pb-1 text-right font-medium">Share</th></tr></thead>
              <tbody>{f.categories.slice(0, 6).map((c) => <tr key={c.category} className="border-t border-border"><td className="py-1.5">{c.category}</td><td className="py-1.5 text-right tabular-nums">{inr(c.amount)}</td><td className="py-1.5 text-right tabular-nums text-muted">{c.sharePct}%</td></tr>)}</tbody>
            </table>
          )}
        </section>
      ))}
    </>
  );
}
