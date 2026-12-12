import { Lightbulb } from "lucide-react";
import Link from "next/link";
import type { InsightsOverview } from "@/lib/api";
import { Chip, OVERALL, ReminderList } from "./insights-parts";

/** A small card for a role's home screen: what to do next (and, for the committee, how the society is doing). */
export function InsightsCard({ overview }: { overview: InsightsOverview | null }) {
  if (!overview) return null;                                   // a failing insights service must never break a dashboard
  const { health, reminders, alerts } = overview;
  const high = alerts.filter((a) => a.severity === "HIGH").length;
  if (!health && reminders.length === 0) return null;
  return (
    <section className="glass mb-4 p-5" aria-label="Insights">
      <div className="mb-1 flex items-center gap-2">
        <Lightbulb className="size-4 text-accent" />
        <h2 className="text-sm font-medium">{health ? "Society insights" : "Reminders"}</h2>
        {health && <Chip className={OVERALL[health.overall] ?? ""}>{health.overall}</Chip>}
        <Link href="/insights" className="ml-auto text-xs text-accent hover:underline">See all</Link>
      </div>
      {health && alerts.length > 0 && (
        <p className="mt-1 text-xs text-muted">{alerts.length} alert{alerts.length === 1 ? "" : "s"}{high ? `, ${high} high priority` : ""}.</p>
      )}
      {reminders.length > 0 ? <ReminderList items={reminders} limit={3} /> : <p className="py-3 text-sm text-muted">Nothing needs your attention right now.</p>}
    </section>
  );
}
