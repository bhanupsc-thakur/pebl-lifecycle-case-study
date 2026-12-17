# Engineering Architecture, API Contracts & SQL Metrics Appendix
**Companion to:** [`01-case-study-writeup.md`](./01-case-study-writeup.md)  
**Target Audience:** Engineering Leadership, Staff/Principal Engineers, Payroll & AI Platform Teams

---

## 1. The Core Architectural Boundary: LLM vs. Deterministic Rules

In global EOR, **probabilistic reasoning is ideal for unstructured language and documents, and unacceptable for statutory math or legal gating**. Lifecycle Guard enforces a hard architectural boundary:

| Responsibility | **Alfie Agent Layer (LLM + Vision)** | **Deterministic Rules Engine** | **Local HR Specialist (Human-in-the-Loop)** |
| :--- | :--- | :--- | :--- |
| **Input Parsing** | Extracts dates, leave intent, receipt line items, VAT IDs, and exception rationale from natural language / images; strips clinical diagnoses (GDPR Art. 9). | Validates typed schema, currency codes, jurisdiction IDs, and employee contract state. | Reviews ambiguous legal facts or contested employee/client claims. |
| **Rule Computation** | **NEVER** computes overtime multipliers, statutory caps, accrual proration, or tax thresholds. | Evaluates versioned 4-layer precedence rules at exact `effective_date`; computes exact earning/deduction deltas. | Approves discretionary exceptions (e.g., Japan Art. 36 Special Clause, intermittent LOA). |
| **Gating & Enforcement** | Cannot mutate verdicts or bypass `HARD_BLOCK` / `ESCALATE_HR`. | Emits signed `PASS`, `SOFT_WARN`, `HARD_BLOCK`, or `ESCALATE_HR` + immutable audit receipt. | Holds legal override authority with mandatory reason code + audit signature. |
| **Explanation & Coordination** | Translates structured `rule_trace` + legal citations into plain, localized language (50+ languages), nudges before cutoff, and assembles specialist cases / partner packets. | Supplies exact statute IDs, clause URLs, and rule-version hashes cited by Alfie. | Handles bespoke escalations and statutory government filings. |

### Layer 1 AI Evaluation & Hallucination Guardrail Framework *(Implemented in [`evals/`](../evals/) & [CI](../.github/workflows/evals.yml))*
Because Alfie operates in **50+ languages** on legally consequential workflows, Layer 1 requires continuous evaluation alongside the deterministic rules engine's test suite—the gate mechanics are runnable in this repo via `node evals/run_all_evals.mjs` and at [`evals/index.html`](../evals/index.html).

> **Note:** the harness uses synthetic test cases I wrote, and the extraction "predictions" are hand-written stand-ins (no model is called). It demonstrates how each gate is enforced in CI; it is not a measurement on Pebl data. Real numbers come from shadow mode.

- **Offline Golden Extraction Evals (Pre-Deploy Gate — [`alfie-layer1-ai.eval.mjs`](../evals/alfie-layer1-ai.eval.mjs)):** Annotated multilingual fixtures (EN, FR, DE, JA) covering LOA requests, receipts (VAT ID, supplier, line items), and certificates. Launch gate: **field-extraction F1 ≥ 98.5%** and **date exact match ≥ 99.5%**, measured on a labeled set of real Pebl requests (target ≥500).
- **Runtime Explanation-to-Verdict Verifier ([`verifyAlfieExplanation`](../evals/engine.mjs)):** Before any Alfie response renders to a user, a deterministic post-check validates every referenced `verdict`, `rule_pack_version`, OT rate, and currency figure against the rules engine JSON verbatim; falls back to a localized template on any mismatch. Gate: every adversarial test case must be caught.
- **GDPR Art. 9 Medical Privacy Redaction Eval ([`redactMedicalForClientAdmin`](../evals/engine.mjs)):** Gate: **0 diagnostic leaks** into Client Admin payloads across German *eAU*, UK NHS Fit Notes, and maternity certificates.
- **Shadow-Mode Launch-Gate Replay ([`shadow-mode-replay.eval.mjs`](../evals/shadow-mode-replay.eval.mjs)):** In production, compares live advise-mode verdicts with specialist decisions over 2 monthly payroll cycles (Weeks 6–14). The repo version runs 200 synthetic submissions to demo the check, enforcing `≥99.5%` HR agreement, `0.00%` false-pass statutory breaches, `<3.0%` false-positive blocks, `≥70%` CSTR, and cap-clustering anomaly detection.
- **Online Ops Feedback Loop:** Track `specialist_case_edit_rate`, `ticket_reopen_rate`, and `user_thumbs_down_by_locale` across EN, FR, DE, and JA as continuous prompt/eval regression triggers.

---

## 2. System-of-Record Boundaries & 4-Layer Rule Precedence

The deterministic rules engine is **stateless** and never duplicates core employee or payroll master data:
```
[HRIS / Contracts SoR]  ──(classification, jurisdiction, recognized_service_start_date)──┐
[Leave Ledger SoR]      ──(PTO balances, Nov 2026 Leave Forecast, carryover rules)───────┼─► [Rules Engine]
[Versioned Rule Packs]  ──(Statutory, CBA/Entity, Client policies by effective_date)─────┘         │
                                                                                                   ├─► [compliance_audit_receipts] (append-only)
                                                                                                   ├─► [Owned Entities (65): Pebl Payroll Delta API]
                                                                                                   └─► [Partner Entities (120+): Partner Handoff Packet]
```

Every jurisdiction rule is modeled as an **effective-dated, versioned pack** evaluated deterministically across 4 precedence layers:

```
Layer 1: Statutory Law (Country / State / Region)    ──► Immutable legal floor / hard cap
Layer 2: CBA / Pebl Owned-Entity Policy              ──► Sector or entity-specific overrides
Layer 3: Client Company Policy                       ──► Client generosity / approval rules
Layer 4: Employee Contract & Tenure Profile          ──► Classification, workweek, inherited tenure
```

### Deterministic Conflict Resolution Operators
- **Employee Protections & Entitlements** (e.g., PTO days, OT premium %, statutory notice, maternity pay):
  `effective_entitlement = MAX(statutory_floor, cba_floor, client_policy, contract_terms)`
  *(A client policy can NEVER reduce an entitlement below statutory law; invalid configurations are rejected at Policy Setup time.)*
- **Protective Working-Hour & Tax-Free Caps** (e.g., max daily/weekly hours, Japan Art. 36 45h/mo cap, meal tax-free cap):
  `effective_cap = MIN(statutory_cap, cba_cap, client_cap)`
  *(Unless an explicit statutory exemption applies at the contract layer, e.g., France `forfait_jours` 218-day executive agreement or US FLSA Exempt classification.)*
- **Tenure Inheritance (M&A / Contractor-to-EOR Conversions):**
  Statutory eligibility queries evaluate `COALESCE(contract.recognized_service_start_date, contract.pebl_hire_date)` so employees converted onto Pebl don't wrongly lose statutory parental/sick leave tenure.

---

## 3. Compliance Verdict API Contracts (Shared Across Time, LOA & Expenses)

### Example A — Real-Time Timesheet Evaluation (`POST /v1/compliance/evaluate-timesheet`)
**Request:**
```json
{
  "request_id": "ts_2026_12_jp_9821",
  "employee_id": "emp_jp_4409",
  "jurisdiction": "JP-13",
  "pay_period": { "start": "2026-12-01", "end": "2026-12-31" },
  "contract_profile": {
    "classification": "NON_EXEMPT_STANDARD",
    "article_36_enrolled": true,
    "special_clause_months_used_ytd": 2,
    "rolling_2_to_6mo_ot_avg_hours": 52.5,
    "ytd_overtime_hours": 342.0
  },
  "entries": [
    { "date": "2026-12-14", "regular_hours": 8.0, "overtime_hours": 3.0, "night_hours": 0.5, "is_public_holiday": false },
    { "date": "2026-12-15", "regular_hours": 8.0, "overtime_hours": 4.0, "night_hours": 1.0, "is_public_holiday": false }
  ],
  "mtd_prior_overtime_hours": 40.0
}
```

**Response (Deterministic Engine Output — Including Multi-Window Japan Art. 36 Caps):**
```json
{
  "verdict": "HARD_BLOCK",
  "routing": "SPECIALIST_REVIEW",
  "rule_pack_version": "JP-LSA-2026.2",
  "effective_date": "2026-12-15",
  "audit_receipt_hash": "sha256:9f84c2b1e7a04d...",
  "accumulators": {
    "mtd_overtime_hours": 47.0,
    "monthly_standard_cap": 45.0,
    "over_60h_50pct_premium_active": false,
    "monthly_special_clause_hard_cap": 99.9,
    "rolling_2_to_6mo_avg_hours": 53.8,
    "rolling_2_to_6mo_avg_cap": 80.0,
    "annual_overtime_ytd": 349.0,
    "annual_special_clause_cap": 720.0,
    "special_clause_months_used_ytd": 2,
    "special_clause_months_max_ytd": 6
  },
  "violations": [
    {
      "code": "JP_ART36_MONTHLY_STD_EXCEEDED",
      "severity": "HARD_BLOCK",
      "statute": "Japan Labor Standards Act, Article 36 (Saburoku Agreement)",
      "detail": "Monthly overtime (47.0h) exceeds the 45.0h standard cap by 2.0h. Invoking the Special Clause consumes 1 of 6 allowed months/year (still safely within <100h/mo, ≤80h 2–6mo avg, and ≤720h/yr statutory hard ceilings) and requires Client Admin + Pebl Local HR authorization.",
      "remediation_options": ["ADJUST_HOURS_BELOW_45", "REQUEST_SPECIAL_CLAUSE_INVOCATION"]
    }
  ],
  "payroll_preview": {
    "currency": "JPY",
    "lines": [
      { "earning_code": "OT_STD_125", "hours": 7.0, "rate_multiplier": 1.25, "estimated_amount": 39375 },
      { "earning_code": "NIGHT_PREM_025", "hours": 1.5, "rate_multiplier": 0.25, "estimated_amount": 1688 }
    ]
  }
}
```

### Example B — Unified Audit Receipt Schema (Shared by Time, LOA & Expenses)
Every compliance evaluation writes an immutable, append-only record to `compliance_audit_receipts`:
- `receipt_id` (UUIDv7) · `entity_type` (`TIMESHEET | LOA | EXPENSE`) · `entity_id`
- `rule_pack_version` (immutable semantic tag + git SHA of rule DSL)
- `precedence_trace` (JSON array of applied Statutory, Entity/CBA, Client, Contract nodes)
- `verdict` (`PASS | SOFT_WARN_ACK | HARD_BLOCK | ESCALATE_HR`)
- `payroll_idempotency_key` (prevents duplicate payroll writes on retries)
- `human_override` (nullable: `actor_id`, `role`, `reason_code`, `signed_at`)

---

## 4. Payroll Handoff State Machine, Cutoff SLA & Critical Edge Cases

```
[DRAFT] ──(live edit)──► [PREFLIGHT_EVAL]
                             ├── HARD_BLOCK ────────────► [INLINE_SELF_FIX] ──► (re-eval)
                             │                        └─► [EXCEPTION_REQUEST] ─► [SPECIALIST_QUEUE]
                             ├── PASS / SOFT_WARN_ACK ──► [MANAGER_QUEUE]
                             │                                ├─(approve)─────────► [PAYROLL_READY]
                             │                                └─(no response SLA)─► [T-72h Nudge → T-24h Backup Admin → Cutoff Base-Pay Lock]
                             └── ESCALATE_HR (e.g., LOA) ─► [SPECIALIST_QUEUE]
                                                                └─(sign-off)──────► [PAYROLL_READY]
                                                                                         │
                                                                             (payroll cutoff lock)
                                                                                         ▼
                                                                                  [PAYROLL_LOCKED]
                                                                                         │
                                                                       (approved post-lock edit ONLY)
                                                                                         ▼
                                                                          [RETRO_DELTA_EMITTED → Next Cycle]
```

### Payroll Cutoff SLA & Manager Non-Response Protection
- **`T-72h` Before Cutoff:** Alfie sends a contextual Slack/Teams/Email digest to Client Admin with 1-click **"Approve checked items"** action.
- **`T-24h` Before Cutoff:** Unacted items automatically escalate to the designated **Backup Client Admin** (configured per client entity).
- **At Cutoff Lock (Base Pay Always On Time):** If a manager still hasn't approved an overtime/exception item, Pebl **pays verified standard base salary on time**. Unapproved overtime carries over into the next payroll cycle as a `retro_adjustment_delta` **only where local pay-timing law allows**; in jurisdictions that require overtime to be paid on the current cycle, the item escalates to a local specialist *before* cutoff.

### Five High-Risk Edge Cases Engineered Upfront
1. **Retroactive Edits After Payroll Lock:** Closed payroll records are strictly immutable. Any post-lock timesheet or LOA revision evaluates both `old_snapshot` and `new_snapshot` under the *original* `effective_date` rule pack, emitting a signed `retro_adjustment_delta` into the next open payroll cycle.
2. **Mid-Period Classification or Location Change:** Time entries are evaluated per-day (then aggregated per statutory window), slicing intervals automatically when an employee transitions exempt↔non-exempt or relocates jurisdictions mid-month.
3. **Cross-Midnight Shifts & Sub-National Holidays:** Shifts crossing 00:00 split minutes across calendar dates in the employee's statutory jurisdiction timezone, applying exact regional holiday tables (e.g., Germany *Bundesland*, Canada provincial, US state).
4. **Cross-Module Conflict Guard (Phase 3):** Flags overlap between logged work hours and approved statutory LOA (e.g., working during mandatory German *Mutterschutz* or UK sick leave invalidates social-security reimbursement).
5. **Fail-Safe Degradation:** Unmapped country rules, ambiguous CBA overrides, or rules-engine latency/outage **never default to `PASS`**—requests gracefully fail safe to `SPECIALIST_REVIEW` with full context preserved.

---

## 5. Scaling to 185+ Countries Without an Engineering Bottleneck: Legal-Ops Rule DSL

A key Engineering & Legal concern is *"Do engineers have to code 185 labor laws and patch them every January when statutory caps change?"*
- **Solution (Phase 2):** Declarative **YAML/JSON Rule Packs** authored by Legal Ops via a gated **Rule Studio** with:
  1. **Mandatory Golden Test Fixtures:** Every statutory rule PR requires ≥25 positive/negative/boundary test cases (e.g., France 35.0h, 35.5h, 43.0h, 43.5h, 48.0h, 48.5h, *forfait jours*). CI blocks publish if any golden fixture fails.
  2. **Effective-Date Scheduling:** Annual statutory updates (e.g., Jan 1 HMRC mileage or German minimum wage/per-diem updates) are pre-authored and scheduled with `effective_from`, eliminating New Year's emergency deploys.
  3. **Shadow-Mode Replay Before Promotion:** Any rule pack update automatically replays against the prior 30 days of anonymized submissions in that country to surface unexpected verdict shifts before going live.

---

## 6. SQL Instrumentation & Success Metric Queries

### Query 1: Compliant Straight-Through Rate (North Star) by Launch Market
```sql
WITH lifecycle_finalized AS (
  SELECT
    s.submission_id,
    s.module,                  -- 'TIME', 'LOA', 'EXPENSE'
    s.country_code,
    s.submitted_at,
    s.payroll_ready_at,
    COALESCE(hr.hr_touch_count, 0) AS hr_touches,
    COALESCE(rd.retro_count, 0)    AS retro_adjustments,
    COALESCE(cb.breach_count, 0)   AS compliance_breaches
  FROM lifecycle_submissions s
  LEFT JOIN (
    SELECT submission_id, COUNT(*) AS hr_touch_count
    FROM ops_audit_events
    WHERE actor_role = 'LOCAL_HR_SPECIALIST'
    GROUP BY 1
  ) hr ON hr.submission_id = s.submission_id
  LEFT JOIN (
    SELECT original_submission_id, COUNT(*) AS retro_count
    FROM payroll_retro_deltas
    WHERE reason_category = 'COMPLIANCE_OR_CALC_ERROR'
    GROUP BY 1
  ) rd ON rd.original_submission_id = s.submission_id
  LEFT JOIN (
    SELECT submission_id, COUNT(*) AS breach_count
    FROM compliance_breach_incidents
    GROUP BY 1
  ) cb ON cb.submission_id = s.submission_id
  WHERE s.status = 'PAYROLL_LOCKED'
    AND s.submitted_at >= CURRENT_DATE - INTERVAL '30 days'
)
SELECT
  country_code,
  module,
  COUNT(*) AS total_submissions,
  ROUND(100.0 * AVG(CASE WHEN hr_touches = 0 AND retro_adjustments = 0 AND compliance_breaches = 0 THEN 1 ELSE 0 END), 2) AS cstr_pct,
  ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY EXTRACT(EPOCH FROM (payroll_ready_at - submitted_at)) / 3600.0), 2) AS median_hours_to_approval,
  SUM(compliance_breaches) AS total_breaches
FROM lifecycle_finalized
WHERE country_code IN ('US', 'FR', 'JP', 'DE', 'GB', 'CA')
GROUP BY 1, 2
ORDER BY total_submissions DESC;
```

### Query 2: Pre-MVP Discovery Audit — Identifying the Top Pareto Countries by HR Touch Hours
```sql
SELECT
  e.country_code,
  t.category,                                  -- 'TIME_OT', 'LOA_STATUTORY', 'EXPENSE_TAX'
  COUNT(DISTINCT t.ticket_id)                  AS ticket_volume_90d,
  ROUND(SUM(t.agent_handle_minutes) / 60.0, 1) AS hr_hours_spent_90d,
  ROUND(100.0 * SUM(t.agent_handle_minutes) / SUM(SUM(t.agent_handle_minutes)) OVER (), 2) AS pct_of_total_hr_effort
FROM support_tickets t
JOIN supported_employees e ON e.employee_id = t.employee_id
WHERE t.created_at >= CURRENT_DATE - INTERVAL '90 days'
  AND t.category IN ('TIME_OT', 'LOA_STATUTORY', 'EXPENSE_TAX')
GROUP BY 1, 2
ORDER BY hr_hours_spent_90d DESC
LIMIT 20;
```
