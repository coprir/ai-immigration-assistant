# VisaPilot — AI Visa & Immigration Assistant

> Your AI immigration co-pilot. Cyprus first; EU, UK, UAE, Canada and US next.

VisaPilot turns the most stressful bureaucratic process in a person's life into a guided, calm, trackable workflow: conversational AI guidance grounded in immigration law sources, a scored eligibility checker, an AI document analyzer, personalized checklists, deadline tracking, and a verified-lawyer marketplace.

**Status:** functional MVP. Runs out of the box in **Demo Mode** (no API keys) with a rule-based engine over the bundled Cyprus knowledge base; add `ANTHROPIC_API_KEY` to switch the assistant to Claude with RAG grounding.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000 — Demo Mode, zero config
```

Enable the real AI engine:

```bash
copy .env.example .env.local
# set ANTHROPIC_API_KEY=sk-ant-...
npm run dev
```

Enable the database (production):

```bash
# set DATABASE_URL in .env, then
npx prisma db push
```

---

## 1. Architecture

```
┌────────────────────────────────────────────────────────────────────┐
│  Next.js 14 (App Router) — Vercel                                  │
│                                                                    │
│  Marketing: /  /pricing            App: /dashboard /chat           │
│  /knowledge /knowledge/[slug]           /eligibility /documents    │
│                                         /checklist /lawyers       │
│                                                                    │
│  API routes (Node runtime)                                         │
│   POST /api/chat                → RAG retrieval + Claude           │
│   POST /api/eligibility         → rule engine scoring              │
│   POST /api/documents/analyze   → doc validation (OCR+LLM in prod) │
│   GET  /api/checklist           → personalized checklist generator │
└──────────────┬─────────────────────────────────────────────────────┘
               │
   ┌───────────┼───────────────┬──────────────┬─────────────┐
   ▼           ▼               ▼              ▼             ▼
 Claude API  PostgreSQL      Redis         S3/Supabase    Stripe
 (opus-4-8)  + pgvector      (rate limit,  (encrypted     (subs +
 RAG chat    Prisma ORM      queues,       documents)     lawyer
 extraction  18 models       cache)                       payouts)
```

**Monolith-first by design.** One Next.js app owns UI + API; the schema and module boundaries (`lib/ai`, `lib/cyprus-data`) are drawn so the AI engine and document pipeline can be split into services (NestJS workers) when volume demands it — not before.

### AI system design (`src/lib/ai/`)

1. **RAG pipeline** — `retrieve()` scores knowledge chunks against the question (demo: token overlap; prod: pgvector cosine over embedded `KnowledgeChunk` rows), top-k chunks are injected into the user turn.
2. **Prompt system** (`prompts.ts`) — byte-stable system prompt (enables Anthropic prompt caching), per-request context appended after the cache breakpoint. Separate prompts for chat, document analysis, checklist generation and eligibility explanation.
3. **Hallucination prevention** — answers must cite retrieved chunks; the prompt forbids inventing fees/quotas; a confidence score (retrieval strength, later model self-assessment) is surfaced in the UI and gates a "verify with a lawyer" hint below 70%.
4. **Memory** — `ImmigrationProfile` is the user's persistent context, injected into every prompt; the AI maintains a `notes` summary field.
5. **Legal disclaimer framework** — enforced in the system prompt: standard disclaimer once per conversation, always for high-stakes topics (refusals, deportation, asylum).
6. **Policy update engine (roadmap)** — scheduled crawler diffs CRMD/EU sources, re-embeds changed chunks, bumps `version`, and triggers `POLICY_CHANGE` reminders for affected users.

### Database

Full schema in [prisma/schema.prisma](prisma/schema.prisma) — 18 models: users & immigration profiles, visa applications + checklist items + timeline events, encrypted documents with AI analysis output, conversations/messages with citations & confidence, versioned visa-type & knowledge-chunk tables (RAG source of truth), reminders, lawyer marketplace (profiles, bookings, reviews), Stripe subscriptions, and GDPR audit logs.

### Security & compliance

- **GDPR:** EU-region storage, soft-delete + scheduled purge (`User.deletedAt`), data export endpoint, `AuditLog` on every document access.
- **Documents:** server-side AES-256 encryption at rest (S3/Supabase), signed URLs, never passed to third parties beyond the AI processor under DPA.
- **Auth:** Clerk (JWT sessions) with role-based access (`USER / LAWYER / ADMIN / ENTERPRISE_ADMIN`).
- **API:** zod validation on every route, rate limiting (in-memory now, Redis sliding-window in prod), no PII in logs.

---

## 2. Business model

| Stream | Price | Notes |
|---|---|---|
| Free | €0 | 5 AI questions/day, eligibility checker — top of funnel |
| Pro | €19/mo | Unlimited chat, 20 doc analyses, reminders — core consumer plan |
| Premium | €49/mo | + monthly lawyer document review, cover letters, family profiles |
| Lawyer commissions | 15% of booking | Marketplace take rate |
| Document review | €29 one-off | Impulse purchase before submission |
| Enterprise | €500–2,000/mo | Employers/universities/agencies: bulk cases, HR dashboard, API, audit |

**Unit economics target:** blended ARPU ~€14/mo, CAC via SEO content (knowledge base is the growth engine — every guide is a landing page), LTV boosted by the renewal cycle: permits renew annually, so retention is structural.

## 3. Investor positioning

- **Problem:** 280M+ people live outside their birth country; immigration processes are opaque, multilingual, deadline-driven and lawyer-gated. Lawyers cost €100–200/hour for questions software can answer.
- **Wedge:** Cyprus — small enough to encode exhaustively (≈10 permit routes), rich in target users (nomads, fintech/forex/tech relocations, students, retirees), English-friendly, and structurally underserved.
- **Moat:** the structured, versioned immigration-rule graph + outcome data (which applications succeed with which documents) compounds with every user; generic LLMs can't match a maintained, cited rule base.
- **Expansion:** the schema is country-agnostic (`country` fields everywhere). Each new country = new `VisaType` rows + knowledge chunks + local lawyer supply, not new code.
- **Comparable:** "TurboTax for immigration" — Deel/Remote proved employers pay for cross-border compliance; Boundless/SimpleCitizen validated consumer immigration software in the US.

## 4. Roadmap

| Phase | Scope |
|---|---|
| **MVP (now)** | Cyprus: AI chat + RAG, eligibility checker, doc analyzer, checklists, dashboard, knowledge base, lawyer directory — this repo |
| **v1.0 (launch +2 mo)** | Clerk auth, Postgres persistence, Stripe billing, real OCR (Textract) + Claude vision extraction, email reminders (Resend), lawyer booking with payouts (Stripe Connect) |
| **v1.5 (+4 mo)** | Multilingual UI (EL/RU/UK/FR), policy-update crawler, AI cover letters & form autofill, mobile PWA |
| **v2.0 (+8 mo)** | Greece + Portugal + UAE, multi-country comparison engine, enterprise HR dashboard, voice assistant |
| **v3.0 (+12 mo)** | UK/Canada/US, embedded API for relocation agencies, outcome-prediction model trained on anonymized application data |

## 5. MVP launch plan

1. **Week 1–2:** wire Clerk + Postgres + Stripe; deploy to Vercel; seed 30 SEO guides from the knowledge-base format.
2. **Week 3:** soft launch in Cyprus expat communities (Facebook groups, r/cyprus, nomad Slack/Discords); founder-led onboarding of 5 immigration lawyers.
3. **Week 4:** Product Hunt + nomad newsletters; measure activation = completed eligibility check → generated checklist.
4. **KPIs:** 1,000 eligibility checks/mo, 8% free→paid, 50 lawyer bookings/mo by month 3.

## 6. Deployment

```bash
# Vercel (recommended)
npm i -g vercel
vercel              # set env vars in dashboard: ANTHROPIC_API_KEY, DATABASE_URL, ...
vercel --prod

# Database: Neon/Supabase Postgres → npx prisma db push
# Docker alternative:
#   docker build -t visapilot . && docker run -p 3000:3000 --env-file .env visapilot
```

DNS: `visapilot.com` → Vercel; `app.` subdomain optional later. Add Sentry + Vercel Analytics before launch.

---

## Repo map

```
prisma/schema.prisma          full production schema (18 models)
src/lib/cyprus-data.ts        Cyprus visa rules + knowledge corpus (RAG seed)
src/lib/ai/prompts.ts         prompt engineering system (cache-friendly)
src/lib/ai/engine.ts          RAG retrieval, Claude + demo engines, eligibility rules
src/app/api/*                 chat, eligibility, document analysis, checklist routes
src/app/page.tsx              landing page          src/app/pricing/page.tsx
src/app/(app)/*               dashboard, chat, eligibility, documents, checklist,
                              lawyers, knowledge (+ article pages)
src/components/               marketing nav/footer + app shell
```
