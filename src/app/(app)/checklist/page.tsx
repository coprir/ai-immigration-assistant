"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Circle, Clock, Loader2, ListChecks } from "lucide-react";
import { PageHeader } from "@/components/shell";
import { CYPRUS_VISA_TYPES } from "@/lib/cyprus-data";

interface Item { id: string; title: string; category: string; required: boolean; note: string | null; etaDays: number }
interface Step { step: number; title: string; detail: string }

const CAT_COLORS: Record<string, string> = {
  identity: "text-brand-300 bg-brand-500/10 border-brand-400/20",
  financial: "text-mint-300 bg-mint-500/10 border-mint-400/20",
  employment: "text-violet-300 bg-violet-500/10 border-violet-400/20",
  housing: "text-amber-300 bg-amber-500/10 border-amber-400/20",
  health: "text-rose-300 bg-rose-500/10 border-rose-400/20",
  legal: "text-slate-300 bg-white/5 border-white/10",
};

function ChecklistInner() {
  const params = useSearchParams();
  const [visa, setVisa] = useState(params.get("visa") ?? "cy-digital-nomad");
  const [familySize] = useState(Number(params.get("familySize") ?? "1"));
  const [items, setItems] = useState<Item[]>([]);
  const [steps, setSteps] = useState<Step[]>([]);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    setBusy(true);
    fetch(`/api/checklist?visa=${visa}&familySize=${familySize}`)
      .then(r => r.json())
      .then(d => { setItems(d.items ?? []); setSteps(d.steps ?? []); })
      .finally(() => setBusy(false));
  }, [visa, familySize]);

  const progress = items.length ? Math.round((done.size / items.length) * 100) : 0;

  return (
    <>
      <PageHeader
        badge="Smart Checklist"
        title="Your personalized application plan"
        subtitle="Generated for your visa type and family situation, ordered by realistic preparation time."
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        {CYPRUS_VISA_TYPES.map(v => (
          <button
            key={v.slug}
            onClick={() => { setVisa(v.slug); setDone(new Set()); }}
            className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
              visa === v.slug ? "border-brand-400/60 bg-brand-500/20 text-white" : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
            }`}
          >
            {v.name}
          </button>
        ))}
      </div>

      {busy ? (
        <div className="glass grid place-items-center p-16">
          <Loader2 className="h-7 w-7 animate-spin text-brand-300" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <div className="glass p-6">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-semibold text-white">
                  <ListChecks className="h-5 w-5 text-brand-300" /> Documents ({done.size}/{items.length})
                </h2>
                <span className="chip">{progress}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-mint-400 transition-all" style={{ width: `${progress}%` }} />
              </div>
              <ul className="mt-5 space-y-2.5">
                {items.map(it => {
                  const checked = done.has(it.id);
                  return (
                    <li key={it.id}>
                      <button
                        onClick={() => setDone(s => { const n = new Set(s); checked ? n.delete(it.id) : n.add(it.id); return n; })}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                          checked ? "border-mint-400/30 bg-mint-500/5" : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05]"
                        }`}
                      >
                        {checked
                          ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-mint-400" />
                          : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" />}
                        <span className="flex-1">
                          <span className={`block text-sm ${checked ? "text-slate-500 line-through" : "text-slate-200"}`}>{it.title}</span>
                          {it.note && <span className="mt-0.5 block text-xs text-slate-500">{it.note}</span>}
                        </span>
                        <span className="flex shrink-0 flex-col items-end gap-1.5">
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${CAT_COLORS[it.category] ?? CAT_COLORS.legal}`}>
                            {it.category}
                          </span>
                          <span className="flex items-center gap-1 text-[10px] text-slate-500">
                            <Clock className="h-3 w-3" /> ~{it.etaDays}d
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="glass p-6">
              <h2 className="font-semibold text-white">Step-by-step plan</h2>
              <ol className="mt-5 space-y-5">
                {steps.map(s => (
                  <li key={s.step} className="relative flex gap-4">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500/40 to-mint-500/20 text-sm font-bold text-brand-200 ring-1 ring-brand-400/30">
                      {s.step}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-white">{s.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">{s.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function ChecklistPage() {
  return (
    <Suspense fallback={<div className="glass grid place-items-center p-16"><Loader2 className="h-7 w-7 animate-spin text-brand-300" /></div>}>
      <ChecklistInner />
    </Suspense>
  );
}
