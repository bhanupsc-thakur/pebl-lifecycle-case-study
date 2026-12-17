# 30-Minute Cross-Functional Panel Presentation Guide
**Audience:** Product, Engineering, and Design Leaders at Pebl  
**Format:** 30 minutes total (aim for **~20–22 min core delivery + 8–10 min live Q&A woven throughout & after**)  
**Companion Deck:** [`deck/index.html`](../deck/index.html) (Press `N` for Speaker Notes, `←/→` to navigate)  
**Companion Prototype:** [`prototype/index.html`](../prototype/index.html)

---

## Golden Pacing Plan (30 Minutes Total)

| Time | Slides / Asset | Section | Core Goal & Cross-Functional Hook |
| :--- | :--- | :--- | :--- |
| **0:00–0:02** | Slide 1–2 | **Hook: The Problem & The "So-What"** | Lead with the killer insight: Alfie deflects 98.2% of pre-hire compliance Q&A & 83.5% of general tickets, **yet time-off tickets only dropped 18%**. Frame the "Chatbot Wall" in financially/legally binding EOR workflows. |
| **0:02–0:05** | Slide 3–4 | **Stakeholder Pain & Business Impact** | Ground everyone (outside HR/PM) in real customer & ops pain across Supported Employees, Client Admins, and Pebl's 200+ Local HR Specialists. Connect directly to EOR gross margin & compliance liability. |
| **0:05–0:08** | Slide 5–6 | **How We Got Here: Architecture Thesis** | Introduce **Alfie Lifecycle Guard** ("AI Orchestrates & Explains; Deterministic Rules Compute & Gate; Humans Resolve True Exceptions"). Highlight the 4-Tier Policy Graph for **Engineering** and Glass-Box Trust for **Design**. |
| **0:08–0:15** | Slide 7 + **LIVE DEMO** | **Tangible Clickable Prototype Walkthrough** *(7 mins!)* | **Peak moment of the presentation.** Walk through 3 live scenarios in [`prototype/index.html`](../prototype/index.html): (1) Japan Art. 36 & France 35h real-time timesheet guard, (2) Switch to Manager & Local HR Cockpit to see live Evidence Dossier + 0-touch batch approve, (3) Toggle **Eng Mode: Rule Engine Inspector**, (4) Quick glance at Statutory LOA Concierge & Phase 2 Expense extension. |
| **0:15–0:18** | Slide 8–9 | **Showing Our Work: Assumptions, First Tests & What We Cut** | Explicitly walk through our 5 falsifiable assumptions, the Week 1–3 discovery & **2-cycle Shadow Mode** validation plan, and the **Deprioritization Matrix** (why 6 owned-entity markets first, why Expenses = Phase 2, why no autonomous gov filing). |
| **0:18–0:21** | Slide 10–11 | **MVP Plan & Experience-Level PRD Highlights** | Show the crisp 12-week Phase 1 → Phase 2 → Phase 3 rollout, plus key **Design** (Prevent, don't police) & **Engineering** (retro-delta immutability, fail-safe degradation, Legal-Ops DSL) details. |
| **0:21–0:23** | Slide 12–13 | **How We'd Know It Worked & Risks** | Present **Compliant Straight-Through Rate (CSTR)** North Star (15–20% → ≥70%), 0.00% compliance breach hard gate, counter-metrics (False-Positive Blocks <3%, cap-clustering gaming check), and close cleanly. |
| **0:23–0:30** | Slide 14 | **Open Q&A & Deep-Dive Discussion** | Keep prototype & Eng Architecture slide handy to jump into any Product / Eng / Design / Legal follow-up! |

---

## Live Demo Choreography Script (Minutes 0:08–0:15 — 7 Minutes)

Follow this exact click path in [`prototype/index.html`](../prototype/index.html) so the panel experiences a live, end-to-end "aha!" moment:

1. **Orient the Room (30s):** Point to the top Persona Switcher (*Employee → Client Admin → Local HR Specialist*) and Module Tabs (*Time Guard [MVP]*, *Statutory LOA [MVP]*, *Expenses [Phase 2 Preview]*). Emphasize: *"Everything you're about to see is live state—actions in one persona update the others."*
2. **Scenario 1 — Prevent Before Submit (2.5 min):**
   - Start as **Kenji Sato (Tokyo, Japan — Article 36)** in **Time & Overtime Guard**.
   - Click `+1h` on Thursday/Friday overtime so monthly OT climbs past **42h (Amber Soft Warning)** → **47h (Red Hard Block: Japan Art. 36 45h/mo standard cap)**.
   - Point out for **Design**: calm protective framing, plain-language legal citation, exact JPY payroll preview, and two clear paths (*Adjust Hours* vs. *Request Special Clause*).
   - Click **"Request Special Clause Exception"** → routes live to Tier-2 Local HR!
   - Quick switch to **Camille Laurent (Paris, France — 35h)** → click **"39h Week (+4h OT)"** preset → show automatic **25% tier math**, green **Compliance Verified (Tier 0)** verdict, and click **Submit** → flows with **0 HR touches** directly into Manager Queue!
3. **Scenario 2 — Cross-Persona Handoff + Eng Transparency (2 min):**
   - Toggle **"Under the Hood: Rule Engine Inspector"** ON → show **Engineering leaders** the live deterministic JSON verdict, 4-tier inheritance trace (`Statutory → Entity → Client → Contract`), LLM boundary tag, and SHA-256 audit receipt hash!
   - Switch persona to **Client Admin (Sarah Chen)** → show Camille's clean Tier-0 timesheet ready for **1-Click Batch Approve** (0 HR touches) alongside Kenji's flagged Art. 36 exception.
   - Switch persona to **Pebl Local HR Specialist** → open Kenji's live **Pre-Assembled Evidence Dossier** (showing 2/6 special-clause months used YTD, statutory citation, payroll delta) → click **Approve & Sync to Payroll**!
4. **Scenario 3 — Statutory LOA + Phase 2 Expense Reuse (2 min):**
   - Click **Statutory LOA Concierge** → show **Germany Mutterschutz + Parental Leave** timeline, Employer vs. State split-payer bar, interactive document upload verification, and GDPR privacy note (redacting diagnosis from Client Admin).
   - Click **Expense Tax Guard (Phase 2 Preview)** → show the Berlin €185 dinner missing German VAT ID → click **"Upload Corrected VAT Invoice"** → watch it flip instantaneously from `HARD_BLOCK` to `PASS (Tier 0)` on the **exact same Compliance Gate**!

---

## Tailoring Your Emphasis to Each Panelist

- **For Product Leaders:** Emphasize the **18% vs. 98.2% Alfie deflection gap**, ruthless **MVP scoping** (why Time + LOA across 6 owned-entity archetypes first; why Expenses is Phase 2), falsifiable **assumptions**, and **CSTR + guardrails**.
- **For Engineering Leaders:** Emphasize the **hard LLM vs. Deterministic Rules boundary**, **4-Tier Policy Graph inheritance** (`MAX` entitlements / `MIN` caps), **immutable payroll retro-deltas**, **fail-safe degradation**, and **Legal-Ops Rule DSL with golden test fixtures** so Eng doesn't become a 185-country maintenance bottleneck.
- **For Design Leaders:** Emphasize **"Prevent, Don't Police"**, **Glass-Box Trust** (clickable *"Why?"* math + legal citations + human specialist escape hatch), **progressive disclosure** across 3 personas, and matching **modality to job** (direct manipulation for timesheets, conversational Alfie for complex life events like LOA).

---

## Handling Interruptions During the 30 Minutes
- Because Q&A happens *throughout*, **budget 3 natural pause points**:
  1. Right after Slide 4 (Problem & So-What): *"Before I jump into the architecture and demo, does this framing match what you're seeing operationally?"*
  2. Right after the Live Demo (Minute 15): *"I'd love quick reactions from Design, Eng, and Product on what jumped out—or what feels risky."*
  3. Right after Deprioritization & Metrics (Minute 23): Open floor for deep *"why / what if"* questions.
- If a question runs deep early (e.g., deep Eng edge case on Slide 5), answer crisply in 45 seconds and say: *"I actually have the exact JSON contract & state machine in my appendix / inspector—happy to unpack that right after the 5-minute demo so we stay on pace."*
