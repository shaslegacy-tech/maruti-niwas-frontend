"use client";

import { RotateCcw, SendHorizontal, Sparkles, X } from "lucide-react";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { askAi, getAiStatus } from "@/lib/api";
import { type AiStatus, type ChatMessage, safeBlocks, toHistory } from "@/lib/ai";
import { AiBlocks } from "./ai-blocks";

const ERROR_TEXT = "I couldn't retrieve the latest information. Please try again.";

/** ✨ Ask Society AI: a floating button on every screen that opens a small chat. */
export function AskAi() {
  const [status, setStatus] = useState<AiStatus | null>(null);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const nextId = useRef(1);
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { getAiStatus().then(setStatus).catch(() => setStatus(null)); }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" }); }, [messages, busy]);

  const send = useCallback(async (raw: string) => {
    const question = raw.trim();
    if (!question || busy) return;
    const history = toHistory(messages);
    setMessages((m) => [...m, { id: nextId.current++, role: "user", text: question }]);
    setInput("");
    setBusy(true);
    try {
      const a = await askAi(question, history);
      setMessages((m) => [...m, { id: nextId.current++, role: "assistant", text: a.reply, blocks: safeBlocks(a.blocks), notice: a.notice, denied: a.denied, suggestions: a.suggestions }]);
    } catch {
      setMessages((m) => [...m, { id: nextId.current++, role: "assistant", text: ERROR_TEXT, blocks: [], denied: false }]);
    } finally {
      setBusy(false);
    }
  }, [busy, messages]);

  function submit(e: FormEvent) { e.preventDefault(); void send(input); }

  if (!status) return null;                       // not signed in yet, or the server has no AI endpoint
  const last = messages[messages.length - 1];
  const chips = last?.role === "assistant" ? (last.suggestions ?? []) : messages.length === 0 ? status.suggestions : [];

  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} aria-label={status.label}
                className="fixed bottom-24 right-4 z-40 flex items-center gap-2 rounded-full bg-accent px-4 py-3 text-sm font-medium text-white shadow-lg transition hover:opacity-90 md:bottom-6 md:right-6">
          <Sparkles className="size-4" /><span className="hidden sm:inline">{status.label}</span><span className="sm:hidden">Ask AI</span>
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 md:inset-auto md:bottom-6 md:right-6" role="dialog" aria-label={status.label} aria-modal="true">
          <button className="absolute inset-0 bg-black/40 md:hidden" aria-label="Close" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 top-14 flex flex-col overflow-hidden rounded-t-2xl border border-border bg-background shadow-2xl md:static md:h-[min(38rem,82vh)] md:w-[25rem] md:rounded-2xl">
            <header className="flex shrink-0 items-center gap-2 border-b border-border bg-background px-4 py-3">
              <Sparkles className="size-4 text-accent" />
              <h2 className="text-sm font-semibold">{status.label}</h2>
              <span title={status.mode === "ai" ? "Answers are worded by AI. Every figure comes from the society's records." : "Built-in lookups. Switch on Society AI for fuller answers."}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${status.mode === "ai" ? "bg-accent/15 text-accent" : "bg-foreground/10 text-muted"}`}>
                {status.mode === "ai" ? "Smart answers" : "Quick answers"}
              </span>
              <div className="ml-auto flex items-center gap-1">
                {messages.length > 0 && (
                  <button onClick={() => setMessages([])} aria-label="Start a new conversation" title="New conversation" className="grid size-8 place-items-center rounded-lg text-muted hover:text-foreground"><RotateCcw className="size-4" /></button>
                )}
                <button onClick={() => setOpen(false)} aria-label="Close" className="grid size-8 place-items-center rounded-lg text-muted hover:text-foreground"><X className="size-4" /></button>
              </div>
            </header>

            <div ref={scroller} className="min-h-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto px-4 py-4">
              {messages.length === 0 && (
                <p className="text-sm text-muted">Ask about your society in English, Hindi or Hinglish. I only look things up: I never change anything.</p>
              )}
              {messages.map((m) => (
                <div key={m.id} className={`min-w-0 ${m.role === "user" ? "flex justify-end" : "w-full"}`}>
                  {m.role === "user" ? (
                    <p className="max-w-[85%] break-words rounded-2xl bg-accent px-3.5 py-2 text-sm text-white">{m.text}</p>
                  ) : (
                    <div className="w-full min-w-0 max-w-full space-y-2.5 overflow-hidden rounded-2xl bg-foreground/5 p-3">
                      <p className={`whitespace-pre-wrap break-words text-sm ${m.denied ? "text-expense" : ""}`}>{m.text}</p>
                      {m.blocks && m.blocks.length > 0 && <AiBlocks blocks={m.blocks} />}
                      {m.notice && <p className="text-[11px] text-muted">{m.notice}</p>}
                    </div>
                  )}
                </div>
              ))}
              {busy && <p className="text-sm text-muted" aria-live="polite">Looking it up…</p>}
              {!busy && chips.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {chips.slice(0, 4).map((c) => (
                    <button key={c} onClick={() => void send(c)} className="rounded-full border border-border px-3 py-1.5 text-xs text-muted transition hover:text-foreground">{c}</button>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={submit} className="flex shrink-0 items-center gap-2 border-t border-border bg-background p-3">
              <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder={status.placeholder}
                     className="field min-w-0 flex-1" aria-label="Your question" />
              <button disabled={busy || !input.trim()} aria-label="Send"
                      className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-white transition hover:opacity-90 disabled:opacity-40"><SendHorizontal className="size-4" /></button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
