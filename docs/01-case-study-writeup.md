# Case Study: Automating Post-Onboarding Lifecycle Management at Pebl
**Role:** Senior Product Manager, Time — Core Employee Experience & Workforce Management  
**Scope:** End-to-End AI Agent & Feature Suite for Time & Attendance, Leave of Absence (LOA), and Expense Management  
**Target Audience:** Product, Engineering, Design, Legal & HR Operations Leadership  

---

## 1. Executive Summary: The Problem & The "So-What"

### The Opportunity & Why Now
Pebl (formerly Velocity Global) is the AI-first global Employer of Record (EOR) operating across **185+ countries** via 65+ owned entities and local partners. As legal employer, Pebl carries direct statutory, payroll, and tax liability for every Supported Employee.

Since evolving **Alfie** from a Q&A assistant into a Workforce Agent (June 2026), Pebl has proven AI's value in pre-hire and informational HR: Alfie deflects **98.2%** of global hiring/compliance queries and **83.5%** of general HR support tickets, while reducing reporting requests by >60%. **Yet time-off tickets dropped only 18%**—and post-onboarding **Time Tracking, Leave of Absence (LOA), and Expense Management** remain heavily bottlenecked by manual verification from Pebl's 200+ local HR and legal specialists.

### Root Cause: The "Chatbot Wall" in Legally Consequential Workflows
Why did Alfie crush pre-hire Q&A (98.2%) but stall on post-onboarding Time, Leave, and Expenses (18%)?
- **Pre-hire guidance is stateless RAG** (read-only advice with low immediate blast radius).
- **Post-onboarding lifecycle workflows are stateful, financially binding, and legally enforceable.** A hallucinated statutory calculation is not a minor UX flaw—it is a labor-law violation, payroll error, tax audit penalty, or employee trust breakdown (e.g., missing France's 25%/50% overtime tiers beyond 35h, breaching Japan's Article 36 45h/month statutory cap, miscalculating German *Mutterschutz* employer vs. state pay splits, or reimbursing receipts lacking mandatory VAT IDs as tax-free).
- Today, because **there is no deterministic compliance gate between employee intake and payroll cutoff**, local HR specialists act as human middleware—manually inspecting routine timesheets, verifying statutory leave certificates, and auditing receipts under tight monthly payroll deadlines.

### The "So-What" (Customer & Business Value)
| Stakeholder | Today's Pain | Target State with **Alfie Lifecycle Guard** |
| :--- | :--- | :--- |
| **Supported Employees** | Confusing country rules, surprise pay deductions, opaque LOA timelines, 5–11 day approval waits. | Real-time inline guardrails, plain-language legal explanations, payroll impact preview before submission, <6h timesheet approvals. |
| **Client Admins & Managers** | Fear of unknowingly approving illegal OT/leave in unfamiliar countries; fragmented approval queues across jurisdictions. | Zero-guesswork "Compliance Verified" badges, 1-click batch approval for clean Tier-0 items, proactive cap alerts before breach. |
| **Pebl Local HR & Ops** | Linear headcount scaling: manual touches scale 1:1 with Supported Employees; payroll cutoff crunch. | **≥60% reduction in manual HR touches** in Tier-1 countries; specialists focus strictly on Tier-2 statutory exceptions with pre-assembled Evidence Dossiers. |
| **Pebl Business & Margin** | High cost-to-serve erodes EOR gross margin ($399/mo+ pricing pressure); compliance risk threatens #1 G2 compliance moat. | **Zero statutory compliance breaches** + scalable unit economics across 185+ countries + defensible **Compliance OS** moat. |

---

## 2. Strategic Architecture: Alfie Lifecycle Guard

### Core Design Principle: *"AI Orchestrates & Explains; Deterministic Rules Compute & Gate; Humans Resolve True Exceptions."*

Rather than letting an LLM calculate statutory pay or approve compliance-bound requests directly, we introduce **Alfie Lifecycle Guard**—a three-layer architecture embedded directly into Pebl's **Global Work Platform™** and **Ask Alfie** sidebar:

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ LAYER 1: CONTEXT-AWARE INTAKE & EXPLANATION (Alfie Agentic UX)                  │
│ • Embedded in Timesheets, Leave, Expenses + Ask Alfie Sidebar + Slack/Teams     │
│ • Extracts structured parameters (intent, dates, receipt line items)            │
│ • Translates deterministic verdicts into plain-language "Glass-Box" citations   │
│ ⛔ STRICT BOUNDARY: LLM NEVER computes statutory rates, caps, or tax math.       │
└───────────────────────────────────────┬─────────────────────────────────────────┘
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│ LAYER 2: VERSIONED JURISDICTION POLICY GRAPH (Deterministic Compliance OS)      │
│ 4-Tier Inheritance Chain (evaluated at exact effective_date):                   │
│   1. Statutory Law (Country / State — immutable legal floor)                    │
│   2. CBA / Pebl Entity Policy (owned-entity obligations)                        │
│   3. Client Policy (configurable ceiling — validated >= Statutory Floor)        │
│   4. Employee Contract & Tenure (exempt/non-exempt, forfait jours, Art. 36)     │
│ Outputs: Deterministic Verdict + Exact Payroll Delta + Immutable Audit Hash     │
└───────────────────────────────────────┬─────────────────────────────────────────┘
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│ LAYER 3: RISK-TIERED ROUTING & EXCEPTION COCKPIT (Human-in-the-Loop)            │
│ • Tier 0 (Auto-Clear ~70-80%): Clean submissions → Straight-Through to Payroll  │
│ • Tier 1 (Inline Self-Fix ~15-20%): Caught BEFORE submit (cap warning, bad VAT) │
│ • Tier 2 (Local HR Dossier ~5-10%): Complex statutory LOA/OT → Structured Pack  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Why One Unified Compliance Gate Across Time, Leave & Expenses?
Although Time, LOA, and Expenses look like separate UI modules, they share **the exact same engineering backbone**:
1. **Effective-dated jurisdictional rules** (with statutory floors that client policies cannot override).
2. **Pre-submission validation** ("prevent, don't police") returning structured `PASS / SOFT_WARN / HARD_BLOCK / ESCALATE_HR` verdicts.
3. **Immutable audit receipts** (rule version hash, legal citation, user attestation) for labor/tax audits.
4. **Idempotent payroll handoff** (approved deltas written cleanly to payroll; post-lock edits emit retroactive adjustment deltas rather than mutating closed periods).

---

## 3. Showing Our Work: Assumptions, Discovery & Prioritization

### Key Assumptions to Validate First
Because we are working from external context rather than live internal telemetry, every strategic bet below rests on explicit, testable assumptions:

| # | Assumption | Why It Matters | How We Validate in Weeks 1–2 |
| :--- | :--- | :--- | :--- |
| **A1** | Top 6 owned-entity markets (**US, UK, Germany, France, Japan, Canada**) represent **55–65%** of manual Time/LOA HR touch volume. | Drives our MVP country wedge vs. building for 185 countries upfront. | SQL audit of 90 days of Zendesk/HR ops tickets + payroll off-cycle adjustments segmented by country and category. |
| **A2** | **70–80%** of timesheet & routine leave submissions are "Tier-0 compliant" and require zero specialist judgment once rules are codified. | Determines achievable reduction in manual HR touches. | Shadow-mode dry run of deterministic rules over 2 historical payroll cycles across Tier-1 countries. |
| **A3** | Local HR specialists spend **40%+ of LOA handle time** chasing missing documents, checking eligibility dates, and calculating employer/state pay splits. | Validates high ROI of Tier-2 Evidence Dossiers even when human sign-off remains mandatory. | Time-motion shadowing of 8 local HR specialists across EMEA, APAC, and NAMER + ticket-touch count analysis. |
| **A4** | Employees & Client Admins will self-correct **>75%** of Tier-1 compliance issues when shown real-time plain-language legal explanations at submission. | Shifts work left from HR Ops to self-service without hurting CSAT. | Moderated prototype usability study (n=12: 4 employees, 4 client admins, 4 HR specialists) before engineering build. |
| **A5** | Existing **Pebl Payroll APIs** can ingest structured, idempotent earning/deduction codes for OT tiers and LOA proration without re-architecting core payroll. | Primary technical dependency & schedule risk. | Week 1 joint architecture spike with Payroll Engineering leads. |

### What We Would Test FIRST (De-Risking Before Full Build)
1. **Week 1–2 — Ops & Ticket Forensic Audit (Data First):** Run SQL analysis on support tickets, HR specialist touch logs, and retro-payroll corrections across Time, LOA, and Expenses to verify the exact Pareto curve of countries and failure modes.
2. **Week 2–3 — "Glass-Box Trust" Prototype Usability Test:** Put the clickable prototype in front of 4 Supported Employees, 4 Client Admins, and 4 Local HR Specialists. Measure task completion, comprehension of legal citations, and whether hard blocks feel protective vs. frustrating.
3. **Week 6–8 — Shadow-Mode ("Dark Launch") Compliance Engine:** Run the deterministic rules engine silently alongside live payroll for 2 consecutive cycles in France, US (CA), and Japan. Compare every automated verdict against Local HR Specialist outcomes. **Hard Launch Gate:** `≥99.5%` verdict agreement and **`0.00%` false-pass statutory breaches** before enabling Tier-0 Straight-Through Processing.

### What We Explicitly DID NOT Prioritize (and Why)
| Deprioritized Item | Why We Cut It from MVP | When / How We Revisit |
| :--- | :--- | :--- |
| **185-Country Day-1 Automation** | Encoding 185 labor codes upfront delays value by 12+ months; long-tail partner entities have tiny volume. | **Tiered Coverage Model:** Tier 1 (6 owned-entity markets, full deterministic engine) → Tier 2 (next 15 markets via Legal-Ops Rule DSL in Q2–Q3) → Tier 3 (Alfie checklist + HR dossier). |
| **Full Expense Management in Phase 1** | Expense tax errors are generally financially recoverable next cycle, whereas OT/LOA violations carry acute legal penalties, criminal/administrative liability (e.g., Japan Art. 36), and payroll stoppage. Also aligns with the **Sr. PM, Time** charter. | **Phase 2 (Weeks 13–22):** Plugs directly into the shared Policy Graph, Audit Receipt, and Payroll Handoff rail built in Phase 1 (receipt OCR + VAT/per-diem/mileage rules). |
| **Autonomous LLM Statutory Calculations & Gov Filings** | Zero-tolerance compliance domain; LLMs hallucinate date math & proration; government portals break unpredictably. | Deterministic engine always computes; Local HR retains statutory government filing sign-off with pre-populated Evidence Dossiers until e-filing APIs mature. |
| **Frontline Shift Scheduling / Biometric Kiosks** | Pebl's EOR ICP is distributed knowledge/technical/hybrid staff, not brick-and-mortar retail/hospitality. | Out of core scope; integrate via **Pebl API / Partner Ecosystem** for niche frontline clients. |
| **Auto-Scraping Client Handbooks into Live Rules** | Client policies often conflict with local statutory minimums; silent import risks encoding illegal defaults. | Guided Client Policy Builder in onboarding that enforces statutory floors automatically + requires Client Admin confirmation. |

---

## 4. MVP Plan & Phased Execution Roadmap

### Phase 1 (MVP — Weeks 1–12): Time & Statutory LOA Core (Top 6 Owned-Entity Markets)
- **Target Markets:** **US (Federal + CA/NY), France, Japan, Germany, UK, Canada** — intentionally chosen to stress-test 4 distinct regulatory archetypes:
  - *Hourly/Daily OT + Exempt Split* (US FLSA + CA daily >8h / 12h + meal break attestation)
  - *Strict Statutory Workweek + Tiered OT + RTT* (France 35h/wk, 25%/50% tiers, 10h/day & 48h/wk caps, *forfait jours* exemption)
  - *Agreement-Capped Monthly/Annual OT* (Japan Article 36 *Saburoku*: 45h/mo, 360h/yr, special-clause 6-month tracking)
  - *Complex Statutory Leave + Split Payer* (Germany *Mutterschutz*/*Elternzeit* & >6wk sick pay; UK SSP/Fit Note & SMP; Canada provincial standards)
- **Core MVP Deliverables:**
  1. **Policy Graph v1 + Compliance Verdict API** (versioned rules, 4-tier inheritance, immutable audit log).
  2. **Pre-Flight Timesheet Guard** (real-time inline statutory accumulator, Glass-Box citations, payroll impact preview, Tier-0 1-click Manager batch approval).
  3. **Alfie Statutory LOA Concierge** (conversational intake → deterministic timeline + split-payer breakdown + doc checklist → Tier-2 Local HR Evidence Dossier).
  4. **Local HR Exception Cockpit** (prioritized Tier-2 queue with pre-verified evidence packs & payroll delta export).
  5. **Shadow-Mode Telemetry & Legal-Ops Rule Test Harness** (regression test suite with 100+ statutory edge-case fixtures per country).

### Phase 2 (Weeks 13–22): Expense Tax Compliance + Tier-2 Country Expansion
- Plug **Expense Management** into the identical Compliance Gate: multi-currency receipt OCR (Alfie Layer 1) → deterministic VAT/GST invoice check, statutory meal/per-diem caps, and mileage tables (Layer 2) → auto-split tax-free reimbursement vs. taxable benefit payroll line item.
- Expand deterministic Time/LOA coverage from **6 → 20+ markets** (~85% of EOR volume) via a **Legal-Ops Rule Authoring DSL** so legal specialists can author/update statutory thresholds with automated unit tests instead of waiting on engineering sprints.

### Phase 3 (Months 6–12): Proactive Workforce Intelligence & Cross-Module Automation
- **Cross-Module Conflict Detection:** Automatically reconcile timesheets against approved LOA, local public holidays, and travel expense locations (flagging tax-residency / work-location risk).
- **Predictive Payroll Risk Radar:** Alert Client Admins 10 days before payroll cutoff on employees pacing toward Japan Art. 36 limits or statutory PTO expiry, paired with automated remediation actions in Alfie.

---

## 5. Experience-Level PRD Excerpt: Pre-Flight Compliance Guard & Statutory LOA Concierge

### Feature Summary
Embeds **real-time compliance prevention** directly into the employee Timesheet and LOA submission flow—powered by the deterministic Policy Graph and explained conversationally via the **Ask Alfie** sidebar—so errors are fixed *before* submission and clean requests flow straight through to payroll.

### User Stories & Functional Requirements

| ID | Persona | User Story | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **FR-1** | Supported Employee | As an hourly/non-exempt EOR employee (e.g., Paris or Tokyo), I want to see live overtime thresholds and estimated pay impact *as I enter hours* so I never unknowingly breach local labor law. | • Inline **Statutory Cap Bar** updates in <200ms on cell edit (e.g., FR 35h/48h, JP Art. 36 45h/mo, US CA 8h/day).<br>• Displays exact overtime tier breakdown (e.g., `3h @ 125%`) and estimated gross impact in local currency.<br>• Clicking *"Why?"* opens Glass-Box drawer citing exact statute, contract type, and rule version. |
| **FR-2** | Supported Employee | When my entry triggers a statutory soft warning or hard block, I want Alfie to explain my exact compliant options so I can resolve it immediately without opening an HR ticket. | • `SOFT_WARN` (e.g., approaching 40h/45h JP Art. 36): requires inline acknowledgment or schedule adjustment.<br>• `HARD_BLOCK` (e.g., >10h/day FR or >45h/mo JP without Special Clause): blocks standard submit; offers **"Adjust Hours"** OR **"Request Special Exception"** with pre-populated compliance justification routed to Manager + Local HR. |
| **FR-3** | Supported Employee | As an employee expecting a child or taking medical leave, I want to tell Alfie in plain language and receive a country-compliant leave plan showing dates, pay split, and required documents. | • Natural-language intake extracts leave type, expected dates, and country.<br>• Deterministic engine outputs: job-protected window, Employer vs. State pay split, PTO accrual impact, and statutory document checklist (e.g., German *Mutterschaftsgeld* certificate, UK Fit Note >7 days).<br>• Document upload runs completeness check (dates, issuer, legibility) before routing. |
| **FR-4** | Client Admin / Manager | As a manager approving a multi-country team, I want to know at a glance which submissions are legally compliant so I can batch-approve routine work in seconds and focus on exceptions. | • Tier-0 submissions display green **"Compliance Verified"** badge + payroll cost delta; supports **Batch Approve All Verified**.<br>• Tier-1/2 exceptions surface plain-language risk summary (e.g., *"Exceeds Japan Art. 36 45h limit — triggers 1 of 6 annual Special Clause months"*) + mandatory acknowledgment. |
| **FR-5** | Pebl Local HR Specialist | As a Local HR Specialist, I only want to review genuine Tier-2 statutory exceptions, pre-packaged with verified documents, rule diffs, and payroll adjustments. | • Exception Cockpit filters out Tier-0 auto-cleared volume.<br>• Each Tier-2 card includes: structured Evidence Dossier, rule evaluation trace, statutory filing deadlines, and 1-click **"Approve & Sync to Payroll"** or **"Request Employee Info"** action. |

### Engineering & Non-Functional Requirements (Built for Trust & Auditability)
- **Strict AI / Deterministic Separation:** Every numeric calculation, eligibility check, and cap threshold executes inside the versioned **Policy Graph Engine** (pure deterministic service). Alfie LLM operates strictly via typed tool calls (`evaluate_timesheet`, `plan_statutory_leave`, `explain_verdict`) and cannot override `HARD_BLOCK` or `ESCALATE_HR` states.
- **Temporal Rule Versioning & Immutable Audit Trail:** Every evaluation writes an append-only `compliance_audit_receipt` containing `rule_pack_version`, `effective_date`, `input_snapshot_hash`, `inheritance_trace` (Statutory → Entity → Client → Contract), `verdict`, and `actor_id`.
- **Critical Edge Cases Handled by Design:**
  1. **Retroactive Edits Post-Payroll Lock:** Closed payroll periods are immutable; approved post-lock edits emit a signed `payroll_retro_delta` record for the next open cycle.
  2. **Mid-Period Classification / Tenure Changes:** Engine slices evaluation windows by `effective_date` (e.g., exempt→non-exempt transition mid-week; M&A contractor-to-EOR tenure inheritance for statutory leave eligibility).
  3. **Cross-Midnight Shifts & Public Holiday Overlaps:** Split automatically across calendar boundaries using employee's legal employment jurisdiction timezone and regional holiday calendar (e.g., Bavarian vs. Berlin holidays in Germany).
  4. **Graceful Degradation:** If Policy Graph service degrades or a country/rule is unmapped, system **fails safe to Tier-2 Local HR Escalation**—never silently auto-approves.

---

## 6. Success Metrics & Measurement Plan ("How We'd Know It Worked")

### North Star Metric
- **Compliant Straight-Through Rate (CSTR):** `% of submitted Time & LOA requests finalized for payroll with 0 Local HR manual touches AND 0 compliance/payroll retro-adjustments.`  
  - *Baseline (estimated):* ~15–20% | *6-Month Tier-1 Target:* **≥70%**

### Metric Tree & Hard Guardrails
| Category | Metric | Target (Tier-1 Markets, +6 Mo GA) | Measurement Source |
| :--- | :--- | :--- | :--- |
| **Ops Efficiency** | Manual Local HR Touches per 1,000 Supported Employees / Mo | **-60%** (and Time/LOA ticket deflection **18% → ≥65%**) | Zendesk / HR Ops Cockpit logs |
| **Speed** | Median Time-to-Approval (Timesheets / Statutory LOA Init) | Timesheets: **4.5d → <6h** · LOA Plan: **7d → <24h** | Event timestamps (`submitted` → `payroll_ready`) |
| **Compliance (Hard Gate)** | Statutory Compliance Breach Rate | **0.00%** (zero unpaid OT tiers, zero Art. 36 breaches, zero invalid LOA denials) | Monthly legal audit + payroll exception logs |
| **UX Guardrail** | False-Positive Block Rate (blocks overturned by HR as valid) | **<3.0%** | HR Cockpit override reason codes |
| **Payroll Guardrail** | Off-Cycle / Retroactive Payroll Correction Rate (Time & Leave) | **<0.5%** | Payroll delta ledger |
| **Customer Trust** | Employee & Client Admin Lifecycle CSAT | **≥4.6 / 5.0** (with ≥75% Tier-1 self-correction rate) | In-product micro-survey + funnel telemetry |

---
*Companion Artifacts in This Repository:*
- **Interactive Clickable Prototype:** [`prototype/index.html`](../prototype/index.html) (Employee, Manager & Local HR views + live Rule Engine Inspector)
- **30-Minute Panel Presentation Deck:** [`deck/index.html`](../deck/index.html) + [`docs/02-panel-presentation-guide.md`](./02-panel-presentation-guide.md)
- **Engineering Deep-Dive & Q&A Battlecard:** [`docs/04-architecture-and-prd-specs.md`](./04-architecture-and-prd-specs.md) · [`docs/03-panel-qa-prep.md`](./03-panel-qa-prep.md)
