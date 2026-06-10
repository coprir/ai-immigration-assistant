"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, BookOpen, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/shell";

interface Msg {
  role: "user" | "assistant";
  content: string;
  citations?: { title: string; source: string }[];
  confidence?: number;
  engine?: string;
}

const SUGGESTIONS = [
  "Do I qualify for the Digital Nomad Visa?",
  "I'm an EU citizen — what do I need to live in Cyprus?",
  "My pink slip expires in 2 months. What now?",
  "What documents does a BCS work permit need?",
  "Can my spouse work if I'm on a tech-company permit?",
];

// Lightweight markdown: bold + line breaks + bullets (avoids a md dependency).
function renderMd(text: string) {
  const html = text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong class='text-white'>$1</strong>")
    .replace(/^- (.+)$/gm, "<li class='ml-4 list-disc'>$1</li>")
    .replace(/\n\n/g, "<br/><br/>")
    .replace(/\n(?![<])/g, "<br/>");
  return { __html: html };
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    setInput("");
    const history = messages.map(m => ({ role: m.role, content: m.content }));
    setMessages(m => [...m, { role: "user", content: question }]);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      setMessages(m => [...m, { role: "assistant", ...data, content: data.answer }]);
    } catch (e) {
      setMessages(m => [...m, { role: "assistant", content: `Something went wrong: ${e instanceof Error ? e.message : "unknown error"}. Please try again.` }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <PageHeader
        badge="AI Assistant"
        title="Ask your immigration co-pilot"
        subtitle="Grounded in Cyprus immigration sources, personalized to your profile. General guidance, not legal advice."
      />

      <div className="glass flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-500/30 to-mint-500/20 ring-1 ring-brand-400/20">
                <Sparkles className="h-6 w-6 text-brand-300" />
              </span>
              <h3 className="mt-4 font-semibold text-white">What's on your mind?</h3>
              <p className="mt-1 max-w-sm text-sm text-slate-400">Try one of these to see how grounded, personalized answers look:</p>
              <div className="mt-5 flex max-w-xl flex-wrap justify-center gap-2">
                {SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => send(s)} className="chip transition hover:border-brand-400/50 hover:text-white">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="ml-auto max-w-xl rounded-2xl rounded-br-md bg-brand-600/30 px-4 py-3 text-sm text-slate-100 ring-1 ring-brand-400/20">
                {m.content}
              </div>
            ) : (
              <div key={i} className="max-w-2xl rounded-2xl rounded-bl-md bg-white/[0.05] px-4 py-3 text-sm leading-relaxed text-slate-300 ring-1 ring-white/10">
                <div dangerouslySetInnerHTML={renderMd(m.content)} />
                {(m.citations?.length || m.confidence !== undefined) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/5 pt-3 text-xs text-slate-500">
                    {m.citations?.slice(0, 3).map(c => (
                      <span key={c.title} className="chip !py-0.5 !text-[11px]">
                        <BookOpen className="h-3 w-3" /> {c.title.length > 42 ? c.title.slice(0, 42) + "…" : c.title}
                      </span>
                    ))}
                    {m.confidence !== undefined && (
                      <span className={m.confidence > 0.7 ? "text-mint-400" : "text-amber-400"}>
                        confidence {(m.confidence * 100).toFixed(0)}%
                      </span>
                    )}
                  </div>
                )}
              </div>
            ),
          )}

          {busy && (
            <div className="flex max-w-xs items-center gap-2 rounded-2xl bg-white/[0.05] px-4 py-3 text-sm text-slate-400 ring-1 ring-white/10">
              <Loader2 className="h-4 w-4 animate-spin text-brand-300" /> Consulting the knowledge base…
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={e => { e.preventDefault(); send(input); }}
          className="flex gap-3 border-t border-white/5 bg-ink-950/40 p-4"
        >
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask about visas, permits, renewals, documents…"
            className="input flex-1"
            maxLength={4000}
          />
          <button type="submit" disabled={busy || !input.trim()} className="btn-primary disabled:opacity-40">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
