import Link from "next/link";
import { BookOpen, Clock, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/shell";
import { KNOWLEDGE_BASE, CYPRUS_VISA_TYPES } from "@/lib/cyprus-data";

export default function KnowledgePage() {
  return (
    <>
      <PageHeader
        badge="Knowledge Base"
        title="Cyprus immigration, explained properly"
        subtitle="Plain-language guides kept in sync with policy changes — the same corpus that grounds the AI assistant."
      />

      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">Guides</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        {KNOWLEDGE_BASE.map(a => (
          <Link key={a.slug} href={`/knowledge/${a.slug}`} className="glass glass-hover group p-6">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="chip">{a.topic}</span>
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {a.minutes} min</span>
            </div>
            <h3 className="mt-3 font-semibold text-white">{a.title}</h3>
            <p className="mt-2 text-sm text-slate-400">{a.summary}</p>
            <span className="mt-4 flex items-center gap-1 text-xs font-medium text-brand-300">
              Read guide <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>

      <h2 className="mb-4 mt-12 text-sm font-semibold uppercase tracking-wide text-slate-500">Visa types at a glance</h2>
      <div className="glass overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/5 text-xs uppercase tracking-wide text-slate-500">
              <th className="px-5 py-3.5">Route</th>
              <th className="px-5 py-3.5">Fee</th>
              <th className="px-5 py-3.5">Processing</th>
              <th className="px-5 py-3.5">Validity</th>
              <th className="px-5 py-3.5">Path to PR</th>
            </tr>
          </thead>
          <tbody>
            {CYPRUS_VISA_TYPES.map(v => (
              <tr key={v.slug} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                <td className="px-5 py-3.5 font-medium text-white">
                  <span className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-brand-300" /> {v.name}</span>
                </td>
                <td className="px-5 py-3.5 text-slate-300">€{v.feesEur}</td>
                <td className="px-5 py-3.5 text-slate-300">~{v.processingDays} days</td>
                <td className="px-5 py-3.5 text-slate-300">{v.validityMonths >= 1200 ? "Permanent" : `${v.validityMonths} months`}</td>
                <td className="px-5 py-3.5">{v.pathToPR ? <span className="text-mint-400">Yes</span> : <span className="text-slate-500">No</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
