# Local HR Touch Map, Agent Scope & Pebl Context Cheat Sheet

Companion prep doc for the 30-minute cross-functional panel (Product, Engineering, Design). Keeps three things in one place: (1) what Pebl does and its core customer use cases, (2) the full map of manual Local HR touches across Time, Leave and Expenses, and (3) what the AI agent actually does vs. deterministic rules vs. humans—and how we judge whether the agent succeeded.

---

## 1. Pebl in 60 Seconds (Company & Customer Use Cases)

**Pebl** (formerly Velocity Global, founded 2014, rebranded September 2025) is an AI-first global Employer of Record (EOR) covering **185+ countries** through **65 owned local entities** and **120+ in-country partners**, backed by **200+ local HR and legal specialists** and **Alfie**, its embedded workforce agent.

- **How EOR works:** Pebl becomes the **legal employer on paper** (contract, local payroll in 120+ currencies, tax withholding, statutory benefits and labor-law compliance), while the **client company** manages day-to-day work. Base pricing starts around **$399/employee/month** plus local salary and statutory burden.
- **Six main customer use cases:**
  1. **Hiring niche global talent without setting up local entities** (e.g., Materialize, Discord, PruTech, Rancho BioSciences).
  2. **Fast cross-border M&A integration** — Pebl has guided 160+ M&A deals (e.g., HMD Global onboarded hundreds of employees across 50+ countries in under 2 weeks). *Key tie-in to Time/Leave:* acquired staff inherit prior years of service (tenure), which drives statutory leave eligibility and PTO accruals.
  3. **Contractor-to-employee conversion** — moving overseas contractors onto full-time EOR employment to eliminate misclassification risk (e.g., Array).
  4. **Testing new markets or exiting cleanly** — hiring in a new country before incorporating, or keeping key local staff on Pebl's EOR when winding down a local entity (e.g., Hello Yellow).
  5. **Employee relocation & global immigration** — retaining staff who move abroad via EOR + visa sponsorship (e.g., Attentive).
  6. **Post-onboarding day-to-day operations *(this role's domain)*** — weekly/monthly time tracking, PTO/leave, payroll, pay slips and expenses after Day 1.

---

## 2. Map of 32 Manual Local HR Touches (and How Each Changes)

Every manual touch falls into four outcomes:
- **Auto-clear (0 HR touches):** pure rule check, calculation or system sync handled by the deterministic rules engine.
- **Self-fix before submit (0 HR touches):** caught inline while the employee or manager is submitting, before it ever becomes an HR ticket.
- **Prepared case (compressed ~30–45 min → ~3–5 min):** legal sign-off stays with Local HR, but Alfie + the rules engine pre-assemble verified docs, rules, deadlines and payroll adjustments.
- **Keep with specialist:** contested, discretionary or high-liability legal decisions where Pebl must keep a human in charge.

### Time & Attendance (10 touches)
| # | Manual HR Touch Today | Outcome |
| :- | :--- | :--- |
| T1 | Eyeballing routine clean 35h/40h timesheets pre-payroll | **Auto-clear** |
| T2 | Checking contract classification (US FLSA exempt vs. non-exempt; France 35h vs. *forfait jours*) | **Auto-clear** (read from HRIS/contracts) |
| T3 | Splitting overtime brackets (FR 25%/50%, JP >60h 50%, CA daily >8h 1.5x / >12h 2x & 7th day) | **Auto-clear** (rules engine) |
| T4 | Post-month cleanup of statutory cap breaches (JP Art. 36 45h/mo, 80h avg, 720h/yr; FR 10h/d, 48h/wk) | **Self-fix before submit** + **Prepared case** (Special Clause) |
| T5 | Checking regional public holidays (e.g., Bavaria vs. Berlin, JP statutory rest day +35%) & midnight splits | **Auto-clear** (work-location calendar) |
| T6 | Chasing CA meal-break attestations (§226.7) or FR *forfait jours* 11h/35h rest attestations | **Self-fix before submit** (inline prompt) |
| T7 | Manually emailing unresponsive client admins before monthly payroll cutoff | **Auto-clear** (72h/24h reminders + cutoff policy) |
| T8 | Recalculating late timesheet corrections after payroll locks | **Auto-clear** (dated adjustment on next run) |
| T9 | Auditing CSV/Harvest/Jira/Workday exports from external time trackers | **Auto-clear** (same engine via API) |
| T10 | Disputed hours, suspected under-reporting, or unmapped collective agreements | **Keep with specialist** (flagged via cap-bunching alerts) |

### Leave of Absence & Time Off (10 touches)
| # | Manual HR Touch Today | Outcome |
| :- | :--- | :--- |
| L1 | Routine PTO balance, accrual and carryover questions | **Auto-clear** (builds on Nov 2026 Leave Forecasting) |
| L2 | Checking statutory tenure eligibility (incl. M&A / contractor-conversion inherited service dates) | **Auto-clear** (`recognized_service_start_date`) |
| L3 | Explaining country statutory leave windows & notice deadlines (DE *Mutterschutz*, FR paternity, UK SSP) | **Self-fix / Auto-clear** (Alfie intake → rule timeline) |
| L4 | Chasing missing or illegible medical/birth certificates (UK fit note >7d, German *eAU*, delivery cert) | **Self-fix before submit** (upload completeness check) |
| L5 | Scrubbing clinical diagnoses from medical notes before informing client admins (GDPR Art. 9) | **Auto-clear** (automated redaction; HR-only doc access) |
| L6 | Calculating employer top-up vs. state/insurer pay split (DE *Krankengeld* >6 wks, €13/day *Mutterschaftsgeld*, UK SSP) | **Prepared case** (deterministic pay-split schedule) |
| L7 | Applying PTO accrual during LOA & sending employer expiry reminders (German BAG/CJEU case law on BUrlG §7) | **Auto-clear** (scheduled reminder + audit log) |
| L8 | Adjusting PTO deductions when requested vacation overlaps a local/regional public holiday | **Auto-clear** (auto-subtract regional holidays) |
| L9 | Statutory government / insurer filings (German U2, French DSN, UK HMRC RTI) | **Prepared case + Keep sign-off** |
| L10 | Phased return-to-work, disability accommodations, or contested leave denials / protected terminations | **Keep with specialist** |

### Expense Management — Phase 2 on Same Engine (8 touches)
| # | Manual HR / Ops Touch Today | Outcome |
| :- | :--- | :--- |
| E1 | Rejecting blurry photos or non-itemized card slips days after submission | **Self-fix before submit** (OCR check at upload) |
| E2 | Checking VAT/GST invoice rules (DE full VAT invoice >€250 + hospitality attendees; JP Qualified Invoice `T`-ID) | **Self-fix / Auto-clear** |
| E3 | Enforcing local meal/per-diem tax-free ceilings and splitting taxable excess | **Auto-clear** |
| E4 | Computing statutory mileage & annual tier shifts (UK HMRC 45p/25p at 10k mi, IRS, DE €0.30/km) | **Auto-clear** |
| E5 | Checking transaction-date FX conversion rates on foreign receipts | **Auto-clear** |
| E6 | Coding non-deductible expenses or stipends as taxable payroll benefits vs. tax-free reimbursement | **Auto-clear / Prepared case** |
| E7 | Catching duplicate claims, split receipts or out-of-policy spend | **Prepared case** (anomaly flags) |
| E8 | Flagging extended foreign travel tax-residency risk & answering local tax audits | **Prepared case + Keep with specialist** |

### Cross-Cutting EOR Ops (4 touches)
| # | Manual HR Touch Today | Outcome |
| :- | :--- | :--- |
| X1 | Catching work logged during active statutory leave (e.g., DE *Mutterschutz* or UK sick leave) | **Auto-clear** (Phase 3 cross-module check) |
| X2 | Reformatting emails/spreadsheets for third-party in-country partners (120+ partner countries) | **Prepared case** (standardized partner packet) |
| X3 | Manual pre-payroll spreadsheet reconciliation across Time, Leave and Expenses | **Auto-clear** (idempotent payroll delta ledger) |
| X4 | Fixing client policies set below local minimums & patching annual Jan/Apr statutory rate updates | **Auto-clear / Prepared case** (floor-enforced policy setup + Legal Ops rule packs) |

**Takeaway:** Across 32 touches, ~18 can auto-clear, ~6 shift left to inline self-fix, ~5 compress into a prepared case/partner packet, and ~3 intentionally stay human.

---

## 3. What the AI Agent Actually Does (Why Not Just Forms + Rules?)

If deterministic rules make the compliance call and humans handle legal judgment, **the agent's job is the messy, unstructured middle** where forms alone break down and create HR tickets:

1. **Messy intake → structured request:** Turns plain language in 50+ languages (*"My baby is due in August in Berlin"*) into a valid leave/exception request using contract and tenure context.
2. **Multimodal document triage at upload:** Reads receipts and medical/birth certificates on the spot, catches missing fields (e.g., VAT ID above €250, missing fit-note dates) before submit, and strips clinical diagnoses before client admins see the record.
3. **Plain-language explanation & 1-click remediation:** Translates rigid rule codes into clear local guidance for both the employee and their manager, paired with safe 1-click fixes (adjust hours, request a special clause, send a holiday-expiry reminder).
4. **Deadline chasing & handoff coordination:** Nudges managers in Slack/Teams before payroll cutoff, escalates to backup admins at 24h, and keeps base pay moving.
5. **Prepared cases & partner packets:** Compiles contract terms, verified docs, rule citations, filing deadlines and pay splits into a single specialist case (or partner packet in 120+ partner countries) so specialists spend minutes deciding instead of hunting for context.

### What Success Looks Like for the Agent Specifically
Beyond business outcomes (**−60% specialist touches**, **<6h timesheet / <24h leave approval**, **0 compliance breaches**):
- **End-to-end resolution without a ticket** — paired with **CSAT (≥4.6/5)** and **ticket-reopen / repeat-contact rate** so we catch **"bad deflection"** (users giving up instead of getting solved).
- **Pre-submit self-fix rate (≥75%)** — when Alfie flags an issue at entry, the user fixes it cleanly without opening a ticket.
- **Extraction & privacy accuracy** — target **F1 ≥ 98.5%**, **date exact match ≥ 99.5%** on real Pebl requests, and **0 medical-diagnosis leaks** to client admins.
- **Faithfulness to the rules engine (100%)** — verified before display so Alfie never contradicts the engine's verdict, rule version or pay math.
- **Specialist case acceptance rate (≥90%)** — local specialists approve Alfie's prepared case without having to re-do research or chase missing documents.
