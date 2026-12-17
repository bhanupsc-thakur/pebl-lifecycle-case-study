# Pebl Case Study: Automating Time, Leave and Expenses (Sr. PM, Time)

[![Launch-gate test harness](https://github.com/bhanupsc-thakur/pebl-lifecycle-case-study/actions/workflows/evals.yml/badge.svg)](https://github.com/bhanupsc-thakur/pebl-lifecycle-case-study/actions/workflows/evals.yml)

**Lifecycle Guard.** In June 2026, Pebl reported 83.5% overall Alfie ticket deflection while time-off tickets had fallen 18% (five months before Leave Forecasting shipped in November). Requests that change pay still go through a local specialist. This proposal puts a deterministic rules engine between "employee submits" and "payroll pays": AI handles intake and explanation, the engine decides, and specialists handle real exceptions. Checks go live in 3 markets by Week 6 in advise mode; auto-approval turns on only after 2 payroll cycles prove it. Expenses follow on the same engine, on top of Expensify rather than replacing it. The case is grounded in public user reviews, Pebl's own help centre, a competitor scan (Deel, Remote, Oyster) and outside benchmarks (EY, NFP).

## Links (GitHub Pages)

- Hub: https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/
- Write-up (5 pages, printable): https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/docs/case-study-writeup.html
- Deck (17 slides, 30 min): https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/deck/
- Prototype: https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/prototype/
- Test harness: https://bhanupsc-thakur.github.io/pebl-lifecycle-case-study/evals/

## What's in the repo

| Item | File | Notes |
| :--- | :--- | :--- |
| Write-up | [`docs/case-study-writeup.html`](./docs/case-study-writeup.html) · [`docs/01-case-study-writeup.md`](./docs/01-case-study-writeup.md) | Problem with user evidence and sizing, competitors and why now, approach, assumptions, cuts, plan (incl. expenses), PRD excerpt, metrics, sources. |
| Deck | [`deck/index.html`](./deck/index.html) | Speaker notes (`N`), timer (`T`), slide grid (`G`). |
| Talk track | [`docs/02-panel-presentation-guide.md`](./docs/02-panel-presentation-guide.md) | Timing, demo script, tailoring by audience. |
| Q&A prep | [`docs/03-panel-qa-prep.md`](./docs/03-panel-qa-prep.md) | Likely questions with short answers (incl. competitors, earlier value, deflection quality, agent vs. forms, 18% stat timing). |
| HR Touch Map & Agent Scope | [`docs/05-hr-touch-map-and-agent-scope.md`](./docs/05-hr-touch-map-and-agent-scope.md) | Pebl 60-second primer, 32 manual Local HR touches mapped to automation outcomes, and what Alfie owns. |
| Appendix | [`docs/04-architecture-and-prd-specs.md`](./docs/04-architecture-and-prd-specs.md) | Data boundaries, rule precedence, Japan Art. 36 rule format, cutoff state machine, metric queries. |
| Prototype | [`prototype/index.html`](./prototype/index.html) | Guided 6-step demo (employee, client admin, Pebl specialist). Each screen shows a decision slip: the rules engine's decision on top, Alfie's checked explanation below. Self-contained, works offline. |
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
| ~$24 per employee per month in time-related payroll errors; $339 per error | EY survey for Paycom, Oct 2026 |
| Half of US employers spend 3+ hours per leave case | NFP 2026 US Leave Management Report |
| Deel PTO agent and Payroll AI; Deel $599 / Remote $699 / Pebl $399 per seat | Deel, The Big Deel 2026; Multiplier pricing comparison |
| Expenses: Expensify capture, twice-monthly payout, non-compliant claims grossed up via payroll | Pebl help centre |
