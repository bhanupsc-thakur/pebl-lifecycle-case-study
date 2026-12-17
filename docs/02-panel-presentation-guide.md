# Talk Track: 30-Minute Panel

Deck: `deck/index.html` (arrow keys to move, `N` for notes, `T` for the timer, `G` for the slide grid). Prototype: `prototype/index.html`, open in a second tab before you start.

## The three lines to land

1. **Problem:** Alfie answers questions well (83.5% deflection in June 2026), but time-off tickets had fallen only 18% then, because requests that change pay still go through a person. Delay is users' top complaint.
2. **Approach:** check at the moment of entry. Alfie handles the messy middle (intake, document checks, plain-language fixes, cutoff chasing), a deterministic rules engine makes the compliance call, and specialists handle real exceptions.
3. **Plan:** checks live in 3 markets by Week 6 in advise mode. Auto-approval only after 2 payroll cycles prove it. Expenses next, on the same engine and without replacing Expensify.

> **Prep cheat sheet:** before the panel, skim [`05-hr-touch-map-and-agent-scope.md`](./05-hr-touch-map-and-agent-scope.md) (60-second Pebl primer + all 32 manual Local HR touches) and [`03-panel-qa-prep.md`](./03-panel-qa-prep.md).

## Timing

| Time | Slide | What to say (short version) |
| :--- | :--- | :--- |
| 0:00–1:00 | 1 · Title | The three lines above. Invite interruptions. |
| 1:00–3:00 | 2 · Problem | Credit what Pebl shipped. Then the 18%, and say it was June 2026, before Leave Forecasting (check current numbers in Week 1). Then the evidence: delay is the top G2 complaint, slow turnaround is a compliance risk, expenses span two systems. Say ratings are positive overall. |
| 3:00–4:00 | 3 · Sizing | Say "my estimate" out loud. ~2,200 hrs/mo per 10k; EY and NFP as outside checks; **~1.5x overall, ~2.5x in launch markets**. |
| 4:00–5:00 | 4 · Why now | Deel's PTO agent makes this table stakes. Pebl wins by checking at entry, with liability-backed decisions, and it matters most at $399/seat. |
| 5:00–6:00 | 5 · Why it's hard | One example per column. Close on "same plumbing, build once." |
| 6:00–6:30 | 6 · Users | One sentence per user. |
| 6:30–8:00 | 7 · Approach | The 1,000-per-100k line. Spell out why an agent beats static forms (multilingual intake, document and receipt checks with GDPR redaction, plain-language fixes, cutoff chasing, specialist case prep). Explanation check before display. Partner countries never auto-clear. |
| 8:00–9:00 | 8 · Choices | Prevent, show why, fit the contract. Base pay always on time; fail to a specialist. |
| 9:00–16:00 | 9 · Demo | See below. Hard stop at 16:00. |
| 16:00–17:30 | 10 · Assumptions | A5 (payroll API) is the biggest risk. Advise mode doubles as shadow mode. Read the test-harness caveat before anyone asks. |
| 17:30–18:30 | 11 · Cuts | Expenses in Phase 2; not replacing Expensify. Swap if Week-1 data says so. |
| 18:30–19:30 | 12 · Plan | Value by Week 6, auto-clear from ~Week 14. |
| 19:30–20:30 | 13 · Expenses | Today's two-speed flow from Pebl's own help centre; check at upload; three metrics. |
| 20:30–21:00 | 14 · PRD | FR-4 (base pay always on time) and medical details hidden from admins. |
| 21:00–22:00 | 15 · Metrics | Baseline unknown (≤35%). "Zero breaches" is measured with a weekly 2% re-check. Pair CSAT with ticket-reopen rate so we don't celebrate "bad deflection". |
| 22:00–23:00 | 16 · Risks | Under-reporting below caps; competitors shipping first. |
| 23:00–30:00 | 17 · Q&A | If it goes quiet, ask the three questions on screen. |

If you're running long, cut slides 5, 6 and 8 to one sentence each. Never cut slides 9, 10 or 13.

## Demo (7 minutes)

Open the prototype and turn on **Demo guide** (bottom bar). It walks six scenes in order; click each number as you go. Say once at the start that everything is demo data with fictional employees.

1. **Kenji, Tokyo: over a limit (1.5 min).** He's over Japan's 45-hour monthly overtime limit. Point at the decision panel on the right: the top half is the rules engine (decision, rules applied in order, pay), the bottom half is Alfie explaining it, with a line confirming the explanation matches the decision. Click "Request an exception".
2. **Camille, Paris: clears itself (1 min).** A clean 39-hour week, including 4 overtime hours at 125%. Submit it. Then switch her contract to *forfait jours* and show the form change to a day count.
3. **Client admin: before cutoff (1 min).** The cutoff timeline, then "Approve all checked items".
4. **Pebl specialist: prepared case (1.5 min).** Kenji's case arrives with the rule found, his overtime windows, the pay impact and the next step. Approve and sync.
5. **Hannah, Berlin: leave plan (1.5 min).** Timeline, who pays what (93% employer top-up, refunded to Pebl via U2), documents, and the holiday reminder.
6. **Phase 2: receipt (0.5 min).** A €285 Munich dinner without a full invoice, caught at upload. Upload the full invoice and it clears.

If time is short, skip scene 2's contract switch and scene 6.

## Adjusting for who's in the room

- **Product:** spend longer on slides 3, 4, 11 and 15. Expect "why 6 markets", "why not expenses first" and "how do you beat Deel".
- **Engineering:** spend longer on slides 7 and 8 and the rule inspector in the demo. Expect payroll lock, collective agreements, outages, and how the explanation check works.
- **Design:** spend longer on the decision panel and the *forfait jours* form in the demo. Expect "doesn't blocking feel punitive?"
