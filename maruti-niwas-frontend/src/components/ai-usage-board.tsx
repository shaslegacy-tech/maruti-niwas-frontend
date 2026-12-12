import { Sparkles } from "lucide-react";
import type { AiUsage } from "../lib/api";

const n = (v: number) => v.toLocaleString("en-IN");
// A local helper: this is a server page, so it cannot call functions that live in client-only files.
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
const ROLE: Record<string, string> = { RESIDENT: "Residents", TREASURER: "Treasurer", SECRETARY: "Secretary", CHAIRMAN: "Chairman" };

/** What the assistant is being used for, what it costs, and where it fails. All plain text, no AI involved. */
export function AiUsageBoard({ usage: u }: { usage: AiUsage }) {
  const budgetPct = u.monthlyTokenBudget > 0 ? Math.min(100, Math.round((u.tokensThisMonth / u.monthlyTokenBudget) * 100)) : 0;
  const tiles: [string, string, string?][] = [
    ["Questions", n(u.requests), `last ${u.days} days`],
    ["Smart answers", n(u.aiRequests), u.aiRequests ? `average ${n(u.avgAiLatencyMs)} ms` : undefined],
    ["Quick answers", n(u.basicRequests), "built-in lookups, free"],
    ["Permission refusals", n(u.denied), u.denied ? "someone asked for what they may not see" : undefined],
    ["Errors", n(u.errors), u.errors ? "the quick answer was used instead" : undefined],
    ["Not understood", n(u.notUnderstood)],
  ];
  return (
    <>
      <header className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight"><Sparkles className="size-5 text-accent" />AI usage</h1>
        <p className="text-sm text-muted">
          {u.enabled ? `Society AI is on (${u.provider}, ${u.model}).` : "Society AI is switched off: everything is answered by built-in lookups and nothing leaves this server."}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {tiles.map(([label, value, hint]) => (
          <div key={label} className="glass p-4"><p className="text-xs text-muted">{label}</p><p className="mt-1.5 text-xl font-semibold tabular-nums">{value}</p>{hint && <p className="mt-1 text-[11px] text-muted">{hint}</p>}</div>
        ))}
      </div>

      <section className="glass mt-4 p-5">
        <h2 className="mb-3 text-sm font-medium">Tokens and cost</h2>
        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div><dt className="text-xs text-muted">Sent (last {u.days} days)</dt><dd className="font-semibold tabular-nums">{n(u.inputTokens)}</dd></div>
          <div><dt className="text-xs text-muted">Received (last {u.days} days)</dt><dd className="font-semibold tabular-nums">{n(u.outputTokens)}</dd></div>
          <div><dt className="text-xs text-muted">This month</dt><dd className="font-semibold tabular-nums">{n(u.tokensThisMonth)}</dd></div>
          <div><dt className="text-xs text-muted">Estimated cost</dt><dd className="font-semibold tabular-nums">{u.estimatedCostUsd === null ? "–" : `$${u.estimatedCostUsd}`}</dd></div>
        </dl>
        {u.monthlyTokenBudget > 0 && (
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs text-muted"><span>Monthly budget</span><span>{n(u.tokensThisMonth)} of {n(u.monthlyTokenBudget)} ({budgetPct}%)</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-foreground/10"><div className={`h-full ${budgetPct >= 90 ? "bg-expense" : budgetPct >= 70 ? "bg-warn" : "bg-income"}`} style={{ width: `${budgetPct}%` }} /></div>
            <p className="mt-1.5 text-[11px] text-muted">When the budget is used up, questions are answered by the free built-in lookups until next month.</p>
          </div>
        )}
        {u.estimatedCostUsd === null && <p className="mt-3 text-[11px] text-muted">Add your provider&apos;s prices (AI_PRICE_INPUT_PER_MILLION and AI_PRICE_OUTPUT_PER_MILLION) to see a cost estimate.</p>}
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="glass p-5">
          <h2 className="mb-3 text-sm font-medium">Who asks</h2>
          {Object.keys(u.byRole).length === 0 ? <p className="text-sm text-muted">No questions yet.</p> : (
            <ul className="divide-y divide-border">
              {Object.entries(u.byRole).map(([role, c]) => <li key={role} className="flex justify-between py-1.5 text-sm"><span>{ROLE[role] ?? role}</span><span className="tabular-nums text-muted">{n(c)}</span></li>)}
            </ul>
          )}
        </section>
        <section className="glass p-5">
          <h2 className="mb-3 text-sm font-medium">What gets looked up</h2>
          {u.byTools.length === 0 ? <p className="text-sm text-muted">Nothing yet.</p> : (
            <ul className="divide-y divide-border">
              {u.byTools.map((t) => <li key={t.tools} className="flex justify-between gap-3 py-1.5 text-sm"><span className="min-w-0 truncate">{t.tools.replaceAll("get_", "").replaceAll("_", " ")}</span><span className="tabular-nums text-muted">{n(t.count)}</span></li>)}
            </ul>
          )}
        </section>
      </div>

      <section className="glass mt-4 p-5">
        <h2 className="mb-1 text-sm font-medium">Most common questions</h2>
        {!u.questionLogging ? <p className="text-sm text-muted">Question text is not being kept (AI_LOG_QUESTIONS is off).</p>
          : u.topQuestions.length === 0 ? <p className="text-sm text-muted">No questions yet.</p> : (
            <>
              <p className="mb-2 text-[11px] text-muted">Phone numbers, emails and long numbers are removed before a question is stored, and old entries are deleted automatically.</p>
              <ul className="divide-y divide-border">
                {u.topQuestions.map((q) => <li key={q.question} className="flex justify-between gap-3 py-1.5 text-sm"><span className="min-w-0 truncate">{q.question}</span><span className="tabular-nums text-muted">{n(q.count)}</span></li>)}
              </ul>
            </>
          )}
      </section>

      <section className="glass mt-4 p-5">
        <h2 className="mb-3 text-sm font-medium">Questions that failed or were not understood</h2>
        {u.failures.length === 0 ? <p className="text-sm text-muted">None. 🎉</p> : (
          <ul className="divide-y divide-border">
            {u.failures.map((f, i) => (
              <li key={i} className="py-2 text-sm">
                <p className="truncate">{f.question ?? <span className="text-muted">(question not kept)</span>}</p>
                <p className="text-[11px] text-muted">{f.outcome === "ERROR" ? `Provider problem${f.errorCode ? ` (${f.errorCode})` : ""}` : "Not understood"} · {when(f.at)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
