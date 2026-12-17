# Q&A Prep

Short answers first, detail only if they push. When you don't know something, say so and say how you'd find out.

## Questions about the work itself (answer these cleanly)

**Q. How did you build this? Did you use AI?**
- Yes. I used AI tools to build the prototype, the rules engine and the test harness quickly, and to help draft and research. At an AI-first company I think that's the right way to work.
- The problem framing, the trade-offs, what I cut and the numbers are my decisions, and I'm happy to walk through any of them.

**Q. Your harness shows 99% extraction F1 and 99.5% agreement. On what data?**
- On synthetic test cases I wrote myself. No model is called; the "predictions" are hand-written stand-ins.
- The harness shows how the launch gates would be enforced in CI. It isn't evidence the targets hold. The real numbers come from advise mode on Pebl data.

**Q. Where do the 2,200 hours and $12–18 come from?**
- A back-of-envelope estimate: 15k submissions per 10k employees × 65% touched × 12–45 minutes. Every input gets replaced with real data in Week 1.
- Two outside checks: EY's 2026 survey for Paycom puts time-related payroll errors at ~$24 per employee per month, the same order as my figure. NFP finds half of US employers spend 3+ hours per leave case, so 45 minutes is conservative.
- The savings are ~36% overall: ~2.5x headroom in the launch markets, ~1.5x across the business.

**Q. Your user evidence is from public reviews. Isn't that thin?**
- Yes, and I say so. Ratings are positive overall (G2 4.6). I used reviews to find where it hurts (delay, slow turnaround, an unapproved sick-time accrual), not to size it.
- The expense facts aren't reviews; they're from Pebl's own help centre.
- Week 1 replaces this with ticket data, and Weeks 2–3 add 8 specialist shadows and 12 prototype sessions.

**Q. Where did the 18% time-off number come from, and hasn't Leave Forecasting moved it since?**
- From Pebl's June 17, 2026 Alfie Workforce Agent announcement (98.2% hiring/compliance deflection, 83.5% overall support deflection, 18% time-off ticket reduction).
- Leave Forecasting shipped five months later (Nov 2026), so the number may already be higher today. Checking current Time and Leave ticket and specialist touch volume is my first Week-1 query.

## Product

**Q. If deterministic rules make the decision, what is the AI agent actually doing? Why not just regular forms?**
- Static forms break down in the messy middle: employees don't know which local leave type applies, upload blurry or incomplete receipts or fit notes that get rejected days later, get stuck on cryptic error codes, or stall waiting on a busy manager before cutoff.
- Alfie handles that: natural-language intake in 50+ languages, document and receipt checks with GDPR diagnosis redaction at upload, plain-language explanations with 1-click fixes, cutoff approval nudges, and prepared specialist cases (plus partner packets in 120+ partner countries).

**Q. How do you know you're getting "good deflection" instead of frustrating users into giving up?**
- Deflection only counts if the request reaches a verified, payroll-ready state with no reopen or follow-up ticket.
- Pair it with employee and admin CSAT (≥4.6/5), ticket-reopen and repeat-contact rate, and specialist case-acceptance rate (≥90%).


**Q. How does this beat Deel?**
- Deel announced a PTO agent that checks policy and local law for managers, and Payroll AI that flags anomalies before the cycle. Both work after the employee has submitted, as far as I can tell from their materials; I'd confirm in a demo.
- Pebl can check at the moment of entry and explain it to the employee, which is the cheapest point to fix anything. In its 65 owned entities, the decision comes from the party that carries the liability. And compliance is Pebl's brand, so making the check visible to client admins supports retention and win rate, not just cost.

**Q. Can you deliver value sooner than Week 14?**
- Yes, that's the plan. The pre-check and prepared specialist cases go live in Week 6 in advise mode: employees see limits before submitting, specialists get prepared cases, and people still approve everything.
- Those live checks double as shadow mode, so proving auto-clear costs no extra time.

**Q. Why Time and Leave before Expenses?**
- Overtime and leave errors are wage violations with legal exposure. Expense errors cost money (gross-up, slower payout) but are fixable.
- Same engine, so the order is cheap to change. If Week-1 data shows expenses cost the most hours, I'd swap.

**Q. Why not replace Expensify?**
- Capture works and employees know it. The pain is after capture: rejections, gross-ups and two status systems. So Phase 2 adds the check at upload and one status view in the Global Work Platform.
- If Expensify can't call our engine at upload, the fallback is checking on Pebl's side before the expense team sees the claim. Still faster than today.

**Q. Only 6 of 185 countries. Isn't that narrow?**
- Those 6 cover four different kinds of rules. If the engine handles them, similar countries are mostly configuration. Phase 2 reaches 20+, and partner countries get a pre-checked packet from day one.

**Q. A client has unlimited PTO or flexible hours. Why block their employee?**
- Client policy can be more generous than the law, never less. We only block breaches of statutory minimums or caps, and we show which rule applies.

**Q. Won't this shift work to client admins, or hide errors?**
- Admins get fewer, clearer decisions. The north star only counts a submission if it was paid correctly with no later correction, and specialists re-check a random 2% of auto-cleared items weekly.

**Q. Why 70% straight-through?**
- An estimate of how much volume is clean standard weeks and routine leave. Advise mode tells us the real ceiling before we commit.

## Engineering

**Q. Why not ground an LLM in labor law and let it decide?**
- At 99% accuracy that's 1,000 wrong paychecks per 100k. The rules are precise and versioned, so deterministic code is cheaper and auditable. The model does what it's good at: reading messy input and explaining.

**Q. How does the explanation check work?**
- The engine returns a structured verdict (outcome, rule ID, rule version, pay impact). Before Alfie's text is shown, a check confirms its outcome, rule and numbers match. On a mismatch we show a fixed template.

**Q. Who updates rules when laws change?**
- Phase 1: engineering with Legal Ops review. Phase 2: Legal Ops authors rules directly; each pack needs ≥25 test cases and a 30-day replay. Rules carry effective dates. Example: UK sick pay changed in April 2026 (paid from day 1, £123.25/week).

**Q. Edits after payroll locks?**
- The locked period stays locked. The edit creates an adjustment calculated with the rules in force on the original date, paid in the next run.

**Q. Collective agreements and acquired employees' tenure?**
- Agreements sit between statute and client policy; an unmapped agreement sends everything for that employee to a specialist. Tenure uses a recognized service start date from HRIS.

**Q. What if the engine is slow or down before cutoff?**
- Everything falls back to the specialist queue. Base pay still runs. Nothing auto-clears without a verdict.

**Q. Biggest technical risk?**
- Whether payroll can accept overtime and leave adjustments by API without re-architecture. That's the Week-1 spike.

## Design

**Q. Don't blocks make the timesheet feel punitive?**
- Most issues show as limits while you type, before anything is blocked. When we block, we show why and offer three ways forward, including asking a specialist. The prototype test checks self-fix rate and CSAT together.

**Q. How do three very different users share one product?**
- The same verdict at three levels of detail: pay impact for employees, a decision for admins, the full case for specialists.

**Q. Why not chat-first?**
- Weekly timesheets are faster as a form. Chat fits rare, confusing events like parental leave.

## Legal and ops

**Q. What if specialists don't trust it and re-check everything?**
- They co-write the test cases and see advise-mode results directly. Auto-clear starts with standard weeks before overtime.

**Q. What if an employee logs 44h in Japan but works 50h?**
- Software can't fully prevent that. We make exceptions easy to request and watch for bunching just under limits.

**Q. Medical certificates and GDPR?**
- Health data is special-category under GDPR Art. 9. Admins see dates and a decision, never diagnoses. Documents are visible only to the specialist.

**Q. Do partner countries get anything?**
- Yes: Alfie collects a complete, pre-checked packet for the partner. Nothing auto-clears there.

**Q. A US admin is on vacation before a Tokyo cutoff. What happens?**
- Reminder at 72h, backup admin at 24h. Base pay runs on time. Unapproved overtime carries over only where local pay-timing law allows; otherwise a specialist decides before cutoff.

## Questions where you should say "I don't know"

- **How many specialists per country, and what does a touch cost?** "I don't know. I'd pull 90 days of tickets and handle time by country in Week 1."
- **Why didn't Leave Forecasting move the 18%?** "My guess is it informs but doesn't process the request. I'd read a sample of the remaining time-off tickets to confirm."
- **Exactly how Deel's PTO agent behaves for the employee.** "I've only seen their announcement. I'd get a demo before claiming a lead."
