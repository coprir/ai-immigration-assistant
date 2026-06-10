"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft, RefreshCw, CheckCircle2, XCircle, HelpCircle, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/shell";

type Answers = {
  nationality: "eu" | "non-eu";
  purpose: "work" | "study" | "nomad" | "family" | "invest" | "visit";
  monthlyIncomeEur: number;
  savingsEur: number;
  hasJobOffer: boolean;
  hasDegree: boolean;
  remoteEmployer: boolean;
  familySize: number;
};

interface Result {
  slug: string; name: string; category: string; probability: number;
  metRequirements: { label: string; met: boolean | null }[];
  feesEur: number; processingDays: number; summary: string; pathToPR: boolean;
}

const DEFAULTS: Answers = {
  nationality: "non-eu", purpose: "nomad", monthlyIncomeEur: 3000, savingsEur: 10000,
  hasJobOffer: false, hasDegree: true, remoteEmployer: true, familySize: 1,
};

function Choice<T extends string>({ value, options, onChange }: {
  value: T; options: { v: T; label: string; hint?: string }[]; onChange: (v: T) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map(o => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(o.v)}
          className={`rounded-xl border p-4 text-left transition ${
            value === o.v
              ? "border-brand-400/60 bg-brand-500/15 ring-2 ring-brand-500/20"
              : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
          }`}
        >
          <span className="block text-sm font-semibold text-white">{o.label}</span>
          {o.hint && <span className="mt-1 block text-xs text-slate-400">{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}

export default function EligibilityPage() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>(DEFAULTS);
  const [results, setResults] = useState<Result[] | null>(null);
  const [euNote, setEuNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const steps = [
    {
      title: "Where is your passport from?",
      body: (
        <Choice
          value={a.nationality}
          onChange={v => setA({ ...a, nationality: v })}
          options={[
            { v: "non-eu", label: "Outside the EU/EEA", hint: "Kenya, India, UK, US, Russia, Ukraine…" },
            { v: "eu", label: "EU / EEA / Switzerland", hint: "Freedom of movement applies" },
          ]}
        />
      ),
    },
    {
      title: "What brings you to Cyprus?",
      body: (
        <Choice
          value={a.purpose}
          onChange={v => setA({ ...a, purpose: v })}
          options={[
            { v: "nomad", label: "Remote work", hint: "Foreign employer or clients" },
            { v: "work", label: "Local job", hint: "Cyprus-based employer" },
            { v: "study", label: "Studies", hint: "University or college" },
            { v: "family", label: "Joining family", hint: "Spouse/parent already in Cyprus" },
            { v: "invest", label: "Investment / retirement", hint: "Property or independent means" },
            { v: "visit", label: "Extended stay", hint: "Beyond 90 days, not working" },
          ]}
        />
      ),
    },
    {
      title: "Your finances",
      body: (
        <div className="space-y-5">
          <label className="block">
            <span className="text-sm font-medium text-slate-300">Net monthly income (EUR)</span>
            <input
              type="number" min={0} className="input mt-2"
              value={a.monthlyIncomeEur}
              onChange={e => setA({ ...a, monthlyIncomeEur: Number(e.target.value) })}
            />
            <span className="mt-1 block text-xs text-slate-500">Digital Nomad threshold: €3,500 · BCS salary: €2,500 gross</span>
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-300">Savings / investable funds (EUR)</span>
            <input
              type="number" min={0} className="input mt-2"
              value={a.savingsEur}
              onChange={e => setA({ ...a, savingsEur: Number(e.target.value) })}
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-300">Family members moving with you (including you)</span>
            <input
              type="number" min={1} max={12} className="input mt-2"
              value={a.familySize}
              onChange={e => setA({ ...a, familySize: Math.max(1, Number(e.target.value)) })}
            />
          </label>
        </div>
      ),
    },
    {
      title: "A few yes/no questions",
      body: (
        <div className="space-y-3">
          {([
            ["hasJobOffer", "I have a job offer from a Cyprus-based company"],
            ["hasDegree", "I hold a university degree (or 2+ years professional experience)"],
            ["remoteEmployer", "My employer/clients are based outside Cyprus"],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setA({ ...a, [key]: !a[key] })}
              className={`flex w-full items-center justify-between rounded-xl border p-4 text-left text-sm transition ${
                a[key] ? "border-mint-400/50 bg-mint-500/10 text-white" : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06]"
              }`}
            >
              {label}
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${a[key] ? "bg-mint-500/20 text-mint-300" : "bg-white/10 text-slate-400"}`}>
                {a[key] ? "Yes" : "No"}
              </span>
            </button>
          ))}
        </div>
      ),
    },
  ];

  async function submit() {
    setBusy(true);
    try {
      const res = await fetch("/api/eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(a),
      });
      const data = await res.json();
      setResults(data.results ?? []);
      setEuNote(data.euNote ?? null);
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setResults(null); setEuNote(null); setStep(0); setA(DEFAULTS);
  }

  if (euNote !== null || results !== null) {
    return (
      <>
        <PageHeader badge="Eligibility results" title="Your Cyprus visa routes, scored"
          subtitle="Approval probability is an estimate based on stated requirements — not a guarantee." />

        {euNote && (
          <div className="glass border-mint-400/30 p-6">
            <h2 className="flex items-center gap-2 font-semibold text-white">
              <CheckCircle2 className="h-5 w-5 text-mint-400" /> Good news — you don't need a visa
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{euNote}</p>
            <Link href="/knowledge/yellow-slip-guide" className="btn-primary mt-5">
              Read the Yellow Slip guide <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {results && results.length > 0 && (
          <div className="space-y-5">
            {results.map((r, i) => (
              <div key={r.slug} className={`glass p-6 ${i === 0 ? "ring-2 ring-brand-400/40 shadow-glow" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="font-semibold text-white">{r.name}</h2>
                      {i === 0 && <span className="chip border-brand-400/40 text-brand-300">Best match</span>}
                      {r.pathToPR && <span className="chip">Path to PR</span>}
                    </div>
                    <p className="mt-2 max-w-2xl text-sm text-slate-400">{r.summary}</p>
                  </div>
                  <div className="text-right">
                    <div className={`text-3xl font-bold ${r.probability >= 70 ? "text-mint-400" : r.probability >= 40 ? "text-amber-400" : "text-slate-500"}`}>
                      {r.probability}%
                    </div>
                    <div className="text-xs text-slate-500">approval estimate</div>
                  </div>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className={`h-full rounded-full ${r.probability >= 70 ? "bg-gradient-to-r from-mint-500 to-mint-300" : r.probability >= 40 ? "bg-amber-400" : "bg-slate-600"}`}
                    style={{ width: `${r.probability}%` }}
                  />
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {r.metRequirements.map(m => (
                    <span key={m.label} className="flex items-center gap-2 text-xs text-slate-400">
                      {m.met === true ? <CheckCircle2 className="h-4 w-4 shrink-0 text-mint-400" />
                        : m.met === false ? <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                        : <HelpCircle className="h-4 w-4 shrink-0 text-slate-500" />}
                      {m.label}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span>Fee €{r.feesEur}</span>·<span>~{r.processingDays} days processing</span>
                  <Link href={`/checklist?visa=${r.slug}&familySize=${a.familySize}`} className="btn-ghost ml-auto !px-4 !py-2 text-xs">
                    Generate checklist <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        <button onClick={reset} className="btn-ghost mt-8">
          <RefreshCw className="h-4 w-4" /> Start over
        </button>
      </>
    );
  }

  return (
    <>
      <PageHeader badge={`Step ${step + 1} of ${steps.length}`} title="Smart eligibility checker"
        subtitle="Seven questions. Every Cyprus route scored with requirements, fees and timelines." />

      <div className="mx-auto max-w-2xl">
        <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-mint-400 transition-all duration-500"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
        </div>

        <div className="glass p-7">
          <h2 className="mb-6 text-lg font-semibold text-white">{steps[step].title}</h2>
          {steps[step].body}
          <div className="mt-8 flex justify-between">
            <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} className="btn-ghost disabled:opacity-30">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            {step < steps.length - 1 ? (
              <button onClick={() => setStep(s => s + 1)} className="btn-primary">
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button onClick={submit} disabled={busy} className="btn-primary disabled:opacity-50">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} See my routes
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
