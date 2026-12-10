import { useEffect, useRef, useState } from "react";
import { ArrowUp, Asterisk } from "lucide-react";
import { cn } from "@/lib/utils";
import { assistantReplies, suggestedPrompts } from "../mockData";
import { PageHeader } from "../ui";

// shortcut: keyword-matched canned replies, replace with the /api assistant call when wiring the backend
function replyTo(text) {
  const t = text.toLowerCase();
  if (/due|deadline|file|filing/.test(t)) return assistantReplies.due;
  if (/expense|spend|spent/.test(t)) return assistantReplies.expense;
  if (/owe|unpaid|receivable|collect/.test(t)) return assistantReplies.owe;
  if (/gst|tax/.test(t)) return assistantReplies.gst;
  return assistantReplies.fallback;
}

function Message({ from, children }) {
  const prava = from === "prava";
  return (
    <li className={cn("flex gap-3", !prava && "justify-end")}>
      {prava && (
        <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-p-accent/15 text-p-accent" aria-hidden="true">
          <Asterisk className="size-4" strokeWidth={2.5} />
        </span>
      )}
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-6",
          prava
            ? "border border-p-accent/30 bg-p-card text-white shadow-[0_0_28px_-10px_rgba(59,107,255,0.55)]"
            : "border border-white/6 bg-p-raised text-white",
        )}
      >
        <span className="sr-only">{prava ? "Prava said:" : "You said:"}</span>
        {children}
      </div>
    </li>
  );
}

export default function Assistant() {
  const [messages, setMessages] = useState([{ id: 0, from: "prava", text: "Ask me about your invoices, bills, GST or deadlines." }]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const end = useRef(null);

  // braces matter: scrollIntoView returns a Promise in recent Chrome, and React would call it as a cleanup
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking]);

  const send = (text) => {
    const q = text.trim();
    if (!q || thinking) return;
    setMessages((m) => [...m, { id: m.length, from: "you", text: q }]);
    setDraft("");
    setThinking(true);
    setTimeout(() => {
      setMessages((m) => [...m, { id: m.length, from: "prava", text: replyTo(q) }]);
      setThinking(false);
    }, 700);
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col">
      <PageHeader title="Ask Prava" subtitle="Answers come from your invoices, bills and filings" />
      <ol className="grid gap-4 pb-6" aria-live="polite">
        {messages.map((m) => <Message key={m.id} from={m.from}>{m.text}</Message>)}
        {thinking && (
          <Message from="prava">
            <span className="inline-flex gap-1 py-1" aria-label="Prava is typing">
              {[0, 1, 2].map((i) => <span key={i} className="size-1.5 rounded-full bg-white/50 motion-safe:animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />)}
            </span>
          </Message>
        )}
        <li ref={end} aria-hidden="true" />
      </ol>

      <div className="sticky bottom-20 rounded-3xl border border-white/8 bg-p-bg/80 p-3 backdrop-blur-xl md:bottom-6">
        <div className="mb-3 flex flex-wrap gap-2">
          {suggestedPrompts.map((p) => (
            <button key={p} type="button" onClick={() => send(p)} disabled={thinking} className="h-8 rounded-full border border-white/10 bg-white/4 px-3 text-xs text-white/80 transition-colors duration-150 hover:border-p-accent/50 hover:text-white disabled:opacity-40">
              {p}
            </button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(draft); }} className="flex items-center gap-2">
          <label className="flex-1">
            <span className="sr-only">Message Prava</span>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask a question" className="h-12 w-full rounded-2xl border border-white/8 bg-p-card px-4 text-sm text-white placeholder:text-p-muted focus:border-p-accent/60 focus:outline-none" />
          </label>
          <button type="submit" aria-label="Send" disabled={!draft.trim() || thinking} className="grid size-12 place-items-center rounded-2xl bg-p-accent text-white transition-[background-color,transform] duration-150 hover:bg-[#5580FF] active:scale-95 disabled:opacity-40">
            <ArrowUp className="size-5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
