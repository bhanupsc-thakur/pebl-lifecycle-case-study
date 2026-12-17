Pebl · Core Employee Experience & Workforce Management · Case Study

# Lifecycle Guard: Automating Time, Leave & Expenses for Pebl's Global Workforce

Bhanu Pratap Singh · Senior Product Manager, Time · Strategy, MVP plan and PRD excerpt · December 2026

## 1. The problem

Pebl is the legal employer for workers in 185+ countries: 65 through its own entities and the rest through in-country partners, backed by 200+ local HR and legal experts. Alfie already carries a lot of support load: in June 2026, Pebl reported 83.5% overall support-ticket deflection and 98.2% on hiring and compliance questions, while time-off tickets had fallen 18% at that point (five months before Leave Forecasting shipped in November; I'd verify where time-off and leave ticket volume sits today in Week 1).

My read on that gap: questions deflect well because an answer changes nothing. A timesheet, leave request or expense claim changes someone's pay and can create a legal obligation for Pebl as employer, so a person checks most of them by hand before payroll cutoff: eyeballing clean timesheets, splitting overtime brackets, chasing fit notes and receipts, calculating state-vs-employer pay splits, and nudging late managers. A better chatbot won't close the gap. What's missing is a check between "employee submits" and "payroll pays" that Pebl can trust without a person in the loop.

### What users and Pebl's own help centre say

- **Delay is the top complaint.** "Delays" is the most-mentioned negative in Pebl's G2 reviews, and low-star reviews describe slow answers from the support inbox.
- **Slow turnaround creates compliance risk.** A 3-star Capterra reviewer says long turnaround times for both admins and employees put HR compliance at risk and frustrate employees. A Trustpilot reviewer says their accrued sick time was never approved.
- **Expenses run on two systems.** Employees submit in Expensify and Pebl's expense team approves. Compliant expenses are paid twice a month. Anything that fails local rules is grossed up as taxable pay and paid only with monthly payroll, and its status shows in the Global Work Platform instead of Expensify.

*Overall ratings are positive (G2 4.6, Capterra 4.4; Trustpilot 3.2 on a small sample), so these are signals to test with Pebl's ticket data in Week 1, not proof.*

### Sizing (directional, per 10,000 supported employees; validated in Week 1)

- **Today:** ~15,000 Time, Leave and Expense submissions a month. If ~65% need a specialist touch (~12 min routine, ~45 min statutory leave), that is **~2,200 specialist hours a month**: about 14 FTEs, or $12–18 per employee per month (3–4.5% of a $399 seat).
- **Outside check:** an EY survey for Paycom (2026) puts time-related payroll errors at ~$290k a year per 1,000 employees (~$24 per employee per month) and $339 per error. NFP's 2026 leave report finds half of US employers spend 3+ hours per leave case, so my 45 minutes per leave touch is conservative.
- **Prize:** if the 6 launch markets carry ~60% of the load and we remove 60% of touches there, we save **~800 hours a month (~36%)**. That is ~2.5x headroom in those markets, ~1.5x across the business.
- **Risk:** a wrong automated verdict is a wrong paycheck. California PAGA penalties are charged per employee per pay period; a Japan Article 36 violation carries up to ¥300k or 6 months' imprisonment plus possible public naming; in France it means back-pay of overtime premiums. For an EOR the bigger cost is the client's trust.

## 2. Why now, and where Pebl can win

| Provider | What it says it automates here | What that leaves open |
| --- | --- | --- |
| **Deel** ($599/seat) | Custom overtime rules in Global Payroll ("availability varies by country"). Announced in 2026: a PTO agent that checks policy and local law for managers, and Payroll AI that flags anomalies before the cycle. | As described, checks help managers and payroll teams after the employee submits. I'd confirm in a demo. |
| **Remote** ($699/seat) | Time tracking is mainly for records and affects pay only for overtime in some countries. Time-off requests follow a fixed monthly cutoff. | Little guidance while the employee is entering time. |
| **Oyster** | Automated workflows for time off and expenses. | Workflow routing rather than rule checking. |

- **Check at entry, and explain it to the employee.** Fixing a problem before submit is the cheapest point: no rework, no correction run (EY: $339 per error).
- **Pebl's own entities back the decision.** In its 65 owned entities, an auto-approval comes from the party that carries the legal liability.
- **Price makes efficiency matter more.** At $399 against $599–699, Pebl has the least room to absorb manual work per seat.
- **Compliance is Pebl's brand** (it markets itself as #1 for compliance on G2). A visible, explained check makes that tangible for client admins, the paying customer, and is a retention and win-rate story, not only a cost one.

**Why now:** Deel's PTO agent makes "AI that handles leave" table stakes in 2027 deals, and Pebl's own 18% shows the gap is still open.

## 3. Approach: AI handles the messy middle, rules decide, people handle exceptions

Even a 99%-accurate model produces 1,000 wrong decisions per 100,000 submissions. So the language model never makes the compliance call. Instead, Alfie handles the unstructured work where rigid forms fail, while a deterministic rules engine decides:

**Alfie (what the agent actually does).** (1) Turns plain-language requests in 50+ languages into structured submissions using contract and tenure context; (2) checks uploaded certificates and receipts *before* submit and hides clinical diagnoses from client admins (GDPR Art. 9); (3) explains blocks in plain language with 1-click compliant fixes; and (4) chases cutoff approvals and pre-assembles specialist cases. Never calculates pay, caps or tax. Before an explanation is shown, a check confirms it matches the engine's verdict; if it doesn't, Alfie falls back to a fixed template.

**Rules engine (the decision).** Versioned rules per jurisdiction, applied in order: statute → collective agreement / entity policy → client policy → individual contract. Reads from HRIS and the leave ledger rather than keeping its own copy. Returns pass, warn, block or send-to-specialist, plus the pay impact and an audit record.

**Routing (32 mapped HR touches, [full touch map ↗](https://github.com/bhanupsc-thakur/pebl-lifecycle-case-study/blob/main/docs/05-hr-touch-map-and-agent-scope.md)).** *Auto-clear* (est. 70–80%) goes straight to payroll · *Self-fix* (15–20%) is caught before submit · *Specialist review* (5–10%) arrives as a prepared case, while contested leave, disputes and legal filings intentionally stay human. In partner countries, where Pebl doesn't run payroll, nothing auto-clears: Alfie collects a complete, pre-checked packet for the partner instead.

## 4. Assumptions, what I'd test first, and what I cut

| # | Assumption | How I'd check it |
| --- | --- | --- |
| A1 | 6 owned-entity markets (US, UK, DE, FR, JP, CA) drive 55–65% of manual Time and Leave hours. | Week 1: 90 days of tickets and handle time by country and type. |
| A2 | 70–80% of timesheets and routine leave are clean once rules are encoded. | Advise mode over 2 payroll cycles (below). |
| A3 | 40%+ of specialist leave time is chasing documents and working out who pays what. | Week 2: shadow 8 specialists across regions. |
| A4 | Showing the rule before submit gets >75% of employees to fix issues themselves, without hurting CSAT. | Weeks 2–3: prototype test, 12 users (employees, admins, specialists). |
| A5 | Payroll can accept overtime and leave adjustments through an API without re-architecture. | Week 1: spike with Payroll and HRIS engineering. Biggest delivery risk. |

**Launch gate:** from Week 6 the checks run live in advise mode (people still approve everything), which doubles as shadow mode. Auto-clear turns on per market only after 2 monthly payroll cycles show ≥99.5% agreement with specialists, zero passes of anything a specialist blocked, and extraction F1 ≥98.5% on a labeled set of real Pebl requests.

I built a working version of the rules engine and a test harness to show how these gates would run in CI (linked above). Its test cases are synthetic ones I wrote, so the harness shows the mechanism. It is not evidence that the targets are reachable on Pebl's data.

| Not in MVP | Why | When |
| --- | --- | --- |
| **All 185 countries** | Encoding every labor code up front delays launch by a year; long-tail countries have little volume and run on partner payroll. | 6 markets in MVP → 20+ in Phase 2; partner packets elsewhere. |
| **Expenses in Phase 1** | Overtime and leave errors are wage violations; expense errors cost money (gross-up, slower payment) but are fixable. Time and Leave are also the core of this role. | Phase 2, same engine. If Week-1 data shows expenses cost more hours, I'd swap the order. |
| **Replacing Expensify** | Receipt capture already works and employees know it. The problem is what happens after capture. | Phase 2 adds the check and one status view on top. |
| **AI doing the math or government filings** | Models get boundary math wrong; government portals change without notice. | Engine computes; specialists sign filings using the prepared case. |

## 5. Plan

- **Weeks 1–5: build.** Data audit, payroll API spike, rules for France, California and Japan, which cover three different kinds of overtime rule.
- **Week 6: first value ships.** The timesheet pre-check and prepared specialist cases go live in those 3 markets in advise mode. Employees see limits and pay impact before submitting, and specialists get cases with documents attached. Nothing auto-clears, so the risk is low.
- **Weeks 6–14: prove it.** The live checks are compared with specialists' decisions across 2 monthly payroll cycles. Germany, the UK and Canada are added, with split-payer leave and holiday-expiry rules. Auto-clear turns on market by market from ~Week 14.
- **Weeks 15–26: expenses and 20+ markets.** A rule-authoring tool lets Legal Ops add countries and yearly law changes; each rule pack needs ≥25 test cases and a 30-day replay before release.
- **Months 7–12: cross-module checks.** Work logged during leave, travel that triggers tax residency, and alerts 10 days before cutoff.

### Expenses in Phase 2: move claims onto the fast path

Keep Expensify for capture. Run the rules engine when the receipt is uploaded: Alfie reads it, and the engine checks full-invoice thresholds (e.g. Germany above €250), VAT IDs, meal caps and mileage rates, so the employee fixes a missing invoice before submitting rather than after the expense team rejects it. More claims then qualify for the twice-monthly payout instead of being grossed up into monthly payroll, and every expense gets one status in the Global Work Platform. Measures: share of claims paid on the fast path, grossed-up claims per 1,000 employees (each one costs the client the tax on top), and expense-team touches.

## 6. PRD excerpt: Timesheet pre-check and leave assistant

| ID | User | Requirement |
| --- | --- | --- |
| FR-1 | Employee | As hours are entered, show progress against local limits, the overtime split and the gross pay impact (incl. public holidays) in <200ms. The form adapts to the contract (e.g., France hourly vs. *forfait jours* day count with rest-period attestation). "Why?" shows the rule and its source. |
| FR-2 | Employee | A warning asks for confirmation; a block stops submission and offers "adjust to the limit", "request an exception" (e.g., Japan special clause) or "ask a specialist" with context attached. |
| FR-3 | Employee | Leave assistant (builds on Nov 2026 Leave Forecasting): describe the leave in plain language → dates, job-protection period, who pays what, missing documents. Medical details are hidden from client admins (GDPR Art. 9). Reminds staff to use holiday before it would lapse (Germany: the employer must remind in good time, per BAG/CJEU case law on BUrlG §7). |
| FR-4 | Client admin | Clean items batch-approve in one click. Reminders at 72h and 24h before cutoff (24h goes to a backup admin). At cutoff, base pay runs on time; unapproved overtime moves to the next cycle *only where local pay-timing law allows*, otherwise it escalates to a specialist. |
| FR-5 | Local specialist | Queue shows only exceptions, each with verified documents, applicable rules, deadlines and pay impact; one-click approve and sync to payroll. |

**Edge cases:** edits after payroll lock create an adjustment dated to the original period; inherited tenure after acquisitions; shifts crossing midnight or a regional holiday use the work location's time zone; unmapped collective agreements or engine timeouts always route to a specialist and never pass silently.

## 7. How we'd know it worked

**North star: Compliant Straight-Through Rate**, the share of Time and Leave submissions paid correctly with no specialist touch and no later correction. Baseline is unknown; the 65% touch estimate implies it's at most ~35%. Measure in Week 1. Target ≥70% in launch markets by month 6.

| Area | Metric | Target (launch markets, month 6) |
| --- | --- | --- |
| **Ops load** | Specialist touches per 1k employees per month | −60% (~800 hrs per 10k) |
| **Speed** | Median time to approval: timesheets / leave plan | <6h / <24h (baseline measured Week 1) |
| **Compliance (hard gate)** | Breaches found by specialists re-checking a random 2% of auto-cleared items each week | 0. Any miss pauses auto-clear for that rule pack. |
| **Agent quality** | Self-fix rate; specialist prepared-case acceptance without rework; explanation-check match | ≥75%; ≥90%; 100% |
| **Quality & gaming** | Wrongful blocks / later payroll corrections / hours bunching just under caps (44.5–45h JP, 7.9h CA) | <3% / <0.5% / alert Legal Ops |
| **Real deflection** | Time-off ticket deflection (18% in June 2026); CSAT paired with ticket-reopen / repeat-contact rate (guards against "bad deflection") | ≥65%; ≥4.6/5; no rise in reopens |

**Sources:** Pebl Alfie Workforce Agent announcement (Jun 2026) and platform updates; Pebl help centre, Expensify reimbursement and non-compliant expense FAQs; Capterra and G2 reviews of Pebl, as summarized by Gloroots and The Best EOR (Nov–Dec 2026); Deel, "The Big Deel 2026" and Time Tracking pages; Remote Help Center, "Who needs to track work hours?"; Multiplier, Pebl review (pricing comparison); EY survey for Paycom, Oct 2026; NFP 2026 US Leave Management Report.

### Source links

- Pebl, Alfie Workforce Agent announcement (Jun 2026): https://hellopebl.com/news/pebl-says-hr-chatbot-era-ending-alfie-evolves-assistant-workforce-agent/
- Pebl platform updates: https://hellopebl.com/platform-updates/
- Pebl help centre, Expensify reimbursement FAQs: https://help.hellopebl.com/en-US/pebl/article/2ZVIW3B9-expensify-viewing-reports-and-reimbursement-faqs
- Pebl help centre, non-compliant expenses FAQs: https://help.hellopebl.com/en-US/pebl/article/efsMMbUI-expensify-noncompliant-and-rejected-expenses-faqs
- Capterra reviews of Pebl: https://www.capterra.com/p/268331/Velocity-Global/
- The Best EOR, Pebl review (summary of G2 and Trustpilot low-star reviews): https://thebesteor.com/eor-reviews/pebl/
- Gloroots, Pebl G2 review analysis: https://www.gloroots.com/blog/velocity-global-reviews
- Deel, The Big Deel 2026: https://www.deel.com/blog/big-deel-recap-2026/
- Deel, Time Tracking: https://www.deel.com/solutions/payroll/time-tracking/
- Remote Help Center, Who needs to track work hours?: https://support.remote.com/eor/employee-time-and-attendance/who-needs-to-track-work-hours
- Multiplier, Pebl review with pricing comparison: https://www.usemultiplier.com/compare/review-of-pebl-eor
- EY survey for Paycom (Oct 2026): https://www.businesswire.com/news/home/20261015000761/en/EY-Survey-Cost-Per-Payroll-Error-Climbs-to-%24339-Average-for-Companies
- NFP 2026 US Leave Management Report: https://www.nfp.com/media/y3ea1zr3/25-cb-cb-gen-308786-leave-management_hr-report.pdf
