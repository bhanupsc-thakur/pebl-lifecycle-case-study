# Pebl Case Study — Automating Post-Onboarding Lifecycle Management (Sr. PM, Time)

> **Alfie Lifecycle Guard:** Closing the gap between conversational HR AI (98.2% pre-hire deflection) and legally binding global EOR execution (18% time-off deflection) across **Time & Attendance, Leave of Absence (LOA), and Expense Management**—targeting **≥70% Compliant Straight-Through Rate**, **-60% Local HR manual touches**, **<6h timesheet approvals**, and **0.00% statutory compliance breaches**.

### Live Interactive Links (GitHub Pages)
- **Case Study Portal:** https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/
- **Clickable Interactive Prototype:** https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/prototype/
- **30-Minute Panel Presentation Deck:** https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/deck/
- **Print-to-PDF 5-Page Write-Up:** https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/docs/case-study-writeup.html

---

## Repository Map & Deliverables

| Deliverable | File | Purpose |
| :--- | :--- | :--- |
| **Landing Hub** | [`index.html`](./index.html) | Clean GitHub Pages portal launching the prototype, deck, and docs. |
| **Tangible Clickable Prototype** | [`prototype/index.html`](./prototype/index.html) | Self-contained 3-persona interactive demo (**Supported Employee**, **Client Admin**, **Pebl Local HR Specialist**) + live **Ask Alfie** sidebar + **Engineering Rule Engine Inspector**. |
| **30-Min Panel Slide Deck** | [`deck/index.html`](./deck/index.html) | 14 keyboard-navigable slides with toggleable Presenter Notes (`N`), live 30-min timer (`T`), and Q&A slide overview grid (`G`). |
| **≤5-Page Case Study Write-Up** | [`docs/01-case-study-writeup.md`](./docs/01-case-study-writeup.md) · [`docs/case-study-writeup.html`](./docs/case-study-writeup.html) | Strategy & Execution Brief, Assumptions & First Tests, Deprioritization Matrix, MVP Plan, Experience-Level PRD Excerpt, and Success Metrics (HTML version prints cleanly to PDF). |
| **30-Min Panel Presentation Guide** | [`docs/02-panel-presentation-guide.md`](./docs/02-panel-presentation-guide.md) | Minute-by-minute pacing plan, 7-minute live demo choreography script, and cross-functional tailoring (Product / Engineering / Design). |
| **Panel Q&A Battlecard** | [`docs/03-panel-qa-prep.md`](./docs/03-panel-qa-prep.md) | 18 anticipated *"Why"* and *"What If"* questions across Product, Engineering, Design, and Legal/Ops + model *"I don't know, here's how I'd find out"* scripts. |
| **Engineering & SQL Appendix** | [`docs/04-architecture-and-prd-specs.md`](./docs/04-architecture-and-prd-specs.md) | 4-Tier Policy Graph conflict math, Compliance Verdict JSON contracts, immutable retro-delta payroll state machine, Legal-Ops Rule DSL, and SQL queries. |

---

## Core Thesis in 30 Seconds

1. **The Problem & "So-What":** Alfie already deflects **98.2%** of pre-hire compliance queries and **83.5%** of general HR tickets, yet **time-off tickets dropped only 18%**. Post-onboarding lifecycle tasks (Time, LOA, Expenses) are *stateful, financially consequential, and legally enforceable*—where even 1% AI hallucination causes labor-law violations (e.g., France 35h OT tiers, Japan Art. 36 45h/mo cap, German *Mutterschutz*, EU VAT audits).
2. **The Architecture:** **AI Orchestrates & Explains; Deterministic Rules Compute & Gate; Humans Resolve True Exceptions.** A versioned 4-Tier Policy Graph (`Statutory Floor → CBA/Entity → Client Policy → Contract/Tenure`) sits between Alfie and Payroll, routing **70–80%** cleanly through Tier-0 straight-through processing, catching **15–20%** inline before submit, and handing the remaining **5–10%** to Local HR with a pre-assembled Evidence Dossier.
3. **The MVP Plan:** Start with **Time & Statutory LOA** in **6 owned-entity markets** (US [Fed/CA/NY], France, Japan, Germany, UK, Canada) covering 4 distinct labor-law archetypes—gated by a **2-cycle Shadow Mode** dark launch (`≥99.5%` HR agreement & `0.00%` false-pass breaches)—then plug **Expense Tax Compliance** and **20+ markets (via Legal-Ops Rule DSL)** onto the exact same compliance rail in Phase 2.

---

## Running Locally or via GitHub Pages

All interactive web assets (`index.html`, `prototype/index.html`, `deck/index.html`, `docs/case-study-writeup.html`) are **100% self-contained with zero build steps or external CDN dependencies**:
- Open `index.html` directly in Chrome/Safari/Edge, **or**
- Enable **GitHub Pages** (`Settings → Pages → Deploy from branch: main / root`) for a shareable live demo URL during your panel presentation!
