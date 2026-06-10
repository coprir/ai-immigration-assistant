// VisaPilot AI engine.
//
// Architecture (production):
//   question → retrieve top-k KnowledgeChunks (pgvector cosine) → build prompt
//   → Claude (claude-opus-4-8, adaptive thinking) → confidence scoring →
//   answer + citations persisted to Message.
//
// This module implements that pipeline with two retrieval/generation backends:
//   1. Claude API via @anthropic-ai/sdk when ANTHROPIC_API_KEY is set
//   2. Demo Mode: deterministic keyword retrieval + template composition over
//      the bundled Cyprus knowledge base, so the product works with zero keys.

import Anthropic from "@anthropic-ai/sdk";
import {
  CYPRUS_VISA_TYPES,
  KNOWLEDGE_BASE,
  EU_NOTE,
  type EligibilityAnswers,
  type VisaTypeDef,
} from "@/lib/cyprus-data";
import { SYSTEM_PROMPT, buildChatUserTurn } from "./prompts";

export interface RetrievedChunk {
  title: string;
  content: string;
  source: string;
  score: number;
}

export interface ChatResult {
  answer: string;
  citations: { title: string; source: string }[];
  confidence: number; // 0..1 — drives the "verify with a lawyer" UI hint
  engine: "claude" | "demo";
}

// ── Retrieval ─────────────────────────────────────────────────────
// Demo retrieval: token-overlap scoring. Production swaps this for
// pgvector cosine similarity over embedded KnowledgeChunk rows.

function tokenize(s: string) {
  return s.toLowerCase().match(/[a-zα-ω€][a-zα-ω0-9€]+/gi) ?? [];
}

export function retrieve(question: string, k = 3): RetrievedChunk[] {
  const qTokens = new Set(tokenize(question));
  const corpus: RetrievedChunk[] = [];

  for (const a of KNOWLEDGE_BASE) {
    for (const s of a.sections) {
      corpus.push({ title: `${a.title} — ${s.heading}`, content: s.body, source: a.slug, score: 0 });
    }
  }
  for (const v of CYPRUS_VISA_TYPES) {
    corpus.push({
      title: v.name,
      content: `${v.summary} Fees: €${v.feesEur}. Processing: ~${v.processingDays} days. Restrictions: ${v.restrictions.join("; ")}`,
      source: v.slug,
      score: 0,
    });
  }
  corpus.push({ title: "EU citizens in Cyprus", content: EU_NOTE, source: "yellow-slip-guide", score: 0 });

  for (const c of corpus) {
    const tokens = tokenize(c.title + " " + c.content);
    let hits = 0;
    for (const t of tokens) if (qTokens.has(t)) hits++;
    c.score = hits / Math.sqrt(tokens.length || 1);
  }
  return corpus.sort((a, b) => b.score - a.score).slice(0, k).filter(c => c.score > 0);
}

// ── Chat ──────────────────────────────────────────────────────────

export async function chat(opts: {
  question: string;
  history: { role: "user" | "assistant"; content: string }[];
  profile?: Record<string, unknown> | null;
}): Promise<ChatResult> {
  const retrieved = retrieve(opts.question, 3);
  const citations = retrieved.map(c => ({ title: c.title, source: c.source }));
  // Confidence heuristic: strong retrieval → high confidence. Production adds
  // a model self-assessment pass and log-prob signals.
  const confidence = Math.min(0.95, 0.45 + (retrieved[0]?.score ?? 0) * 1.4);

  if (process.env.ANTHROPIC_API_KEY) {
    const client = new Anthropic();
    const userTurn = buildChatUserTurn({ question: opts.question, retrieved, profile: opts.profile });
    const response = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 2048,
      thinking: { type: "adaptive" },
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: [
        ...opts.history.slice(-10),
        { role: "user", content: userTurn },
      ],
    });
    const answer = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map(b => b.text)
      .join("\n");
    return { answer, citations, confidence, engine: "claude" };
  }

  return { answer: demoAnswer(opts.question, retrieved), citations, confidence, engine: "demo" };
}

// ── Demo answer composer ──────────────────────────────────────────

function demoAnswer(question: string, retrieved: RetrievedChunk[]): string {
  const q = question.toLowerCase();

  const matchVisa = (slug: string) => CYPRUS_VISA_TYPES.find(v => v.slug === slug)!;
  let lead: string | null = null;
  let visa: VisaTypeDef | null = null;

  if (/(nomad|remote)/.test(q)) visa = matchVisa("cy-digital-nomad");
  else if (/(work permit|job|employ|bcs|hire)/.test(q)) visa = matchVisa("cy-work-permit-bcs");
  else if (/(student|study|universit)/.test(q)) visa = matchVisa("cy-student");
  else if (/(pink slip|retire|visitor)/.test(q)) visa = matchVisa("cy-pink-slip");
  else if (/(invest|permanent resid|property|300)/.test(q)) visa = matchVisa("cy-pr-fast-track");
  else if (/(family|spouse|wife|husband|child)/.test(q)) visa = matchVisa("cy-family-reunification");

  if (/(eu citizen|european passport|yellow slip)/.test(q)) lead = EU_NOTE;

  const parts: string[] = [];
  if (lead) parts.push(lead);

  if (visa) {
    parts.push(
      `**${visa.name}** is likely the right route here.\n\n${visa.summary}`,
      `**Key facts**\n- Government fee: €${visa.feesEur}\n- Typical processing: ~${visa.processingDays} days\n- Initial validity: ${Math.min(visa.validityMonths, 120)} months${visa.renewable ? " (renewable)" : ""}\n- Path to permanent residence: ${visa.pathToPR ? "yes" : "no"}`,
      `**Core documents**\n${visa.documents.filter(d => d.required).slice(0, 6).map(d => `- ${d.title}`).join("\n")}`,
      `**Watch out for**\n${visa.restrictions.map(r => `- ${r}`).join("\n")}`,
    );
  } else if (retrieved.length) {
    parts.push(retrieved.map(c => `**${c.title}**\n${c.content}`).join("\n\n"));
  } else {
    parts.push(
      "I don't have specific Cyprus guidance on that yet. Try asking about the Digital Nomad Visa, BCS work permits, student permits, the Pink Slip, investment PR, family reunification, or EU registration — or rephrase your question.",
    );
  }

  parts.push(
    "Next steps: run the **Eligibility Checker** for a scored comparison of your options, or generate a personalized checklist from your dashboard.",
    "ℹ️ General guidance, not legal advice. For a binding opinion, book a verified lawyer from the marketplace.",
  );
  return parts.join("\n\n");
}

// ── Eligibility scoring (rule engine, shared by API + AI explainer) ─

export interface EligibilityResult {
  slug: string;
  name: string;
  category: string;
  probability: number; // 0..100
  metRequirements: { label: string; met: boolean | null }[];
  feesEur: number;
  processingDays: number;
  summary: string;
  pathToPR: boolean;
}

export function checkEligibility(a: EligibilityAnswers): {
  euNote: string | null;
  results: EligibilityResult[];
} {
  if (a.nationality === "eu") {
    return { euNote: EU_NOTE, results: [] };
  }
  const results = CYPRUS_VISA_TYPES.map(v => {
    let earned = 0;
    let possible = 0;
    const met = v.requirements.map(r => {
      const ok = r.test(a);
      if (ok !== null) {
        possible += r.weight;
        if (ok) earned += r.weight;
      } else {
        // unknown requirements get benefit of the doubt at 70%
        possible += r.weight;
        earned += r.weight * 0.7;
      }
      return { label: r.label, met: ok };
    });
    const base = possible > 0 ? (earned / possible) * 100 : 0;
    // purpose alignment bonus
    const aligned = v.category === a.purpose ? 8 : 0;
    const probability = Math.round(Math.max(2, Math.min(96, base * 0.92 + aligned)));
    return {
      slug: v.slug,
      name: v.name,
      category: v.category,
      probability,
      metRequirements: met,
      feesEur: v.feesEur,
      processingDays: v.processingDays,
      summary: v.summary,
      pathToPR: v.pathToPR,
    };
  }).sort((x, y) => y.probability - x.probability);

  return { euNote: null, results };
}

// ── Document analysis (demo backend) ──────────────────────────────
// Production: OCR (Textract/Document AI) → Claude vision/extraction with
// DOCUMENT_ANALYSIS_PROMPT → persisted to Document.extractedJson.

export interface DocAnalysis {
  kind: string;
  completeness: number;
  issues: { severity: "info" | "warning" | "critical"; message: string }[];
  summary: string;
}

export function analyzeDocumentDemo(fileName: string, declaredKind: string): DocAnalysis {
  const presets: Record<string, DocAnalysis> = {
    passport: {
      kind: "passport",
      completeness: 92,
      issues: [
        { severity: "warning", message: "Verify the passport has ≥ 2 years validity remaining — Cyprus permits cannot exceed passport validity." },
        { severity: "info", message: "Ensure at least 2 blank visa pages." },
      ],
      summary: "Machine-readable passport detected. Bio page legible; remember to copy every stamped page for the CRMD dossier.",
    },
    bank_statement: {
      kind: "bank_statement",
      completeness: 78,
      issues: [
        { severity: "critical", message: "CRMD requires 3–6 months of statements — a single month is insufficient." },
        { severity: "warning", message: "Statements must be stamped by the bank or accompanied by an original bank letter." },
      ],
      summary: "Bank statement detected. Balance trend looks consistent; add the remaining months and request a bank stamp before submission.",
    },
    employment_contract: {
      kind: "employment_contract",
      completeness: 85,
      issues: [
        { severity: "warning", message: "For BCS permits the contract must state gross salary ≥ €2,500/month and a duration of ≥ 2 years." },
        { severity: "info", message: "Contract should be stamped at the Tax Department (stamp duty) before filing." },
      ],
      summary: "Employment contract detected with signature blocks present. Verify the salary clause meets the BCS threshold.",
    },
    university_letter: {
      kind: "university_letter",
      completeness: 88,
      issues: [
        { severity: "warning", message: "Acceptance letters must come from an institution licensed by the Ministry of Education." },
        { severity: "info", message: "Attach proof of first tuition installment payment." },
      ],
      summary: "University acceptance letter detected, addressed correctly and dated within validity.",
    },
    insurance: {
      kind: "insurance",
      completeness: 90,
      issues: [
        { severity: "warning", message: "Policy must show in-patient coverage ≥ €30,000 and repatriation coverage valid in Cyprus." },
      ],
      summary: "Health insurance certificate detected. Coverage table present; confirm the policy term covers the full permit period.",
    },
  };
  return (
    presets[declaredKind] ?? {
      kind: "other",
      completeness: 60,
      issues: [
        { severity: "info", message: `“${fileName}” uploaded. Classify it (passport, bank statement, contract…) for a deeper check.` },
        { severity: "warning", message: "Foreign public documents generally need an apostille and certified Greek or English translation." },
      ],
      summary: "Document stored securely. Select a document type to run the full validation rule set.",
    }
  );
}
