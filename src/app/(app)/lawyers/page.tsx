import { Star, BadgeCheck, MapPin, Languages, CalendarPlus } from "lucide-react";
import { PageHeader } from "@/components/shell";
import { LAWYERS } from "@/lib/cyprus-data";

export default function LawyersPage() {
  return (
    <>
      <PageHeader
        badge="Lawyer Marketplace"
        title="When AI isn't enough, book a human expert"
        subtitle="Vetted Cyprus immigration lawyers. Compare specialties, languages and rates — VisaPilot handles scheduling and secure document sharing."
      />

      <div className="grid gap-5 sm:grid-cols-2">
        {LAWYERS.map(l => (
          <div key={l.id} className="glass glass-hover p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-brand-500/40 to-mint-500/30 text-lg font-bold text-white ring-1 ring-brand-400/30">
                  {l.name.split(" ").map(p => p[0]).join("")}
                </span>
                <div>
                  <h2 className="flex items-center gap-1.5 font-semibold text-white">
                    {l.name}
                    {l.verified && <BadgeCheck className="h-4 w-4 text-mint-400" />}
                  </h2>
                  <p className="text-xs text-slate-400">{l.firm}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-sm font-semibold text-amber-300">
                  <Star className="h-4 w-4 fill-amber-300" /> {l.rating}
                </div>
                <p className="text-xs text-slate-500">{l.reviews} reviews</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {l.specialties.map(s => <span key={s} className="chip">{s}</span>)}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {l.city}</span>
              <span className="flex items-center gap-1.5"><Languages className="h-3.5 w-3.5" /> {l.langs.join(", ")}</span>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/5 pt-4">
              <div>
                <span className="text-xl font-bold text-white">€{l.rate}</span>
                <span className="text-xs text-slate-500"> / consultation</span>
              </div>
              <button className="btn-primary !px-4 !py-2 text-xs">
                <CalendarPlus className="h-4 w-4" /> Book consultation
              </button>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-8 text-xs text-slate-500">
        Lawyers are independent professionals. VisaPilot verifies bar registration and takes a 15% booking fee — never a markup on legal advice itself.
      </p>
    </>
  );
}
