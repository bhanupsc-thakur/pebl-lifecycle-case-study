# Pebl Case Study — Automating Post-Onboarding Lifecycle Management (Sr. PM, Time)

[![Alfie Lifecycle Guard — Compliance & AI Evals](https://github.com/bhanupsc-thakur/pebl-lifecycle-case-study/actions/workflows/evals.yml/badge.svg)](https://github.com/bhanupsc-thakur/pebl-lifecycle-case-study/actions/workflows/evals.yml)

> **Alfie Lifecycle Guard:** Closing the gap between conversational HR AI (98.2% pre-hire deflection) and legally binding global EOR execution (18% time-off deflection) across **Time & Attendance, Leave of Absence (LOA), and Expense Management**—targeting **≥70% Compliant Straight-Through Rate**, **-60% Local HR manual touches**, **<6h timesheet approvals**, and **0.00% statutory compliance breaches**.

### Live Interactive Links (GitHub Pages)
- **Case Study Portal:** https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/
- **Clickable Interactive Prototype:** https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/prototype/
- **Live Compliance & AI Evals Dashboard:** https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/evals/
- **30-Minute Panel Presentation Deck:** https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/deck/
- **Print-to-PDF 5-Page Write-Up:** https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/docs/case-study-writeup.html

---

## Repository Map & Deliverables

| Deliverable | File | Purpose |
| :--- | :--- | :--- |
| **Landing Hub** | [`index.html`](./index.html) | Clean GitHub Pages portal launching the prototype, evals, deck, and docs. |
| **Tangible Clickable Prototype** | [`prototype/index.html`](./prototype/index.html) | Self-contained 3-persona interactive demo with 60-sec walkthrough, Japan multi-window Art. 36, France 35h & *Forfait Jours*, Public Holiday simulation, Germany *BUrlG* PTO Rollover guard, Payroll Cutoff SLA, Phase 2 Expense VAT guard, Ask Alfie sidebar & live **Rule Engine Inspector**. |
| **Executable Compliance & AI Evals** | [`evals/`](./evals/) · [`evals/index.html`](./evals/index.html) · [`.github/workflows/evals.yml`](./.github/workflows/evals.yml) | Zero-dependency eval harness executed in GitHub Actions CI and live in-browser: 28 Layer-2 statutory golden fixtures (100%), 12 multilingual extraction evals (99.01% F1), 8 adversarial hallucination verifier tests (100% caught), 6 GDPR Art. 9 redaction tests (0 leaks), and 200-case Shadow-Mode launch-gate replay (0.00% false-pass breaches). |
| **30-Min Panel Slide Deck** | [`deck/index.html`](./deck/index.html) | 14 keyboard-navigable slides with toggleable Presenter Notes (`N`), live 30-min timer (`T`), and Q&A slide overview grid (`G`). |
| **≤5-Page Case Study Write-Up** | [`docs/01-case-study-writeup.md`](./docs/01-case-study-writeup.md) · [`docs/case-study-writeup.html`](./docs/case-study-writeup.html) | Strategy & Execution Brief extending Pebl's H2 2026 launches, Fermi unit-economics sizing, 65 Owned vs. 120+ Partner entity routing, assumptions, 2-cycle Shadow Mode gate, deprioritization matrix, MVP Plan, Experience-Level PRD & CSTR metrics (print-to-PDF ready). |
| **30-Min Panel Presentation Guide** | [`docs/02-panel-presentation-guide.md`](./docs/02-panel-presentation-guide.md) | Minute-by-minute pacing plan, 7-minute live demo choreography script, and cross-functional tailoring (Product / Engineering / Design). |
| **Panel Q&A Battlecard** | [`docs/03-panel-qa-prep.md`](./docs/03-panel-qa-prep.md) | 22 anticipated *"Why"* and *"What If"* questions across Product, Engineering, Design, Legal/Ops & Pebl-insider probes + model *"I don't know, here's how I'd find out"* scripts. |
| **Engineering & SQL Appendix** | [`docs/04-architecture-and-prd-specs.md`](./docs/04-architecture-and-prd-specs.md) | System-of-Record boundaries, Layer-1 AI Eval Verifier (`F1 ≥ 98.5%`), 4-Tier Policy Graph math, multi-window Japan Art. 36 JSON, Payroll Cutoff SLA state machine, Legal-Ops Rule DSL, and SQL queries. |

---

## Core Thesis in 30 Seconds

1. **The Problem & "So-What":** Building on Pebl's H2 2026 launches (Leave Forecasting, Ask Alfie Sidebar), Alfie deflects **98.2%** of pre-hire compliance queries and **83.5%** of general HR tickets, yet **time-off tickets dropped only 18%**. Post-onboarding lifecycle tasks (Time, LOA, Expenses) are *stateful, financially consequential, and legally enforceable*—costing an estimated **~2,200 Local HR hours/mo (~$12–$18/seat Ops COGS)** per 10k EOR staff.
2. **The Architecture:** **AI Orchestrates & Explains; Deterministic Rules Compute & Gate; Humans Resolve True Exceptions.** A stateless 4-Tier Policy Graph (`Statutory Floor → CBA/Entity → Client Policy → Contract/Tenure`) reads HRIS/Contracts + Leave Ledger, backed by a Layer-1 **Explanation-to-Verdict AI Verifier**, routing **70–80%** cleanly across Pebl's **65 Owned Entities** while generating structured **ICP Handoff Packets** for **120+ Partner markets**.
3. **The MVP Plan:** Start with **Time & Statutory LOA** in **6 owned-entity markets** (US [Fed/CA/NY], France, Japan, Germany, UK, Canada) covering 4 distinct labor-law archetypes—gated by a **2-cycle Shadow Mode** dark launch (`≥99.5%` HR agreement, `0.00%` false-pass breaches, `F1 ≥ 98.5%`)—then plug **Expense Tax Compliance** and **20+ markets (via Legal-Ops Rule DSL)** onto the exact same compliance rail in Phase 2.

---

## Running the Eval Suite Locally

Zero external dependencies (requires Node.js 18+):
```bash
node evals/run_all_evals.mjs
```
This runs all three eval suites (`policy-graph-golden.eval.mjs`, `alfie-layer1-ai.eval.mjs`, and `shadow-mode-replay.eval.mjs`), validates every pre-GA launch gate, writes `evals/latest-eval-report.json`, and exits non-zero if any compliance, hallucination, or privacy gate fails (enforced automatically via [`.github/workflows/evals.yml`](./.github/workflows/evals.yml)).
