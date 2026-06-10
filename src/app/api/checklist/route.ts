import { NextRequest, NextResponse } from "next/server";
import { getVisaType } from "@/lib/cyprus-data";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("visa") ?? "cy-digital-nomad";
  const familySize = Number(req.nextUrl.searchParams.get("familySize") ?? "1");
  const visa = getVisaType(slug);
  if (!visa) return NextResponse.json({ error: "Unknown visa type" }, { status: 404 });

  const items = visa.documents.map((d, i) => ({
    id: `${slug}-${i}`,
    title: d.title,
    category: d.category,
    required: d.required,
    note: d.note ?? null,
    etaDays: d.category === "legal" ? 21 : d.category === "health" ? 7 : 3,
  }));

  // Personalization rule: family applications need civil documents per member.
  if (familySize > 1) {
    items.push(
      { id: `${slug}-fam-1`, title: "Marriage certificate (apostilled + translated)", category: "identity", required: true, note: "Family application", etaDays: 21 },
      { id: `${slug}-fam-2`, title: "Birth certificates for each child (apostilled + translated)", category: "identity", required: true, note: "Family application", etaDays: 21 },
      { id: `${slug}-fam-3`, title: "Increased income/funds proof for dependents", category: "financial", required: true, note: "Family application", etaDays: 5 },
    );
  }

  const steps = [
    { step: 1, title: "Gather & legalize documents", detail: "Apostille and translate foreign documents before arrival — this is the slowest part." },
    { step: 2, title: "Enter Cyprus & secure housing", detail: "A rental agreement or title deed is required for the application." },
    { step: 3, title: "Open a bank account & insurance", detail: "Local account recommended; insurance must cover ≥ €30,000 in-patient." },
    { step: 4, title: "Book CRMD appointment", detail: "Civil Registry and Migration Department, Nicosia (or district office). Bring the full dossier + fees." },
    { step: 5, title: "Biometrics & submission", detail: `Pay €${visa.feesEur} fee. Keep the receipt — it proves legal stay while pending.` },
    { step: 6, title: "Track & collect permit", detail: `Typical processing ~${visa.processingDays} days. VisaPilot reminds you before each renewal window.` },
  ];

  return NextResponse.json({ visa: { slug: visa.slug, name: visa.name }, items, steps });
}
