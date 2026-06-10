import Link from "next/link";
import { Check } from "lucide-react";
import { MarketingNav, Footer } from "@/components/nav";

const PLANS = [
  {
    name: "Free",
    price: "€0",
    period: "forever",
    tagline: "Explore your options",
    features: ["5 AI questions / day", "Eligibility checker", "Knowledge base access", "1 saved checklist", "Community support"],
    cta: "Start free",
    featured: false,
  },
  {
    name: "Pro",
    price: "€19",
    period: "/ month",
    tagline: "For one active application",
    features: ["Unlimited AI chat", "Document analyzer (20 docs/mo)", "Personalized checklists", "Deadline reminders (email + push)", "Application timeline tracking", "Priority support"],
    cta: "Go Pro",
    featured: true,
  },
  {
    name: "Premium",
    price: "€49",
    period: "/ month",
    tagline: "Full co-pilot + human review",
    features: ["Everything in Pro", "Unlimited document analysis", "1 lawyer document review / month", "AI-generated cover letters", "Family member profiles", "Multi-country comparison"],
    cta: "Go Premium",
    featured: false,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    tagline: "Employers, universities, agencies",
    features: ["Bulk employee/student cases", "HR dashboard & API access", "Compliance monitoring & alerts", "Dedicated account manager", "SSO + audit logs", "SLA support"],
    cta: "Talk to sales",
    featured: false,
  },
];

export default function PricingPage() {
  return (
    <>
      <MarketingNav />
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white">Simple pricing, serious savings</h1>
          <p className="mx-auto mt-4 max-w-xl text-slate-400">
            A single lawyer consultation in Cyprus costs €100–200. VisaPilot guides your whole application for less than one of them.
          </p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {PLANS.map(p => (
            <div
              key={p.name}
              className={`glass relative flex flex-col p-7 ${p.featured ? "ring-2 ring-brand-400/50 shadow-glow" : "glass-hover"}`}
            >
              {p.featured && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-500 to-mint-500 px-3 py-1 text-xs font-semibold text-white">
                  Most popular
                </span>
              )}
              <h3 className="font-semibold text-white">{p.name}</h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white">{p.price}</span>
                <span className="text-sm text-slate-500">{p.period}</span>
              </div>
              <p className="mt-1 text-sm text-slate-400">{p.tagline}</p>
              <ul className="mt-6 flex-1 space-y-3">
                {p.features.map(f => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-mint-400" /> {f}
                  </li>
                ))}
              </ul>
              <Link href="/dashboard" className={`mt-8 ${p.featured ? "btn-primary" : "btn-ghost"} w-full`}>
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
        <p className="mt-10 text-center text-xs text-slate-500">
          Additional revenue streams: 15% lawyer-booking commission · €29 one-off expert document review · agency & university SaaS seats.
        </p>
      </section>
      <Footer />
    </>
  );
}
