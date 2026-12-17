# Talk Track: 30-Minute Panel

Deck: `deck/index.html` (arrow keys to move, `N` for notes, `T` for the timer, `G` for the slide grid). Prototype: `prototype/index.html`, open in a second tab before you start.

## The three lines to land

1. **Problem:** Alfie answers questions well (83.5% deflection), but requests that change pay still go through a specialist (time-off tickets down only 18%).
2. **Approach:** AI explains, a deterministic rules engine decides, specialists handle real exceptions. The model never makes the compliance call.
3. **Plan:** Time and statutory leave in 6 owned-entity markets first, with nothing auto-cleared until 2 payroll cycles of shadow mode pass. Expenses next, on the same engine.

## Timing

| Time | Slide | What to say (short version) |
| :--- | :--- | :--- |
| 0:00–1:00 | 1 · Title | The three lines above. Invite interruptions. |
| 1:00–3:00 | 2 · Problem | Credit what Pebl shipped (Workforce Agent, Leave Forecasting, pay slips, sidebar). Then the 18%. Answers are read-only; submissions change pay. |
| 3:00–4:00 | 3 · Sizing | Say "my estimate" out loud. ~2,200 hrs/mo per 10k employees; ~800 saved; **~1.5x overall, ~2.5x in launch markets**. Don't round up. |
| 4:00–5:00 | 4 · Why it's hard | Pick one example per column. Close on "same plumbing, build once." |
| 5:00–6:00 | 5 · Users | One sentence per user. |
| 6:00–8:00 | 6 · Approach | The 1,000-per-100k line. Explanation check before display. Partner countries never auto-clear. |
| 8:00–9:00 | 7 · Choices | Design: prevent, show why, fit the contract. Eng: no duplicate data, base pay always on time, fail to a specialist. |
| 9:00–16:00 | 8 · Demo | See below. Hard stop at 16:00. |
| 16:00–18:00 | 9 · Assumptions | A5 (payroll API) is the biggest risk. Read the test-harness caveat out loud before anyone asks. |
| 18:00–19:00 | 10 · Cuts | Expenses in Phase 2, and that you'd swap if Week-1 data says so. |
| 19:00–20:00 | 11 · Plan | Six markets = four kinds of rules. Earliest real auto-clear ~Week 12. |
| 20:00–21:00 | 12 · PRD | Call out FR-4 (base pay always on time) and medical details hidden from admins. |
| 21:00–22:00 | 13 · Metrics | Baseline unknown (≤35%). How you measure "zero breaches": weekly 2% random re-check. |
| 22:00–23:00 | 14 · Risks | Under-reporting below caps is the one people don't expect. |
| 23:00–30:00 | 15 · Q&A | If it goes quiet, ask the three questions on screen. |

If you're running long, cut slides 5 and 7 to one sentence each. Never cut slide 9.

## Demo (7 minutes)

1. **Kenji, Tokyo (2 min).** Add hours until he crosses the Art. 36 monthly limit. Show the inline block, click "Why?", then request a special-clause exception. Open the rule inspector to show the multi-month checks.
2. **Camille, Paris (1.5 min).** Submit a clean week and show it auto-clear. Switch her contract to *forfait jours* and show the form change to a day count.
3. **Client admin, then specialist (2 min).** Batch-approve clean items and point at the cutoff reminders. Switch to the specialist view and resolve Kenji's case in one screen.
4. **Germany (1.5 min).** Maternity leave pay split and the holiday-expiry notice. Finish on the Berlin receipt missing a VAT ID as the Phase 2 preview.

The prototype uses older labels: "Tier 0" means auto-clear, and "Evidence Dossier" means the prepared specialist case. Say so once at the start of the demo.

## Adjusting for who's in the room

- **Product:** spend longer on slides 3, 10 and 13. Expect "why 6 markets" and "why not expenses first."
- **Engineering:** spend longer on slides 6 and 7. Expect payroll lock, collective agreements, outages, and how the explanation check works.
- **Design:** spend longer in the demo on the "Why?" panel and the *forfait jours* form. Expect "doesn't blocking feel punitive?"
