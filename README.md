# Pebl Case Study: Automating Time, Leave and Expenses (Sr. PM, Time)

[![Launch-gate test harness](https://github.com/bhanupsc-thakur/pebl-lifecycle-case-study/actions/workflows/evals.yml/badge.svg)](https://github.com/bhanupsc-thakur/pebl-lifecycle-case-study/actions/workflows/evals.yml)

**Lifecycle Guard.** In June 2026, Pebl reported 83.5% overall Alfie ticket deflection while time-off tickets had fallen 18% (five months before Leave Forecasting shipped in November). Requests that change pay still go through a local specialist. This proposal puts a deterministic rules engine between "employee submits" and "payroll pays": Alfie handles intake, document triage, explanations and cutoff chasing, the engine decides, and specialists handle real exceptions. The MVP covers Time and statutory leave in 6 owned-entity markets, gated by 2 payroll cycles of shadow mode. Expenses follow on the same engine.

## Links (GitHub Pages)

- Hub: https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/
- Write-up (4 pages, printable): https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/docs/case-study-writeup.html
- Deck (15 slides, 30 min): https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/deck/
- Prototype: https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/prototype/
- Test harness: https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/evals/

## What's in the repo

| Item | File | Notes |
| :--- | :--- | :--- |
| Write-up | [`docs/case-study-writeup.html`](./docs/case-study-writeup.html) · [`docs/01-case-study-writeup.md`](./docs/01-case-study-writeup.md) | Problem and sizing, approach, assumptions, cuts, MVP plan, PRD excerpt, metrics. |
| Deck | [`deck/index.html`](./deck/index.html) | Speaker notes (`N`), timer (`T`), slide grid (`G`). |
| Talk track | [`docs/02-panel-presentation-guide.md`](./docs/02-panel-presentation-guide.md) | Timing, demo script, tailoring by audience. |
| Q&A prep | [`docs/03-panel-qa-prep.md`](./docs/03-panel-qa-prep.md) | Likely questions with short answers (incl. deflection quality, agent vs. forms, 18% stat timing). |
| Appendix | [`docs/04-architecture-and-prd-specs.md`](./docs/04-architecture-and-prd-specs.md) | Data boundaries, rule precedence, Japan Art. 36 rule format, cutoff state machine, metric queries. |
| HR Touch Map & Agent Scope | [`docs/05-hr-touch-map-and-agent-scope.md`](./docs/05-hr-touch-map-and-agent-scope.md) | Pebl 60-sec primer, 32 manual Local HR touches mapped to automation outcomes, and what Alfie owns. |
| Prototype | [`prototype/index.html`](./prototype/index.html) | Employee, client admin and specialist views on one rules engine. Self-contained. |
| Test harness | [`evals/`](./evals/) | Shows how launch gates run in CI. See the note below. |

## About the test harness

The rules engine in `evals/engine.mjs` is real code, and the golden tests check it against the statutory rules it encodes. Everything else is a demo of the mechanism:

- All test cases are synthetic and written by me.
- The extraction "predictions" are hand-written stand-ins; no model is called.
- The 200-case shadow replay is 13 scenarios repeated, not historical data.

So the harness shows how each gate would be enforced in CI. It is not evidence that the targets hold on Pebl data. The real numbers come from shadow mode on live payroll.

```bash
node evals/run_all_evals.mjs   # Node 18+, no dependencies
```

## Key numbers and where they come from

| Number | Source |
| :--- | :--- |
| 98.2% / 83.5% / 18% deflection | Pebl Alfie Workforce Agent announcement, June 2026 |
| 65 owned entities, 185+ countries, 200+ local experts | Pebl website and rebrand announcement |
| ~2,200 specialist hours/month per 10k employees; ~800 saved (~36%) | My estimate; inputs to validate in Week 1 |
| ~1.5x headcount headroom overall (~2.5x in launch markets) | Follows from the line above |
