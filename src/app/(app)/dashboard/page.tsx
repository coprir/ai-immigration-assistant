import Link from "next/link";
import {
  CalendarClock, FileCheck2, AlertTriangle, ArrowRight, MessageSquareText,
  ShieldCheck, FileSearch, CheckCircle2, Circle, BellRing,
} from "lucide-react";
import { PageHeader } from "@/components/shell";

// Demo data — production reads VisaApplication / Reminder / Document for the
// authenticated user (Clerk session → Prisma).
const APPLICATION = {
  visa: "Digital Nomad Visa",
  status: "Preparing documents",
  progress: 62,
  submittedTarget: "Jul 15, 2026",
  permitExpiry: null,
};

const TIMELINE = [
  { label: "Profile completed", date: "May 28", done: true },
  { label: "Eligibility confirmed — 87% match", date: "May 29", done: true },
  { label: "Checklist generated (14 items)", date: "May 29", done: true },
  { label: "Documents uploaded (9 of 14)", date: "In progress", done: false },
  { label: "CRMD appointment", date: "Book by Jul 1", done: false },
  { label: "Submission & biometrics", date: "Target Jul 15", done: false },
];

const REMINDERS = [
  { icon: AlertTriangle, tone: "text-amber-400", title: "Criminal record certificate expires in 24 days", body: "Apostilled certificates are only valid 6 months — submit before Jul 4." },
  { icon: CalendarClock, tone: "text-brand-300", title: "Book your CRMD appointment", body: "Nicosia slots fill ~3 weeks ahead. Recommended booking window opens now." },
  { icon: BellRing, tone: "text-mint-400", title: "Policy update: nomad quota at 61%", body: "305 of 500 permits issued this year. Your timeline still looks safe." },
];

const STATS = [
  { label: "Checklist complete", value: "9/14", sub: "5 documents remaining" },
  { label: "Approval probability", value: "87%", sub: "Digital Nomad Visa" },
  { label: "Days to target submission", value: "35", sub: "Jul 15, 2026" },
  { label: "Documents validated", value: "7", sub: "2 with warnings" },
];

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        badge="Welcome back"
        title="Your immigration dashboard"
        subtitle="Everything about your Cyprus Digital Nomad application, in one calm place."
      />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map(s => (
          <div key={s.label} className="glass p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{s.label}</p>
            <p className="mt-2 text-3xl font-bold text-white">{s.value}</p>
            <p className="mt-1 text-xs text-slate-400">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Application progress */}
        <div className="glass p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-white">{APPLICATION.visa}</h2>
              <p className="text-sm text-slate-400">{APPLICATION.status}</p>
            </div>
            <span className="chip">{APPLICATION.progress}% ready</span>
          </div>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 to-mint-400 transition-all"
              style={{ width: `${APPLICATION.progress}%` }}
            />
          </div>
          <ul className="mt-6 space-y-4">
            {TIMELINE.map(t => (
              <li key={t.label} className="flex items-center gap-3">
                {t.done
                  ? <CheckCircle2 className="h-5 w-5 shrink-0 text-mint-400" />
                  : <Circle className="h-5 w-5 shrink-0 text-slate-600" />}
                <span className={`flex-1 text-sm ${t.done ? "text-slate-300" : "text-slate-400"}`}>{t.label}</span>
                <span className="text-xs text-slate-500">{t.date}</span>
              </li>
            ))}
          </ul>
          <Link href="/checklist" className="btn-ghost mt-6 w-full">
            Open checklist <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Reminders */}
        <div className="glass p-6">
          <h2 className="font-semibold text-white">Deadline Guardian</h2>
          <ul className="mt-4 space-y-4">
            {REMINDERS.map(({ icon: Icon, tone, title, body }) => (
              <li key={title} className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
                <div className="flex items-start gap-3">
                  <Icon className={`mt-0.5 h-4.5 w-4.5 h-[18px] w-[18px] shrink-0 ${tone}`} />
                  <div>
                    <p className="text-sm font-medium text-slate-200">{title}</p>
                    <p className="mt-1 text-xs text-slate-400">{body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Quick actions */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { href: "/chat", icon: MessageSquareText, title: "Ask the AI", body: "“Can I travel while my renewal is pending?”" },
          { href: "/documents", icon: FileSearch, title: "Analyze a document", body: "Validate bank statements before CRMD does." },
          { href: "/eligibility", icon: ShieldCheck, title: "Re-check eligibility", body: "Income or family changed? Re-score your routes." },
        ].map(({ href, icon: Icon, title, body }) => (
          <Link key={href} href={href} className="glass glass-hover group p-5">
            <Icon className="h-5 w-5 text-brand-300" />
            <h3 className="mt-3 flex items-center gap-2 font-semibold text-white">
              {title} <ArrowRight className="h-4 w-4 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
            </h3>
            <p className="mt-1 text-sm text-slate-400">{body}</p>
          </Link>
        ))}
      </div>

      <p className="mt-8 flex items-center gap-2 text-xs text-slate-500">
        <FileCheck2 className="h-4 w-4" /> Demo workspace shown. Connect auth (Clerk) + database (Prisma) to persist real applications.
      </p>
    </>
  );
}
