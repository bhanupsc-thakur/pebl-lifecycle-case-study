# Cross-Functional Panel Q&A Battlecard ("Why" & "What If" Prep)

> **Golden Panel Rule (from your brief):** It is *great* to say *"I don't know yet—here's the exact data or experiment I'd run in Week 1 to find out."* Cross-functional leaders test intellectual honesty, systems thinking, and trade-off rigor—not omniscient guesswork.

---

## A. Product Leadership Questions (Strategy, Prioritization & Metrics)

### Q1. *Why start with Time & LOA instead of Expenses—or why not ship all three together as one unified "Alfie Lifecycle Agent"?*
**Answer:**
- **Risk & Blast Radius:** Overtime breaches (Japan Art. 36 criminal/administrative exposure, France 35h statutory premiums, CA Labor Code PAGA lawsuits) and mismanaged statutory LOA (job protection & employer/state pay splits) are **existential legal risks** for Pebl as legal employer and directly block monthly payroll cutoffs. Expense tax errors are usually financially recoverable in the next cycle (reclassifying as taxable benefit).
- **Signal in Pebl's Own Data:** Alfie already deflects 98.2% of pre-hire compliance queries and 83.5% of general tickets, yet time-off tickets dropped only 18% despite Leave Forecasting shipping in Nov 2026. That proves our highest-leverage gap is turning Time & Leave from *informational advice* into *compliant execution*.
- **Platform Reuse:** Building the shared **Policy Graph + Compliance Verdict API + Immutable Audit Trail** for Time & LOA in Phase 1 means **Expenses plugs into the exact same rail in Phase 2** (adding only receipt OCR + VAT/per-diem rules) without re-architecting.
- **If challenged ("What if Week-1 ticket data shows Expenses is 60% of HR hours?"):** *"Great question—that's explicitly Assumption A1 in my Week-1 discovery audit. If 90-day HR touch-hour data shows Expenses actually dwarfs Time/LOA in specialist hours AND payroll delays, I'd swap Phase 1/Phase 2 sequencing while keeping the exact same deterministic Compliance Gate architecture."*

### Q2. *Pebl operates in 185+ countries. Doesn't launching in only 6 markets make this look narrow or hard to sell to enterprise customers?*
**Answer:**
- Enterprise customers judge EOR platforms on **zero-error execution in their largest, hardest markets first**—not shallow AI checklists that fail in France, Germany, or Japan.
- Those 6 markets (**US, UK, Germany, France, Japan, Canada**) aren't random; they deliberately cover **4 completely different statutory archetypes** (daily/weekly OT + exempt split, strict 35h workweek + RTT, agreement-capped monthly/annual OT, and split-payer statutory leave). Solving those 4 archetypes proves our Policy Graph schema generalizes cleanly.
- Meanwhile, the other 179 countries are **not ignored**: they immediately benefit from our **Tiered Coverage Model** (Tier 3 gets Alfie guided checklists + structured HR Evidence Dossiers) while our Legal-Ops Rule DSL scales deterministic Tier-1 coverage from 6 → 20+ markets (~85% of EOR headcount) in Q2–Q3.

### Q3. *What if Client Admins push back and say "Our company has Unlimited PTO / flexible hours—why is Pebl blocking my employee's timesheet?"*
**Answer:**
- That's the exact EOR tension: a US-headquartered client admin thinks *"flexible hours"*, while Pebl—as the **legal employer in France or Japan**—holds the legal liability if an hourly/non-exempt employee exceeds 45h/mo under Article 36 or skips statutory rest periods.
- Our UX handles this via **Glass-Box Trust**: instead of a generic red error, Alfie explains in plain English to both the employee and US manager *why* the rule applies (citing the exact local statute + Pebl's legal obligation), distinguishes **Client Policy** vs. **Statutory Floor**, and offers compliant paths forward (e.g., *Adjust hours* or *Invoke Art. 36 Special Clause with 1-click audit trail*). It turns friction into proof of why they pay Pebl $399+/mo!

### Q4. *How do you know reducing HR manual touches won't just shift hidden work onto Client Admins or cause silent compliance errors?*
**Answer:**
- Two explicit **counter-metrics** protect against both failure modes:
  1. **Client Admin Time-to-Approve & CSAT** (if we dump complexity on managers, approval time rises and CSAT drops; our Tier-0 Batch Approve actually *cuts* manager effort).
  2. **Compliance Breach Rate (0.00% hard gate) + Retroactive Payroll Adjustment Rate (<0.5%) + False-Positive Block Rate (<3%)**, validated via **2 full payroll cycles in Shadow Mode** (`≥99.5%` HR agreement, `0.00%` false-pass) *before* turning on auto-approval.

### Q5. *How does this improve Pebl's commercial positioning vs. Deel, Remote, and Oyster?*
**Answer:**
- Competitors sell either low-cost EOR with weak local compliance or bolt-on AI chatbots. Pebl's #1 G2 differentiation is **compliance authority backed by 65 owned entities & 200+ specialists**.
- Turning that institutional knowledge into a **deterministic, explainable Compliance OS inside Alfie** creates a compounding moat: every country rule pack encoded permanently lowers cost-to-serve per employee (expanding gross margin) while giving enterprise buyers audit-ready compliance receipts competitors' thin LLM wrappers can't match.

---

## B. Engineering Leadership Questions (Architecture, AI Reliability & Scale)

### Q6. *Why not just fine-tune or RAG-ground a frontier LLM with country labor laws? Why invest in a deterministic Policy Graph?*
**Answer:**
- Even a 99% accurate LLM is catastrophic in payroll/labor law: across 100,000 monthly timesheets, 1% error = **1,000 illegal paychecks every single month**. Worse, LLMs fail non-deterministically on boundary arithmetic (e.g., CA 7th-consecutive-day double time, leap-year accrual proration, cross-midnight holiday splits) and cannot produce reproducible audit trails for labor inspectors.
- By constraining Alfie (LLM) strictly to **unstructured intake, OCR extraction, and localized explanation**, and delegating every calculation and gate to a **versioned deterministic engine with golden regression fixtures**, we get the speed/delight of AI *and* the 100% reproducibility required for financial & legal systems.

### Q7. *How do we prevent Engineering from becoming a bottleneck every time France, Germany, or California updates a labor law?*
**Answer:**
- In MVP (6 markets), Engineering co-designs the Policy Graph primitives with Legal Ops so the schema is rock-solid.
- In Phase 2, rules live as **declarative, versioned YAML/JSON Rule Packs** authored by Legal Ops in a controlled Rule Studio—gated by three automated safety nets:
  1. **Mandatory Golden Test Suite** (boundary fixtures that must pass 100% before merge).
  2. **Effective-Date Scheduling** (changes authored weeks early, auto-activating on Jan 1 / April 1).
  3. **Automated 30-Day Shadow Replay** showing exact diff in verdicts on historical data before promotion.

### Q8. *What happens if an employee edits a timesheet or submits a late medical certificate AFTER payroll cutoff locks?*
**Answer:**
- **Closed payroll periods are never mutated.** An approved post-lock edit triggers a deterministic re-evaluation of both the locked snapshot and the revised snapshot using the *exact rule pack version active on the original `effective_date`*.
- The engine emits an immutable, idempotent **`payroll_retro_delta`** (e.g., `+2.0h FR_OT_125`) queued for the next open payroll cycle, preserving full accounting & audit lineage.

### Q9. *What about Collective Bargaining Agreements (CBAs) in France (*Syntec*) or Germany (*Tarifvertrag*), or M&A tenure inheritance?*
**Answer:**
- That's why our Policy Graph has **4 explicit tiers** (`Statutory → CBA/Entity → Client → Employee Contract`) rather than just Country + Client.
- In MVP, standard owned-entity CBAs (e.g., Pebl France entity's default CBA) live at Tier 2. Non-standard client-negotiated CBAs or unmapped edge cases carry an explicit `requires_hr_review = true` flag so they **fail safe to Tier-2 Local HR Escalation** rather than applying wrong defaults.
- For M&A / contractor conversions, statutory leave eligibility queries `recognized_service_start_date` (inherited tenure) rather than just `pebl_hire_date`.

### Q10. *What if the Compliance Engine has high latency or goes down right before payroll cutoff?*
**Answer:**
- Real-time timesheet pre-flight checks target `<200ms` p95 by caching immutable compiled country rule packs in memory (zero DB joins per cell edit).
- If the engine is unreachable or throws an unhandled rule exception, the system **fails safe**: employees can still save & submit their hours (never blocking data entry), and the submission routes automatically to `TIER_2_HR_ESCALATION` with a `FALLBACK_UNVERIFIED` tag—guaranteeing zero silent compliance bypasses.

---

## C. Design Leadership Questions (UX, Trust & Cross-Persona Experience)

### Q11. *Doesn't adding compliance warnings and hard blocks inside a timesheet make the product feel punitive or bureaucratic to employees?*
**Answer:**
- Only if it happens *after* submission (rejection emails 5 days later) or uses robotic legalese ("Error 403: Art. 36 breach").
- Our Design principle is **"Prevent, Don't Police" + "Glass-Box Trust"**:
  - Catch thresholds gently *as they type* with a visual progress bar (like a fuel gauge, not a stop sign).
  - Frame alerts around **protecting the employee** (*"Japanese labor law protects your rest hours at 45h/mo overtime—here are your two options"*).
  - Show a live **Estimated Pay Preview** so employees see the *upside* (e.g., *"Your 3 extra hours earn a 25% statutory premium = +€98.40"*).
  - Always include a calm human escape hatch: **"Unsure? Ask a Pebl Local Specialist"**—which passes full context so they never repeat themselves.

### Q12. *How do you keep one UI coherent across 3 very different personas (Employee, Client Admin, Local HR Specialist) without cluttering the screen?*
**Answer:**
- We use **Progressive Disclosure tailored to each job-to-be-done**:
  - **Supported Employee** sees: clean input + simple status bar + optional *"Why?"* drawer (never raw JSON or policy inheritance trees).
  - **Client Admin / Manager** sees: **Signal over Noise**—clean Tier-0 items collapse into a 1-click **"Batch Approve Verified"** card, while only Tier-1/2 exceptions expand with plain-English risk & cost impact.
  - **Local HR Specialist** sees: dense, high-velocity **Evidence Dossier** (pre-verified docs, statutory rule diff, filing deadlines, 1-click Payroll Sync) with zero Tier-0 clutter.

### Q13. *Why embed Alfie inline in the workflow AND in the sidebar instead of making this a chat-first experience?*
**Answer:**
- Different lifecycle jobs have different optimal modalities:
  - **Structured repetitive input (weekly timesheets, batch approvals)** is 5x faster in a **direct-manipulation UI** with inline Alfie guardrails than back-and-forth chat.
  - **Ambiguous, infrequent life events (Statutory LOA — "My baby is due in August in Berlin" or "I broke my wrist skiing")** are *dramatically* better started in **conversational Alfie**, which translates fuzzy human situations into a structured, visual timeline & checklist!
- This matches Pebl's own CEO vision (June 2026): *"The next phase of enterprise AI will be defined less by conversational interfaces and more by measurable operational outcomes."*

---

## D. Legal, HR Operations & "I Don't Know, Here's How I'd Find Out" Scenarios

### Q14. *What if Local HR Specialists don't trust the AI and keep manually double-checking every Tier-0 submission anyway?*
**Answer:**
- Trust is earned through **earned autonomy**, not top-down mandate:
  1. **Co-design golden test cases** with Local HR leads from Day 1—they sign off on the exact rule pack logic for their country.
  2. **2-Cycle Shadow Mode:** Specialists see the engine's predictions alongside their own decisions for 2 full payroll cycles until they witness ≥99.5% agreement & 0.00% false-pass firsthand.
  3. **Graduated Rollout:** Start by auto-clearing only the simplest 40% (exact standard 35h/40h weeks with 0 OT), then expand to tiered OT once specialists experience the time savings and audit accuracy.

### Q15. *What if an employee lies about hours worked (e.g., works 50h in Japan but logs 44h to avoid triggering the Art. 36 warning)?*
**Answer:**
- Brilliant *"what if"*—that's the classic **Goodhart's Law / gaming risk** in hard-blocked compliance tools!
- Mitigations:
  1. **Design mitigation:** Never frame warnings as "you're in trouble"—make requesting a legitimate Special Clause exception fast and frictionless (2 clicks) so employees don't feel pressured to under-report.
  2. **Detection metric:** Track **"Clustering Just Below Cap"** (e.g., sudden spike of employees logging exactly `44.5h–45.0h` in Japan or `7.9h` in California) as a compliance telemetry signal for Legal Ops & Client Admins!
  3. **Honest gap:** *"I don't know Pebl's exact current under-reporting incidence across Japan or France—in Week 2 I'd pull historical timesheet hour distributions right below statutory caps to establish a baseline before launch."*

### Q16. *"How many Local HR Specialists do we actually have per country, and what's our exact cost per manual touch today?"*
**Answer (Model Intellectual Honesty!):**
- *"I don't know Pebl's internal headcount allocation by country or exact loaded cost per ticket—publicly we know Pebl has 200+ legal/HR specialists across 185+ countries and 65 owned entities. In my first week, I'd partner with HR Ops & Finance to pull 90-day Zendesk/internal-queue handle times by country and workflow, pair that with fully-loaded specialist hourly cost, and turn my directional 60% touch-reduction model into an exact ROI & gross-margin forecast before locking Q1 scope."*

### Q17. *"What if a client uses an external time tracker (Harvest, Jira, Workday, Rippling) and refuses to use Pebl's native timesheet UI?"*
**Answer:**
- Because **Layer 2 (Policy Graph + Compliance Verdict API)** is cleanly decoupled from Pebl's UI, external timesheets ingested via **Pebl API / Integrations** run through the **exact same deterministic Compliance Gate** before payroll lock!
- Any violation flags back to the Client Admin + Employee in Pebl/Slack before payroll cutoff—making our Compliance Engine a **platform moat**, not just a front-end widget.

### Q18. *"What happens with data privacy (GDPR, employee medical certificates for sick/maternity leave) when Alfie processes LOA documents?"*
**Answer:**
- Health/medical documents are **Special Category Data under GDPR Art. 9**—huge EOR compliance priority:
  1. Zero-retention / no-model-training enterprise AI endpoints hosted in compliant regions (matching Pebl's existing Alfie privacy architecture).
  2. **Minimum-Necessary Extraction:** For sick notes (e.g., German *AU* or UK Fit Note), Alfie extracts *only* statutory payroll fields (`start_date`, `end_date`, `issuer_present`, `fit_for_work_status`)—**redacting/stripping diagnostic medical details** before Client Admins ever see the record! Only authorized Local HR Specialists view raw medical certificates with RBAC + access audit logging.

---

## E. Pebl-Specific Insider Questions (Hiring Manager Deep Probes)

### Q19. *"Our team just shipped Leave Forecasting (Nov 2026) and basic Alfie time-off actions—why didn't that already solve this?"*
**Answer:**
- Those launches were the exact right foundation—they solved *visibility* ("how many PTO days do I have left and when do they expire?") and *simple PTO submission*, which explains why time-off tickets dropped 18%.
- **The remaining 82% of lifecycle tickets & manual HR effort live in statutory enforcement and payroll handoff:** overtime caps & tiers (France 35h/*forfait jours*, Japan Art. 36, CA daily OT), statutory LOA medical verification + Employer/State pay splits, statutory PTO forfeiture rules (like Germany *BUrlG* §7(3) requiring formal written employer notice before expiry), and VAT-compliant expenses.
- **Alfie Lifecycle Guard extends—never rebuilds—Leave Forecasting and the Dec 2026 Ask Alfie sidebar**, connecting them to a deterministic Policy Graph and Payroll Delta rail.

### Q20. *"What happens when a US Client Admin goes on vacation and ignores a Tokyo or Paris timesheet right before monthly payroll cutoff?"*
**Answer:**
- Never punish the employee by withholding base pay because a manager didn't click Approve!
- We enforce a **3-Stage Payroll Cutoff Escalation Ladder**:
  1. **`T-72h`:** Alfie sends a Slack/Teams/Email digest with 1-click **"Approve Verified Batch"**.
  2. **`T-24h`:** Unacted items automatically escalate to the client's designated **Backup Approver**.
  3. **At Cutoff Lock:** Pebl automatically **pays verified standard base hours on time**, while unapproved OT premiums or exception adjustments defer cleanly into the next payroll cycle as signed **`retro_adjustment_deltas`** once approved.

### Q21. *"Pebl has 65 owned entities and 120+ in-country partner (ICP) markets. Doesn't your automation only work for owned entities?"*
**Answer:**
- Yes—and naming that distinction upfront is critical!
  - **65 Owned Entities (Tier 1 & Tier 2):** Pebl controls the legal entity and payroll engine → full deterministic Policy Graph + **Tier-0 Straight-Through Processing** straight into Pebl Payroll.
  - **120+ Partner / ICP Markets (Tier 3):** In-country partners control local payroll cutoffs and statutory filings, so pretending we have deterministic API write-access everywhere would be naive. Instead, Alfie runs localized guided intake & document completeness checks and outputs a standardized **ICP Handoff Packet**—cutting email back-and-forth with local partners by ~50% while preserving local legal sign-off.

### Q22. *"How do you evaluate Alfie's LLM outputs so it never tells a French or Japanese employee something that contradicts the deterministic rules?"*
**Answer:**
- Three concrete AI eval layers (not just "prompt engineering"):
  1. **Offline Golden Extraction Evals:** 500+ multilingual test cases for leave intent, date extraction, and receipt VAT OCR (`F1 ≥ 98.5%`, date exact match `≥ 99.5%`).
  2. **Runtime Deterministic Explanation-to-Verdict Verifier:** Every Alfie response is checked programmatically against the `PolicyGraphService` JSON output (`verdict`, `rule_pack_version`, numbers/currency). If the LLM ever contradicts the engine or hallucinates a figure, the free-form text is suppressed and swapped for a vetted localized deterministic template.
  3. **Production Ops Telemetry:** Monitor `hr_dossier_summary_edit_rate` and locale-segmented CSAT across EN, FR, DE, and JA to catch silent drift early.

