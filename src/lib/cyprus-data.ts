// Cyprus immigration knowledge base — the seed corpus for the RAG pipeline
// and the rule source for the eligibility checker & checklist generator.
// In production this lives in PostgreSQL (VisaType / KnowledgeChunk) and is
// kept fresh by the policy-update pipeline; this module is the bundled
// fallback that also powers Demo Mode.

export interface VisaRequirement {
  key: string;
  label: string;
  // rule evaluated against the eligibility answers
  test: (a: EligibilityAnswers) => boolean | null; // null = unknown / not applicable
  weight: number; // contribution to approval-probability score
}

export interface VisaTypeDef {
  slug: string;
  name: string;
  category: "work" | "study" | "nomad" | "family" | "invest" | "visit";
  summary: string;
  feesEur: number;
  processingDays: number;
  validityMonths: number;
  renewable: boolean;
  pathToPR: boolean;
  audience: string[];
  documents: { title: string; category: string; required: boolean; note?: string }[];
  requirements: VisaRequirement[];
  restrictions: string[];
}

export interface EligibilityAnswers {
  nationality: "eu" | "non-eu";
  purpose: "work" | "study" | "nomad" | "family" | "invest" | "visit";
  monthlyIncomeEur: number;
  savingsEur: number;
  hasJobOffer: boolean;
  hasDegree: boolean;
  remoteEmployer: boolean; // employed by / clients of companies outside Cyprus
  familySize: number;
}

const docs = {
  passport: { title: "Valid passport (≥ 2 years validity, 2 blank pages)", category: "identity", required: true },
  photos: { title: "4 passport-size photographs", category: "identity", required: true },
  cleanRecord: { title: "Criminal record certificate (apostilled, < 6 months old)", category: "legal", required: true },
  healthInsurance: { title: "Health insurance covering Cyprus (≥ €30,000 in-patient)", category: "health", required: true },
  bankStatement: { title: "Bank statements (last 3–6 months)", category: "financial", required: true },
  rentalOrDeed: { title: "Rental agreement or title deed for Cyprus address", category: "housing", required: true },
  medicalTests: { title: "Medical examination results (HIV, hepatitis B/C, syphilis, chest X-ray)", category: "health", required: true },
};

export const CYPRUS_VISA_TYPES: VisaTypeDef[] = [
  {
    slug: "cy-digital-nomad",
    name: "Digital Nomad Visa",
    category: "nomad",
    summary:
      "Temporary residence permit for non-EU nationals who work remotely for employers or clients based outside Cyprus. 12 months, renewable for 24 more. Family members may join (no local work rights).",
    feesEur: 70,
    processingDays: 45,
    validityMonths: 12,
    renewable: true,
    pathToPR: false,
    audience: ["Remote workers", "Freelancers with foreign clients"],
    documents: [
      docs.passport, docs.photos, docs.cleanRecord, docs.healthInsurance,
      { title: "Proof of remote employment or freelance contracts (clients outside Cyprus)", category: "employment", required: true },
      { title: "Proof of net income ≥ €3,500/month (after tax)", category: "financial", required: true, note: "+20% for spouse, +15% per child" },
      docs.bankStatement, docs.rentalOrDeed, docs.medicalTests,
    ],
    requirements: [
      { key: "non-eu", label: "Non-EU/EEA national", test: a => a.nationality === "non-eu", weight: 0 },
      { key: "remote", label: "Works remotely for employers/clients outside Cyprus", test: a => a.remoteEmployer, weight: 35 },
      { key: "income", label: "Net income ≥ €3,500/month", test: a => a.monthlyIncomeEur >= 3500, weight: 45 },
      { key: "insurance", label: "Health insurance obtainable", test: () => true, weight: 10 },
      { key: "record", label: "Clean criminal record", test: () => null, weight: 10 },
    ],
    restrictions: [
      "Cannot work for Cyprus-based companies or serve local clients",
      "Annual quota applies (500 permits) — apply early in the year",
      "183+ days in Cyprus makes you a Cyprus tax resident (60-day rule may also apply)",
    ],
  },
  {
    slug: "cy-work-permit-bcs",
    name: "Work Permit — Companies of Foreign Interests (BCS)",
    category: "work",
    summary:
      "Employment permit for non-EU nationals hired by eligible foreign-interest companies registered with the Business Facilitation Unit. Up to 3 years, renewable, with family reunification and a path toward long-term residence.",
    feesEur: 140,
    processingDays: 30,
    validityMonths: 36,
    renewable: true,
    pathToPR: true,
    audience: ["Tech employees", "Skilled professionals hired by international companies in Cyprus"],
    documents: [
      docs.passport, docs.photos, docs.cleanRecord, docs.healthInsurance,
      { title: "Employment contract (gross salary ≥ €2,500/month, duly stamped)", category: "employment", required: true },
      { title: "University degree or equivalent qualification / 2+ years relevant experience", category: "employment", required: true },
      docs.bankStatement, docs.rentalOrDeed, docs.medicalTests,
      { title: "Employer's BFU registration certificate", category: "employment", required: true, note: "Provided by employer" },
    ],
    requirements: [
      { key: "non-eu", label: "Non-EU/EEA national", test: a => a.nationality === "non-eu", weight: 0 },
      { key: "offer", label: "Job offer from an eligible foreign-interest company", test: a => a.hasJobOffer, weight: 50 },
      { key: "salary", label: "Gross salary ≥ €2,500/month", test: a => a.monthlyIncomeEur >= 2500, weight: 30 },
      { key: "degree", label: "Degree or 2+ years relevant experience", test: a => a.hasDegree, weight: 20 },
    ],
    restrictions: [
      "Tied to the sponsoring employer — changing jobs requires a new permit",
      "Spouse of BCS permit holder gets free access to the labour market",
      "Maximum stay under this scheme without long-term residence application: review at year 7",
    ],
  },
  {
    slug: "cy-student",
    name: "Student Residence Permit",
    category: "study",
    summary:
      "Residence permit for non-EU nationals admitted to a licensed Cyprus university or college. Valid for the study period (renewed annually). Limited work rights: up to 20 hrs/week in approved sectors after 6 months.",
    feesEur: 105,
    processingDays: 40,
    validityMonths: 12,
    renewable: true,
    pathToPR: false,
    audience: ["International students"],
    documents: [
      docs.passport, docs.photos, docs.cleanRecord, docs.healthInsurance,
      { title: "Letter of acceptance from a licensed Cyprus institution", category: "employment", required: true },
      { title: "Proof of tuition payment (first installment)", category: "financial", required: true },
      { title: "Proof of funds ≈ €7,000/year for living expenses or sponsor declaration", category: "financial", required: true },
      docs.medicalTests,
      { title: "Academic transcripts / previous diplomas (apostilled + translated)", category: "identity", required: true },
    ],
    requirements: [
      { key: "non-eu", label: "Non-EU/EEA national", test: a => a.nationality === "non-eu", weight: 0 },
      { key: "study", label: "Admission to a licensed institution", test: a => a.purpose === "study", weight: 55 },
      { key: "funds", label: "Sufficient funds (~€7,000/year + tuition)", test: a => a.savingsEur >= 7000, weight: 35 },
      { key: "insurance", label: "Health insurance obtainable", test: () => true, weight: 10 },
    ],
    restrictions: [
      "Work limited to 20 hrs/week in government-approved sectors, only after the first 6 months",
      "Permit lapses if you drop out or fail to maintain enrollment",
      "Study years count at 50% toward long-term residence",
    ],
  },
  {
    slug: "cy-pink-slip",
    name: "Visitor Permit (“Pink Slip”)",
    category: "visit",
    summary:
      "Temporary residence permit allowing non-EU nationals to stay in Cyprus beyond 90 days without working. Popular with retirees, spouses of Cypriots/expats and people of independent means. Renewable annually.",
    feesEur: 105,
    processingDays: 60,
    validityMonths: 12,
    renewable: true,
    pathToPR: false,
    audience: ["Retirees", "People of independent means", "Family of residents"],
    documents: [
      docs.passport, docs.photos, docs.healthInsurance,
      { title: "Proof of stable foreign income (~€2,000/month) or savings ≥ €24,000/year", category: "financial", required: true },
      docs.bankStatement,
      { title: "Cyprus bank account with deposited funds", category: "financial", required: true },
      docs.rentalOrDeed, docs.medicalTests,
    ],
    requirements: [
      { key: "non-eu", label: "Non-EU/EEA national", test: a => a.nationality === "non-eu", weight: 0 },
      { key: "funds", label: "Stable foreign income or sufficient savings", test: a => a.monthlyIncomeEur >= 2000 || a.savingsEur >= 24000, weight: 60 },
      { key: "no-work", label: "No employment in Cyprus intended", test: a => a.purpose !== "work", weight: 25 },
      { key: "insurance", label: "Health insurance obtainable", test: () => true, weight: 15 },
    ],
    restrictions: [
      "Strictly no employment or business activity in Cyprus",
      "Must not leave Cyprus for more than 3 consecutive months or the permit is cancelled",
      "Renewal requires showing continued funds each year",
    ],
  },
  {
    slug: "cy-pr-fast-track",
    name: "Permanent Residency — Fast Track (Reg. 6(2))",
    category: "invest",
    summary:
      "Permanent residence granted in ~2 months for investing ≥ €300,000 in new residential property (or eligible alternatives) plus secured annual income ≥ €50,000 from abroad. Covers spouse and dependent children.",
    feesEur: 500,
    processingDays: 60,
    validityMonths: 1200,
    renewable: false,
    pathToPR: true,
    audience: ["Investors", "High-net-worth families"],
    documents: [
      docs.passport, docs.photos, docs.cleanRecord, docs.healthInsurance,
      { title: "Property sale agreement ≥ €300,000 + VAT (new build) & proof of €200k+ paid", category: "financial", required: true },
      { title: "Proof of secured annual income ≥ €50,000 from abroad (+€15k spouse, +€10k/child)", category: "financial", required: true },
      { title: "Funds transferred from abroad evidence (SWIFT)", category: "financial", required: true },
      docs.medicalTests,
    ],
    requirements: [
      { key: "non-eu", label: "Non-EU/EEA national", test: a => a.nationality === "non-eu", weight: 0 },
      { key: "invest", label: "€300,000+ investment capacity", test: a => a.savingsEur >= 300000, weight: 60 },
      { key: "income", label: "Annual foreign income ≥ €50,000", test: a => a.monthlyIncomeEur * 12 >= 50000, weight: 40 },
    ],
    restrictions: [
      "Must visit Cyprus at least once every 2 years to keep the PR",
      "Employment in Cyprus not allowed (company ownership/dividends are fine)",
      "Selling the qualifying property without replacement cancels the PR",
    ],
  },
  {
    slug: "cy-family-reunification",
    name: "Family Reunification Permit",
    category: "family",
    summary:
      "Residence permit for spouses and minor children of non-EU nationals legally residing in Cyprus for 2+ years with renewable prospects. Sponsor must show stable income and suitable accommodation.",
    feesEur: 105,
    processingDays: 270,
    validityMonths: 12,
    renewable: true,
    pathToPR: true,
    audience: ["Spouses and children of legal residents"],
    documents: [
      docs.passport, docs.photos, docs.cleanRecord, docs.healthInsurance,
      { title: "Marriage certificate / birth certificates (apostilled + translated)", category: "identity", required: true },
      { title: "Sponsor's residence permit and proof of 2+ years legal residence", category: "legal", required: true },
      { title: "Sponsor's income proof (≥ ~€1,700/month + 20% per family member)", category: "financial", required: true },
      docs.rentalOrDeed, docs.medicalTests,
    ],
    requirements: [
      { key: "non-eu", label: "Non-EU/EEA national", test: a => a.nationality === "non-eu", weight: 0 },
      { key: "family", label: "Sponsor legally resident in Cyprus 2+ years", test: a => a.purpose === "family", weight: 60 },
      { key: "funds", label: "Sponsor income sufficient for family size", test: a => a.monthlyIncomeEur >= 1700 + (a.familySize - 1) * 340, weight: 40 },
    ],
    restrictions: [
      "BCS/tech-permit holders' families use the faster Business Facilitation route instead",
      "Processing can take up to 9 months — apply well before any planned move",
      "Spouse gains labour-market access only via separate authorization (unless sponsor is BCS)",
    ],
  },
];

// EU citizens don't need any of the above — they register instead.
export const EU_NOTE =
  "EU/EEA citizens do not need a visa or permit to live and work in Cyprus. Stays beyond 90 days only require a Registration Certificate (“Yellow Slip”, MEU1 form) from the Civil Registry and Migration Department — bring your ID, proof of employment/funds, and proof of address.";

export interface KnowledgeArticle {
  slug: string;
  title: string;
  topic: string;
  minutes: number;
  summary: string;
  sections: { heading: string; body: string }[];
}

export const KNOWLEDGE_BASE: KnowledgeArticle[] = [
  {
    slug: "yellow-slip-guide",
    title: "The Yellow Slip: EU Registration in Cyprus, step by step",
    topic: "EU citizens",
    minutes: 6,
    summary: "How EU citizens register for residence in Cyprus with the MEU1 application.",
    sections: [
      { heading: "Who needs it", body: "Any EU/EEA citizen staying in Cyprus longer than 90 days must apply for a Registration Certificate (Yellow Slip) within 4 months of arrival. It is a one-time registration, not a renewable permit." },
      { heading: "Where to apply", body: "Book an appointment at the Civil Registry and Migration Department (CRMD) in Nicosia or the District Immigration Police Office of your district (Limassol, Larnaca, Paphos, Famagusta)." },
      { heading: "Documents", body: "MEU1 form, valid ID/passport + copy, 2 photos, rental agreement or title deed, and proof of one of: employment (contract + social insurance), self-employment registration, studies, or sufficient funds + health insurance. Married applicants bring apostilled marriage certificates for non-EU spouses (MEU2)." },
      { heading: "Fees & timing", body: "€20 fee. The certificate is normally issued the same day if documents are complete. Employers often require the Yellow Slip before first payroll, so do this in your first weeks." },
    ],
  },
  {
    slug: "digital-nomad-complete",
    title: "Cyprus Digital Nomad Visa: the complete 2026 guide",
    topic: "Remote work",
    minutes: 9,
    summary: "Income thresholds, the 500-permit quota, taxes, and the application flow at CRMD.",
    sections: [
      { heading: "Eligibility", body: "Non-EU nationals who perform work remotely using IT for an employer registered abroad, or as self-employed for clients abroad. Required net income: €3,500/month after tax, increased by 20% for a spouse and 15% per child." },
      { heading: "Quota strategy", body: "The scheme is capped at 500 active permits. Applications are accepted while the quota has room — apply in Q1 if possible, and have your documents apostilled before you fly in." },
      { heading: "Application flow", body: "Enter Cyprus (visa-free or with a short-stay visa) → within 3 months book CRMD appointment in Nicosia → submit dossier + biometrics → receive Temporary Residence Permit (~4–7 weeks). First permit: 1 year; renewal: 2 years." },
      { heading: "Tax notes", body: "Spend 183+ days in Cyprus (or qualify under the 60-day rule) and you become tax resident. Non-dom status exempts dividends and interest from SDC tax for 17 years — a major draw for nomad founders. Personal income tax is 0% up to €19,500." },
    ],
  },
  {
    slug: "bcs-work-permits",
    title: "Working in tech in Cyprus: BCS / foreign-interest company permits",
    topic: "Work permits",
    minutes: 8,
    summary: "How the Business Facilitation Unit route works for employees of international companies.",
    sections: [
      { heading: "The scheme", body: "Companies of foreign interests (majority foreign ownership, physical office in Cyprus) registered with the Business Facilitation Unit can hire non-EU staff on a fast-track basis. Permits are issued within ~1 month for up to 3 years." },
      { heading: "Employee criteria", body: "Gross monthly salary of at least €2,500, a university degree or equivalent title, or 2 years of relevant experience, plus a contract of at least 2 years." },
      { heading: "Family rights", body: "Spouses of BCS permit holders earning ≥ €2,500 get immediate, free access to the Cyprus labour market — one of the most generous spouse rules in the EU." },
      { heading: "Long-term outlook", body: "Years on a BCS permit count toward the EU long-term residence status (5 years of legal residence, language and income criteria apply)." },
    ],
  },
  {
    slug: "renewals-and-overstays",
    title: "Renewals, expiries and overstays: protecting your status",
    topic: "Compliance",
    minutes: 5,
    summary: "When to renew each permit type and what happens if you miss the window.",
    sections: [
      { heading: "Renewal windows", body: "File renewals at least 1 month before expiry (2 months recommended for Pink Slip and student permits). Late filings risk gaps in legal stay that reset long-term-residence clocks." },
      { heading: "Overstay consequences", body: "Overstaying can trigger fines, entry bans and rejection of future applications. Cyprus is not in Schengen (joining is planned), but overstays are recorded nationally and visible to other EU states." },
      { heading: "Travel during renewal", body: "While a renewal is pending you may stay legally, but re-entry after travel can be problematic without the new permit card — carry your submission receipt and check with CRMD before flying." },
      { heading: "Set reminders", body: "VisaPilot tracks your permit expiry and nudges you 90, 60 and 30 days out, with a generated renewal checklist for your specific permit type." },
    ],
  },
  {
    slug: "gesy-healthcare",
    title: "GeSY and private insurance: healthcare for newcomers",
    topic: "Healthcare",
    minutes: 4,
    summary: "Who can register for the national health system and what insurance permits require.",
    sections: [
      { heading: "GeSY basics", body: "Cyprus' national health system (GeSY) covers employees, self-employed and permanent residents who contribute via payroll (2.65% employee / 2.90% employer). Once registered you choose a personal doctor and pay small co-pays." },
      { heading: "Permit requirements", body: "Most first applications (nomad, pink slip, student) require private health insurance with in-patient coverage of at least €30,000 including repatriation, since you're not yet in GeSY." },
      { heading: "Switching to GeSY", body: "Once employed locally (BCS permits) or after gaining access through contributions, you can rely on GeSY and drop the private policy at the next renewal in most cases — verify with CRMD for your category." },
    ],
  },
];

// Lawyer marketplace demo data (production: LawyerProfile table).
export const LAWYERS = [
  { id: "law-1", name: "Elena Georgiou", firm: "Georgiou & Partners LLC", city: "Nicosia", langs: ["EN", "EL", "RU"], specialties: ["Work permits", "BCS registrations"], rate: 120, rating: 4.9, reviews: 142, verified: true },
  { id: "law-2", name: "Andreas Christofi", firm: "Christofi Legal", city: "Limassol", langs: ["EN", "EL"], specialties: ["Investment PR", "Property"], rate: 180, rating: 4.8, reviews: 98, verified: true },
  { id: "law-3", name: "Maria Ioannou", firm: "Ioannou Immigration Law", city: "Larnaca", langs: ["EN", "EL", "FR"], specialties: ["Family reunification", "Asylum"], rate: 95, rating: 4.7, reviews: 76, verified: true },
  { id: "law-4", name: "Dmitri Pavlov", firm: "Pavlov & Associates", city: "Paphos", langs: ["EN", "RU", "UK"], specialties: ["Digital nomad", "Tax residency"], rate: 110, rating: 4.6, reviews: 54, verified: false },
];

export function getVisaType(slug: string) {
  return CYPRUS_VISA_TYPES.find(v => v.slug === slug);
}

export function getArticle(slug: string) {
  return KNOWLEDGE_BASE.find(a => a.slug === slug);
}
