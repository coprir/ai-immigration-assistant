import Link from "next/link";
import {
  MessageSquareText, ShieldCheck, FileSearch, ListChecks, BellRing, Scale,
  ArrowRight, Globe2, Lock, Languages, CheckCircle2,
} from "lucide-react";
import { MarketingNav, Footer } from "@/components/nav";

const FEATURES = [
  { icon: MessageSquareText, title: "AI Immigration Chat", body: "Ask anything — permits, renewals, taxes, deadlines. Answers grounded in Cyprus law sources, personalized to your profile, in your language." },
  { icon: ShieldCheck, title: "Eligibility Checker", body: "Answer 7 questions and get every visa route scored with approval probability, fees, timelines and the exact requirements you meet or miss." },
  { icon: FileSearch, title: "Document Analyzer", body: "Upload passports, bank statements and contracts. AI extracts the data, validates completeness and flags issues before CRMD does." },
  { icon: ListChecks, title: "Smart Checklists", body: "A personalized, ordered application plan — apostilles, translations, appointments — generated for your visa type and family situation." },
  { icon: BellRing, title: "Deadline Guardian", body: "Permit expiry countdowns and reminders at 90/60/30 days, missing-document alerts, and policy-change notifications." },
  { icon: Scale, title: "Verified Lawyers", body: "When AI isn't enough, book vetted Cyprus immigration lawyers — compare specialties, languages, rates and reviews." },
];

const STEPS = [
  { n: "01", title: "Tell us your situation", body: "Nationality, purpose, income, family — 2 minutes, fully private." },
  { n: "02", title: "Get your route & plan", body: "Scored visa options and a personalized checklist with realistic timelines." },
  { n: "03", title: "Execute with a co-pilot", body: "Upload documents, track progress, get reminders — and a lawyer if you need one." },
];

const AUDIENCES = [
  "International students", "Tech employees", "Digital nomads", "Skilled migrants",
  "Employers & HR teams", "Relocation agencies", "Universities", "Families",
];

export default function LandingPage() {
  return (
    <>
      <MarketingNav />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 pb-20 pt-24 text-center">
          <span className="chip mx-auto animate-fade-up">
            <Globe2 className="h-3.5 w-3.5 text-mint-400" /> Cyprus today · EU, UK, UAE, Canada & US next
          </span>
          <h1 className="mx-auto mt-6 max-w-4xl animate-fade-up text-4xl font-bold tracking-tight text-white sm:text-6xl">
            Immigration bureaucracy,{" "}
            <span className="gradient-text">decoded by AI.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl animate-fade-up text-lg text-slate-400">
            VisaPilot is your personal immigration co-pilot — a migration lawyer, relocation advisor and
            compliance assistant in one calm interface. Visas, permits, renewals and documents, finally simple.
          </p>
          <div className="mt-10 flex animate-fade-up items-center justify-center gap-4">
            <Link href="/eligibility" className="btn-primary px-7 py-3 text-base">
              Check my eligibility <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/chat" className="btn-ghost px-7 py-3 text-base">Ask the AI</Link>
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> GDPR-compliant & encrypted</span>
            <span className="flex items-center gap-1.5"><Languages className="h-3.5 w-3.5" /> Multilingual answers</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5" /> Grounded in official sources</span>
          </div>
        </div>

        {/* Product teaser card */}
        <div className="mx-auto max-w-4xl px-6 pb-24">
          <div className="glass glass-hover p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
              <span className="ml-3">visapilot · AI Assistant</span>
            </div>
            <div className="mt-5 space-y-4 text-left text-sm">
              <div className="ml-auto max-w-md rounded-2xl rounded-br-md bg-brand-600/30 px-4 py-3 text-slate-100 ring-1 ring-brand-400/20">
                I'm a software engineer from Kenya with a remote US employer earning $4,800/month. Can I move to Cyprus?
              </div>
              <div className="max-w-xl rounded-2xl rounded-bl-md bg-white/[0.05] px-4 py-3 text-slate-300 ring-1 ring-white/10">
                <p>Yes — you're a strong fit for the <strong className="text-white">Digital Nomad Visa</strong>. Your income (~€4,400 net) clears the €3,500/month threshold.</p>
                <p className="mt-2">Key facts: €70 fee · ~45-day processing · 1 year, renewable for 2 more · 500-permit annual quota, so apply early.</p>
                <p className="mt-2 text-xs text-slate-500">Sources: CRMD Digital Nomad scheme · ℹ️ General guidance, not legal advice</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Everything between “I want to move” <span className="gradient-text">and “I'm legal”</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-400">
            Eight workflows that normally need a lawyer, a forum thread and three government visits.
          </p>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="glass glass-hover p-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-500/30 to-mint-500/20 ring-1 ring-brand-400/20">
                <Icon className="h-5 w-5 text-brand-300" />
              </span>
              <h3 className="mt-4 font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="glass p-8 sm:p-12">
          <h2 className="text-center text-3xl font-bold text-white">Three steps to clarity</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {STEPS.map(s => (
              <div key={s.n} className="relative">
                <span className="gradient-text text-5xl font-bold opacity-60">{s.n}</span>
                <h3 className="mt-3 font-semibold text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Audiences */}
      <section className="mx-auto max-w-7xl px-6 py-12 text-center">
        <p className="text-sm uppercase tracking-widest text-slate-500">Built for</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {AUDIENCES.map(a => <span key={a} className="chip">{a}</span>)}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <div className="glass relative overflow-hidden p-10 sm:p-16">
          <div className="absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-brand-500/20 blur-3xl" />
          <h2 className="relative text-3xl font-bold text-white sm:text-4xl">
            Your move to Cyprus starts with one question.
          </h2>
          <p className="relative mt-4 text-slate-400">Free to start. No credit card. Answers in seconds.</p>
          <Link href="/chat" className="btn-primary relative mt-8 px-8 py-3 text-base">
            Ask the AI co-pilot <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </>
  );
}
