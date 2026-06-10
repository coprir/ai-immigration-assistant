"use client";

import { useRef, useState } from "react";
import { UploadCloud, FileText, AlertTriangle, AlertOctagon, Info, Loader2, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/shell";

const KINDS = [
  { v: "passport", label: "Passport" },
  { v: "bank_statement", label: "Bank statement" },
  { v: "employment_contract", label: "Employment contract" },
  { v: "university_letter", label: "University letter" },
  { v: "insurance", label: "Health insurance" },
  { v: "other", label: "Other" },
] as const;

interface Analysis {
  kind: string;
  completeness: number;
  issues: { severity: "info" | "warning" | "critical"; message: string }[];
  summary: string;
}

interface AnalyzedDoc {
  fileName: string;
  kindLabel: string;
  analysis: Analysis;
}

const SEVERITY = {
  critical: { icon: AlertOctagon, cls: "text-rose-400 border-rose-400/20 bg-rose-500/10" },
  warning: { icon: AlertTriangle, cls: "text-amber-400 border-amber-400/20 bg-amber-500/10" },
  info: { icon: Info, cls: "text-brand-300 border-brand-400/20 bg-brand-500/10" },
};

export default function DocumentsPage() {
  const [kind, setKind] = useState<(typeof KINDS)[number]["v"]>("passport");
  const [docs, setDocs] = useState<AnalyzedDoc[]>([]);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function analyze(file: File) {
    setBusy(true);
    try {
      const res = await fetch("/api/documents/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: file.name, kind }),
      });
      const analysis: Analysis = await res.json();
      setDocs(d => [{ fileName: file.name, kindLabel: KINDS.find(k => k.v === kind)!.label, analysis }, ...d]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        badge="Document Analyzer"
        title="Validate documents before CRMD does"
        subtitle="AI extracts key data, checks completeness against Cyprus requirements, and flags issues — expired validity, missing apostilles, short statement periods."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Upload zone */}
        <div className="lg:col-span-2">
          <div className="glass p-6">
            <label className="text-sm font-medium text-slate-300">Document type</label>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {KINDS.map(k => (
                <button
                  key={k.v}
                  onClick={() => setKind(k.v)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                    kind === k.v ? "border-brand-400/60 bg-brand-500/15 text-white" : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>

            <div
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={e => {
                e.preventDefault(); setDragging(false);
                const f = e.dataTransfer.files?.[0];
                if (f) analyze(f);
              }}
              onClick={() => fileRef.current?.click()}
              className={`mt-5 grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed p-10 text-center transition ${
                dragging ? "border-brand-400 bg-brand-500/10" : "border-white/15 hover:border-brand-400/50 hover:bg-white/[0.03]"
              }`}
            >
              <input
                ref={fileRef} type="file" className="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={e => { const f = e.target.files?.[0]; if (f) analyze(f); e.target.value = ""; }}
              />
              {busy ? (
                <Loader2 className="h-8 w-8 animate-spin text-brand-300" />
              ) : (
                <>
                  <UploadCloud className="h-8 w-8 text-brand-300" />
                  <p className="mt-3 text-sm font-medium text-white">Drop a file or click to upload</p>
                  <p className="mt-1 text-xs text-slate-500">PDF, JPG, PNG · analyzed locally in demo mode</p>
                </>
              )}
            </div>

            <p className="mt-4 flex items-start gap-2 text-xs text-slate-500">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-mint-400" />
              In production, files are encrypted (AES-256) in EU-region storage, processed under GDPR, and deletable on request.
            </p>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-4 lg:col-span-3">
          {docs.length === 0 && !busy && (
            <div className="glass grid place-items-center p-12 text-center">
              <FileText className="h-8 w-8 text-slate-600" />
              <p className="mt-3 text-sm text-slate-400">Analysis results appear here.</p>
              <p className="mt-1 text-xs text-slate-500">Pick a document type and upload any file to see the validation engine.</p>
            </div>
          )}

          {docs.map((d, i) => (
            <div key={i} className="glass p-6 animate-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-brand-300" />
                  <div>
                    <p className="text-sm font-semibold text-white">{d.fileName}</p>
                    <p className="text-xs text-slate-500">{d.kindLabel}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-xl font-bold ${d.analysis.completeness >= 85 ? "text-mint-400" : "text-amber-400"}`}>
                    {d.analysis.completeness}%
                  </div>
                  <div className="text-xs text-slate-500">complete</div>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-300">{d.analysis.summary}</p>
              <div className="mt-4 space-y-2">
                {d.analysis.issues.map((iss, j) => {
                  const S = SEVERITY[iss.severity];
                  return (
                    <div key={j} className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${S.cls}`}>
                      <S.icon className="mt-0.5 h-4 w-4 shrink-0" />
                      <span className="text-slate-300">{iss.message}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
