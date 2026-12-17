# Case Study: Automating Post-Onboarding Lifecycle Management at Pebl
**Role:** Senior Product Manager, Time — Core Employee Experience & Workforce Management  
**Scope:** End-to-End AI Agent & Feature Suite for Time & Attendance, Leave of Absence (LOA), and Expense Management  
**Target Audience:** Product, Engineering, Design, Legal & Global HR Operations Leadership  

---

## 1. Executive Summary: The Problem & The "So-What"

### Building on Pebl's 2026 Momentum — and Breaking Through the "Chatbot Wall"
Pebl (formerly Velocity Global) operates as legal Employer of Record (EOR) across **185+ countries** (**65 owned entities** + **120+ in-country partners**), backed by 200+ local legal and HR specialists. In H2 2026, Pebl shipped major building blocks on its AI-first roadmap: evolving **Alfie** into a Workforce Agent (June 2026), launching **Leave Forecasting** with expiry alerts (Nov 2026), adding **Alfie pay slip retrieval** (Nov 2026), and refreshing the embedded **Ask Alfie sidebar** (Dec 2026).

Those releases proved AI's power for guidance and simple self-service—Alfie now deflects **98.2%** of global hiring/compliance queries and **83.5%** of general HR tickets, while cutting reporting requests by >60%. **Yet time-off tickets dropped only 18%**—and high-stakes post-onboarding **Time & Attendance, Statutory LOA (including PTO rollover & public holidays), and Expense Management** still require heavy manual verification by local HR specialists.

**Root Cause:** Pre-hire Q&A and Leave Forecasting are *read-only intelligence*. Post-onboarding lifecycle workflows are **stateful, financially binding, and legally enforceable**—tied directly to monthly payroll cutoffs. Because Pebl carries direct legal employer liability, an LLM hallucination isn't a UX quirk; it is an illegal paycheck, a Japan Article 36 administrative sanction, an unpaid French 35h/25%/50% overtime tier, a botched German *Mutterschutz* pay split, or an invalid EU VAT tax deduction. Without a **deterministic compliance gate** sitting between Alfie and Payroll, local HR specialists remain trapped as human middleware.

### Sizing the Problem & The "So-What" (Unit Economics & Compliance Risk)
*(Directional Fermi sizing model per **10,000 Supported Employees** at \$399+/mo base EOR pricing—explicit assumptions to verify in Week-1 Ops SQL Audit)*:
- **Current Manual Load:** ~15,000 monthly lifecycle submissions across Time, LOA, and Expenses. Assuming ~65% currently trigger a Local HR touch (~12 min avg for routine timesheet/expense verification; ~45 min for statutory LOA) = **~2,200 specialist hours/month** (~14 dedicated Ops FTEs per 10k EOR staff ≈ **\$12–\$18/employee/month** in direct Ops COGS, or **3–4.5% of gross EOR revenue**).
- **Target Impact (Tier-1 Markets = ~60% of volume):** Cutting manual HR touches by **≥60%** recovers **~800 specialist hours/month (~36% of global lifecycle Ops load)** per 10k employees—allowing Pebl to scale EOR headcount **~2.5x without linear Ops hiring**, accelerating timesheet approvals from **~4.5 days → <6 hours**, and preventing **\$15k–\$100k+ per statutory non-compliance incident** (CA PAGA, France URSSAF, Japan Art. 36).

| Stakeholder | Today's Friction | Target State with **Alfie Lifecycle Guard** |
| :--- | :--- | :--- |
| **Supported Employees** | Opaque country rules, surprise rejections, confusing LOA pay splits, missed rollover notices, slow payouts. | Real-time inline guardrails, payroll preview before submit, guided LOA & PTO rollover concierge, <6h approvals. |
| **Client Admins / Managers** | Fear of approving illegal OT/leave abroad; unapproved items stalling monthly payroll cutoff. | Green "Compliance Verified" badges, 1-click batch approval for Tier-0 items, automated payroll-cutoff SLA nudges. |
| **Pebl Local HR Specialists** | Manual touches scale linearly with headcount; payroll-cutoff crunch; chasing missing certificates. | **≥60% fewer manual touches** in Tier-1 countries; Tier-2 escalations arrive as pre-assembled **Evidence Dossiers**. |

---

## 2. Strategic Architecture: Alfie Lifecycle Guard

### Core Principle: *"AI Orchestrates & Explains; Deterministic Rules Compute & Gate; Humans Resolve True Exceptions."*

Embedded natively inside Pebl's **Global Work Platform™** and **Ask Alfie** sidebar—extending (not replacing) Pebl's existing Leave Forecasting and HRIS/Payroll systems of record:

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ LAYER 1: ALFIE AGENTIC UX (Intake, OCR & Localized Explanation — 50+ Languages) │
│ • Inline inside Timesheets, LOA/PTO, Expenses + Ask Alfie Sidebar + Slack/Teams │
│ • Extracts dates, leave intent & receipt VAT fields; explains verdicts simply   │
│ ⛔ STRICT BOUNDARY: LLM NEVER computes statutory rates, caps, or tax math.       │
│ ✓ AI EVAL GUARDRAIL: Post-check verifies explanation matches engine verdict 100% │
└───────────────────────────────────────┬─────────────────────────────────────────┘
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│ LAYER 2: VERSIONED JURISDICTION POLICY GRAPH (Deterministic Compliance OS)      │
│ Reads Source of Truth: HRIS/Contracts + Leave Ledger (zero duplicate master DB) │
│ 4-Tier Precedence Chain evaluated at exact effective_date:                      │
│   1. Statutory Law (Country/State/Region — immutable legal floor/cap)           │
│   2. CBA / Pebl Entity Policy (65 owned entities; e.g., Syntec CBA)             │
│   3. Client Company Policy (validated >= Statutory Floor at setup)              │
│   4. Contract & Tenure (exempt/non-exempt, forfait jours, inherited M&A tenure) │
│ Outputs: PASS / SOFT_WARN / HARD_BLOCK / ESCALATE_HR + Payroll Delta + SHA-256  │
└───────────────────────────────────────┬─────────────────────────────────────────┘
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│ LAYER 3: RISK-TIERED ROUTING & OWNED-VS-PARTNER EXECUTION                       │
│ • Tier 0 (70–80%): Clean owned-entity items → Straight-Through to Payroll       │
│ • Tier 1 (15–20%): Caught inline BEFORE submit (Art. 36 warn, missing VAT ID)   │
│ • Tier 2 (5–10%): Complex LOA / Special OT → Local HR Evidence Dossier          │
│ • Partner Entities (120+ ICP countries): Alfie Guided Intake → ICP Handoff Pack │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Handling Pebl's Real Operating Reality: Owned Entities (65) vs. Partner Entities (120+)
- **Owned Entities (Tier 1 & Tier 2 — 65 countries):** Pebl owns the local legal entity and payroll rails → full deterministic Policy Graph + Tier-0 Straight-Through Processing directly into Pebl Payroll.
- **In-Country Partner (ICP) Entities (Tier 3 — 120+ countries):** Local partners control payroll filings and cutoffs → Alfie provides localized guided checklists + pre-validated **ICP Handoff Packets** (cutting partner back-and-forth by ~50% without brittle unowned payroll integrations).

---

## 3. Showing Our Work: Assumptions, First Tests & What We Cut

### Five Falsifiable Assumptions & Validation Plan
| # | Assumption | Why It Matters | How We Validate First (Weeks 1–3) |
| :--- | :--- | :--- | :--- |
| **A1** | Top 6 owned-entity markets (**US, UK, Germany, France, Japan, Canada**) drive **55–65%** of manual Time/LOA HR hours. | Determines MVP country wedge & Fermi ROI sizing. | SQL audit of 90d Zendesk/HR touch logs + payroll retro adjustments by country & category. |
| **A2** | **70–80%** of timesheet & routine leave submissions are Tier-0 compliant once codified. | Drives achievable Ops COGS reduction. | **2-Cycle Shadow Mode** dry run over live payrolls in FR, US (CA), JP. |
| **A3** | Local HR spends **40%+ of LOA handle time** chasing docs, checking eligibility & splitting Employer/State pay. | Validates ROI of Tier-2 Evidence Dossiers. | Time-motion shadowing of 8 Local HR specialists across NAMER, EMEA & APAC. |
| **A4** | Glass-Box inline alerts drive **>75% Tier-1 self-correction** without hurting CSAT or causing under-reporting. | Shifts work left from Ops to self-service safely. | Moderated prototype usability study (n=12: 4 employees, 4 client admins, 4 HR specialists). |
| **A5** | Existing **Pebl Payroll APIs** accept idempotent OT/LOA earning/deduction deltas without core payroll re-architecture. | Primary engineering critical-path risk. | Week-1 joint architecture spike with Payroll & HRIS Engineering leads. |

### What We Test FIRST (Before Automating a Single Paycheck)
1. **Weeks 1–2 — Ops Forensic Audit & Payroll API Spike:** Verify the Pareto country curve and specialist handle-time economics. *(If data shows Expenses dwarfs Time/LOA in HR hours and payroll risk, we cleanly swap Phase 1/2 sequencing on the exact same Compliance Gate!)*
2. **Weeks 2–3 — Glass-Box Prototype Study (n=12):** Test whether live cap bars, legal citations, and pay previews feel *protective* rather than punitive across employees, US managers, and local HR.
3. **Weeks 6–8 — 2-Cycle Shadow Mode ("Dark Launch"):** Run Policy Graph silently alongside live payroll in France, US (CA), and Japan. **Hard Launch Gate:** `≥99.5%` HR verdict agreement, **`0.00%` false-pass statutory breaches**, and Layer-1 AI extraction `F1 ≥ 98.5%` before enabling Tier-0 auto-clear.

### What We Explicitly DID NOT Prioritize in MVP (and Why)
| Deprioritized Item | Why We Cut It from Phase 1 | When / How We Revisit |
| :--- | :--- | :--- |
| **185-Country Day-1 Rules** | Encoding 185 labor codes upfront stalls launch 12+ mos; long-tail partner entities have tiny touch volume. | **Tiered Coverage:** 6 owned-entity archetypes (MVP) → 20+ markets via Legal-Ops Rule DSL (Phase 2); 120+ ICP countries get guided Handoff Packets. |
| **Full Expense Suite in Phase 1** | Expense tax errors are generally financially recoverable next cycle; OT/LOA carry acute legal/criminal liability & payroll stoppage. Matches **Sr. PM, Time** charter. | **Phase 2 (Weeks 13–22):** Plugs directly into the identical Compliance Verdict API, Audit Receipt & Payroll Delta rail built in Phase 1. |
| **Autonomous LLM Math & Gov E-Filing** | Even 1% LLM error = 1,000 illegal paychecks per 100k submissions; government filing portals break silently. | Deterministic engine always computes; Local HR signs statutory filings using pre-built Evidence Dossiers. |
| **Frontline Shift Kiosks / Biometrics** | Pebl's EOR ICP is distributed knowledge, technical & hybrid workers—not brick-and-mortar retail kiosks. | Serve niche frontline clients via headless Verdict API / **Pebl Partner Ecosystem**. |
| **Auto-Scraping Client Handbooks** | Client handbooks routinely violate local statutory floors; silent import risks encoding illegal defaults. | Guided Policy Builder enforcing statutory floors automatically with explicit Client Admin sign-off. |

---

## 4. Phased MVP Plan & Execution Roadmap

- **Phase 1 — MVP (Weeks 1–12): Time & Statutory LOA Core in 6 Owned-Entity Markets (`US [Fed/CA/NY], FR, JP, DE, UK, CA`).** Intentionally chosen to validate **4 distinct regulatory archetypes**: (1) daily/weekly OT + exempt split (US CA/FLSA), (2) strict 35h workweek + 25%/50% tiers + *forfait jours* day-count exemption (FR), (3) multi-window monthly/rolling/annual cap agreement (JP Art. 36: 45h/mo, >60h 50% rate, 80h 2–6mo avg, 720h/yr), and (4) split-payer statutory LOA + mandatory PTO rollover notice (DE *Mutterschutz*/*BUrlG*, UK SSP/Fit Note, CA provincial). Ships: Policy Graph v1, Pre-Flight Timesheet Guard (with Public Holiday auto-detection), Alfie LOA & PTO Rollover Concierge, Local HR Cockpit, and 2-Cycle Shadow Mode.
- **Phase 2 — Scale (Weeks 13–22): Expense Tax Compliance + 20+ Markets (~85% Volume).** Plug multi-currency receipt OCR + deterministic VAT/GST invoice checks, statutory meal/per-diem caps, and mileage tables onto the exact Phase 1 Compliance Gate. Launch **Legal-Ops YAML Rule Studio** (gated by ≥25 golden fixtures + 30-day shadow replay) so Legal Ops scales countries and annual statutory changes without engineering bottlenecks. Open headless Verdict API for external trackers (Jira/Harvest/Workday).
- **Phase 3 — Months 6–12: Proactive Workforce Intelligence.** Cross-module conflict detection (work logged during mandatory LOA or cross-border travel tax residency) + 10-day pre-cutoff Predictive Payroll Risk Radar.

---

## 5. Experience-Level PRD Excerpt: Pre-Flight Compliance Guard & Statutory LOA / PTO Concierge

### User Stories & Functional Acceptance Criteria
| ID | Persona | Core Functional Requirements |
| :--- | :--- | :--- |
| **FR-1** | Supported Employee | **Live Timesheet Pre-Flight Guard (<200ms):** Updates statutory accumulator gauge, exact OT tier breakdown, auto-detected regional **Public Holiday** premiums, and local-currency gross pay preview on every cell edit. Automatically adapts UI by Tier-4 contract (e.g., France `35h Hourly` grid vs. `Forfait Jours` day-count + 11h/35h rest attestation). Clicking *"Why?"* opens 4-tier Glass-Box citation. |
| **FR-2** | Supported Employee | **Preventive Actionable Remediation:** `SOFT_WARN` prompts inline confirmation or 1-click adjustment; `HARD_BLOCK` prevents non-compliant submission and offers **"Adjust to Cap"** OR **"Request Special Exception"** (e.g., Japan Art. 36 Special Clause counter) + calm **"Ask a Local Specialist"** escape hatch carrying full context. |
| **FR-3** | Supported Employee | **Statutory LOA & PTO Rollover Concierge (extending Nov 2026 Leave Forecasting):** Natural-language intake → deterministic job-protected timeline, Employer vs. State split-payer breakdown, doc completeness check with **GDPR Art. 9 diagnosis redaction** from Client Admins, AND proactive statutory PTO rollover guard (e.g., Germany *BUrlG* §7(3) mandatory written expiry notice). |
| **FR-4** | Client Admin / Manager | **Signal-Over-Noise Queue + Payroll Cutoff SLA:** Tier-0 items collapse into 1-click **"Batch Approve Verified"**; Tier-1/2 items display plain-English risk & cost delta. **Cutoff Escalation Ladder:** `T-72h` nudge → `T-24h` backup admin escalation → `Cutoff Lock` pays verified base salary on time and carries unapproved OT deltas cleanly to next cycle as retro-deltas (employees never miss rent!). |
| **FR-5** | Local HR Specialist | **Tier-2 Exception Cockpit:** Hides Tier-0 auto-cleared volume; surfaces pre-assembled **Evidence Dossiers** (verified docs, 4-tier rule diff, statutory filing deadlines, payroll delta) with 1-click **Sign & Sync to Payroll**. |

### Critical Engineering & AI Reliability Requirements
- **System-of-Record Boundaries:** `HRIS/Contracts` (classification, jurisdiction, inherited M&A `recognized_service_start_date`) + `Leave Ledger` (accruals) → stateless `PolicyGraphService` + append-only `compliance_audit_receipts` → idempotent `Payroll Engine`.
- **Immutable Payroll Lock & Edge Cases:** Post-lock edits emit signed `payroll_retro_delta` evaluated at original `effective_date`; cross-midnight shifts & regional holidays split by employment jurisdiction timezone; unmapped CBAs or service degradation **fail safe to `TIER_2_HR_ESCALATION`** (never silent `PASS`).
- **Layer 1 AI Evaluation Guardrails (Executable CI Suite in [`evals/`](../evals/) & [`.github/workflows/evals.yml`](../.github/workflows/evals.yml)):** Multilingual golden extraction suite (`99.01% F1` vs. `≥98.5%` gate; `100%` date exact match), deterministic **Explanation-to-Verdict Verifier** (`100%` adversarial hallucination catch rate), **GDPR Art. 9 redaction eval** (`0` PII leaks), and **200-submission Shadow-Mode replay** (`99.5%` HR agreement, `0.00%` false-pass breaches)—runnable via `node evals/run_all_evals.mjs` or live at [`evals/index.html`](../evals/index.html).

---

## 6. Success Metrics & Hard Guardrails ("How We'd Know It Worked")

- **North Star — Compliant Straight-Through Rate (CSTR):** `% of submitted Time & LOA requests finalized for payroll with 0 Local HR manual touches AND 0 compliance/payroll retro-adjustments.` *(Baseline est.: ~15–20% → 6-Month Tier-1 Target: **≥70%**)*

| Category | Metric | 6-Mo Tier-1 Target | Guardrail / Counter-Check |
| :--- | :--- | :--- | :--- |
| **Ops Efficiency** | Local HR Manual Touches / 1k Supported Employees / Mo | **-60%** (Time/LOA deflection **18% → ≥65%**) | Track HR Specialist re-check rate & dossier handle time (45m → <5m). |
| **Speed** | Median Time-to-Approval (Timesheets / LOA Plan) | **<6h** (from ~4.5d) / **<24h** (from ~7d) | Track Cutoff SLA auto-escalations (<5% of submissions). |
| **Compliance (Hard Gate)** | Statutory Compliance Breach Rate | **0.00%** | Zero unpaid OT tiers, Art. 36 breaches, invalid LOA denials, or missed *BUrlG* notices. |
| **Quality & Anti-Gaming** | False-Positive Blocks / Retro Payroll Edits | **<3.0%** / **<0.5%** | **Cap-Clustering Telemetry:** alert Legal Ops if hours spike abnormally at 44.5–45.0h (JP) or 7.9h (CA). |
| **Customer Trust** | Employee & Client Admin CSAT + Tier-1 Self-Fix | **≥4.6 / 5.0** · **≥75% self-fix** | Monitor "Alfie confused me" ticket tag (<1%). |
