# Q&A Prep

Short answers first, detail only if they push. When you don't know something, say so and say how you'd find out.

## Questions about the work itself (answer these cleanly)

**Q. How did you build this? Did you use AI?**
- Yes. I used AI tools to build the prototype, the rules engine and the test harness quickly, and to draft text. At an AI-first company I think that's the right way to work.
- The problem framing, the trade-offs, what I cut and the numbers are my decisions, and I'm happy to walk through any of them.

**Q. Your harness shows 99% extraction F1 and 99.5% agreement. On what data?**
- On synthetic test cases I wrote myself. No model is called; the "predictions" are hand-written stand-ins.
- The harness shows how the launch gates would be enforced in CI. It isn't evidence the targets hold. The real numbers come from shadow mode on Pebl data.

**Q. Where do the 2,200 hours and $12–18 come from?**
- A back-of-envelope estimate: 15k submissions per 10k employees × 65% touched × 12–45 minutes. Every input gets replaced with real data in Week 1.
- The savings are ~36% overall. That's ~2.5x headroom in the launch markets but ~1.5x across the business.

**Q. Where did the 18% time-off number come from—and hasn't Leave Forecasting moved it since?**
- From Pebl's June 17, 2026 Alfie Workforce Agent announcement (98.2% hiring/compliance deflection, 83.5% overall support deflection, 18% time-off ticket reduction).
- Because Leave Forecasting shipped five months later (Nov 2026), that number may already be higher today—checking current Time/LOA ticket and specialist touch volume is my first Week-1 query.

## Product

**Q. If deterministic rules make the decision, what is the AI agent actually doing—why not just regular forms?**
- Static forms break down in the messy middle: employees don't know which local leave type applies, upload blurry/incomplete receipts or fit notes that get rejected 4 days later, get stuck on cryptic error codes, or stall waiting on a busy manager before cutoff.
- Alfie eliminates that messy middle: natural-language intake in 50+ languages, document/receipt triage + GDPR diagnosis redaction at upload, plain-language explanations with 1-click fixes, cutoff approval nudges, and pre-assembled specialist cases (plus partner packets in 120+ partner countries).

**Q. How do you know you're getting "good deflection" instead of frustrating users into giving up?**
- Deflection only counts if the request reaches a verified, payroll-ready state with no reopen or follow-up ticket.
- We pair deflection with employee/admin CSAT (≥4.6/5), ticket-reopen / repeat-contact rate, and specialist case-acceptance rate (≥90%).

**Q. Why Time and Leave before Expenses?**
- Overtime and leave errors are wage violations with legal exposure. Expense errors are usually fixable next cycle.
- All three use the same engine, so the order is cheap to change. If Week-1 data shows expenses cost the most hours, I'd swap.

**Q. Only 6 of 185 countries. Isn't that narrow?**
- Those 6 cover four different kinds of rules. If the engine handles them, similar countries are mostly configuration.
- Phase 2 reaches 20+ markets. Partner countries get a pre-checked packet for the partner from day one.

**Q. A client has unlimited PTO or flexible hours. Why block their employee?**
- Client policy can be more generous than the law, never less. Statute sits at the bottom of the precedence order.
- We never block more generous policy, only breaches of statutory minimums or caps, and we show which rule applies.

**Q. Won't this just shift work to client admins, or hide errors?**
- Admins get fewer, clearer decisions: clean items batch-approve.
- The north star counts a submission only if it was paid correctly with no later correction, so hidden errors count against us. Specialists also re-check a random 2% of auto-cleared items weekly.

**Q. Why 70% straight-through?**
- It's an estimate of how much volume is clean standard weeks and routine leave. Shadow mode tells us the real ceiling before we commit.

**Q. How does this help against Deel, Remote, Oyster?**
- Faster approvals and fewer surprises for employees, with Pebl's 65 owned entities as the place we can fully automate. I'd want to check what competitors already do here before claiming a lead.

## Engineering

**Q. Why not ground an LLM in labor law and let it decide?**
- At 99% accuracy that's 1,000 wrong paychecks per 100k. The rules are precise and versioned, so deterministic code is cheaper and auditable.
- The model does what it's good at: reading messy input and explaining.

**Q. How does the explanation check work?**
- The engine returns a structured verdict (outcome, rule ID, rule version, pay impact). Before Alfie's text is shown, a check confirms the text's outcome, rule and numbers match. On a mismatch we show a fixed template instead.

**Q. Who updates rules when laws change?**
- Phase 1: engineering with Legal Ops review. Phase 2: Legal Ops authors rules directly; each pack needs ≥25 test cases and a 30-day replay against past periods before release. Rules carry effective dates so January changes can be loaded early.

**Q. Edits after payroll locks?**
- The locked period stays locked. The edit creates an adjustment, calculated with the rules in force on the original date, and paid in the next run.

**Q. Collective agreements and acquired employees' tenure?**
- Agreements sit between statute and client policy. If an employee's agreement isn't mapped, everything for them goes to a specialist.
- Tenure uses a recognized service start date from HRIS, not the hire date.

**Q. What if the engine is slow or down before cutoff?**
- Everything falls back to the specialist queue. Base pay still runs. Nothing auto-clears without a verdict.

**Q. Biggest technical risk?**
- Whether payroll can accept overtime and leave adjustments by API without re-architecture. That's the Week-1 spike.

## Design

**Q. Don't blocks make the timesheet feel punitive?**
- Most issues show as limits while you type, before anything is blocked. When we do block, we show why and offer three ways forward, including asking a specialist.
- The prototype test (n=12) checks this specifically: self-fix rate and CSAT together.

**Q. How do three very different users share one product?**
- The same verdict, shown at three levels of detail: pay impact for employees, a decision for admins, the full case for specialists.

**Q. Why not chat-first?**
- Weekly timesheets are faster as a form. Chat fits rare, confusing events like parental leave. Alfie is in both, plus the sidebar.

## Legal and ops

**Q. What if specialists don't trust it and re-check everything?**
- They co-write the test cases and see shadow results directly. Auto-clear starts with standard weeks and expands to overtime once they've seen it work.

**Q. What if an employee logs 44h in Japan but works 50h?**
- Software can't fully prevent that. We make exceptions easy to request and watch for bunching just under limits, which alerts Legal Ops.

**Q. Medical certificates and GDPR?**
- Health data is special-category under GDPR Art. 9. Admins see dates and a decision, never diagnoses. Documents are accessible only to the specialist and are kept per local retention rules.

**Q. Do partner countries get anything?**
- Yes: Alfie collects a complete, pre-checked packet for the partner. Nothing auto-clears, because Pebl doesn't run payroll there.

**Q. A US admin is on vacation before a Tokyo cutoff. What happens?**
- Reminder at 72h, backup admin at 24h. At cutoff, base pay runs on time. Unapproved overtime carries to the next cycle only where local pay-timing law allows; otherwise a specialist decides before cutoff.

## Questions where you should say "I don't know"

- **How many specialists per country, and what does a touch cost?** "I don't know. I'd pull 90 days of tickets and handle time by country in Week 1."
- **Why did Leave Forecasting not move the 18%?** "My guess is it informs but doesn't process the request. I'd read a sample of the remaining time-off tickets to confirm."
- **What do competitors already automate here?** "I haven't verified that in depth, and I'd check before making it part of the pitch."
