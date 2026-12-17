Pebl · Core Employee Experience & Workforce Management · Case Study

# Lifecycle Guard: Automating Time, Leave & Expenses for Pebl's Global Workforce

Bhanu Pratap Singh · Senior Product Manager, Time · Strategy, MVP plan and PRD excerpt · December 2026

## 1. The problem

Pebl is the legal employer for workers in 185+ countries: 65 through its own entities and the rest through in-country partners, backed by 200+ local HR and legal experts. Alfie already carries a lot of support load: in June 2026, Pebl reported 83.5% overall support-ticket deflection and 98.2% on hiring and compliance questions, while time-off tickets had fallen 18% at that point (five months before Leave Forecasting shipped in November—I'd verify where time-off and LOA ticket volume sits today in Week 1).

My read on that gap: questions deflect well because an answer changes nothing. A timesheet, leave request or expense claim changes someone's pay and can create a legal obligation for Pebl as employer, so today a local specialist checks most of them by hand before payroll cutoff—eyeballing clean timesheets, splitting overtime brackets, chasing fit notes and receipts, calculating state-vs-employer pay splits, and nudging late managers. A better chatbot won't close the gap. What's missing is a check between "employee submits" and "payroll pays" that Pebl can trust without a person in the loop.

### Sizing (directional, per 10,000 supported employees; validated in Week 1)

- **Today:** ~15,000 Time, Leave and Expense submissions a month. If ~65% need a specialist touch (~12 min routine, ~45 min statutory leave), that is **~2,200 specialist hours a month**: about 14 FTEs, or $12–18 per employee per month (3–4.5% of a $399 seat).
- **Prize:** if the 6 launch markets carry ~60% of that load and we remove 60% of touches there, we save **~800 hours a month (~36% of the total)**. The launch markets could grow ~2.5x before needing more specialists; across all markets that is ~1.5x.
- **Risk:** a wrong automated verdict is a wrong paycheck. Exposure varies by country: in California, PAGA penalties are charged per employee per pay period; in Japan, an Article 36 violation carries up to ¥300k or 6 months' imprisonment, plus possible public naming; in France, it means back-pay of overtime premiums. For an EOR, the bigger cost is losing the client's trust.

| User | Today | With Lifecycle Guard |
| --- | --- | --- |
| **Supported employee** | Doesn't know local rules until something is rejected; unclear leave pay; waits days. | Sees the rule and the pay impact before submitting; most items approved same day. |
| **Client admin / manager** | Unsure whether approving overtime or leave abroad is legal; late approvals hold up payroll. | Items marked as already checked against local law; batch-approve the clean ones; reminders before cutoff. |
| **Pebl local HR specialist** | Workload grows with headcount; cutoff crunch; chasing documents. | Only sees real exceptions, each arriving with documents, the applicable rules and the pay impact. |

## 2. Approach: AI handles the messy middle, rules decide, people handle exceptions

Even a 99%-accurate model produces 1,000 wrong decisions per 100,000 submissions. So the language model never makes the compliance call. Instead, Alfie handles the unstructured work where rigid forms fail, while a deterministic rules engine decides:

**Alfie (what the agent actually does).** (1) Turns plain-language requests in 50+ languages into structured submissions using contract and tenure context; (2) checks uploaded certificates and receipts *before* submit and hides clinical diagnoses from client admins (GDPR Art. 9); (3) explains blocks in plain language with 1-click compliant fixes; and (4) chases cutoff approvals and pre-assembles specialist cases. Never calculates pay, caps or tax. Before an explanation is shown, a check confirms it matches the engine's verdict; if it doesn't, Alfie falls back to a fixed template.

**Rules engine (the decision).** Versioned rules per jurisdiction, applied in order: statute → collective agreement / entity policy → client policy → individual contract. Reads from HRIS and the leave ledger rather than keeping its own copy. Returns pass, warn, block or send-to-specialist, plus the pay impact and an audit record.

**Routing (mapping 32 manual HR touches — see [HR Touch Map](./05-hr-touch-map-and-agent-scope.md)).** *Auto-clear* (est. 70–80%) goes straight to payroll · *Self-fix* (15–20%) is caught before submit · *Specialist review* (5–10%) arrives as a prepared case, while contested leave, disputes and legal filings intentionally stay human. In partner countries, where Pebl doesn't run payroll, nothing auto-clears: Alfie collects a complete, pre-checked packet for the partner instead.

## 3. Assumptions, what I'd test first, and what I cut

| # | Assumption | How I'd check it |
| --- | --- | --- |
| A1 | 6 owned-entity markets (US, UK, DE, FR, JP, CA) drive 55–65% of manual Time and Leave hours. | Week 1: 90 days of ticket and handle-time data by country and type. |
| A2 | 70–80% of timesheets and routine leave are clean once rules are encoded. | Shadow mode over 2 real payroll cycles (below). |
| A3 | 40%+ of specialist leave time goes to chasing documents and working out who pays what. | Week 2: shadow 8 specialists across regions. |
| A4 | Showing the rule before submit gets >75% of employees to fix issues themselves, without hurting CSAT. | Weeks 2–3: prototype test, 12 users (employees, admins, specialists). |
| A5 | Payroll can accept overtime and leave adjustments through an API without re-architecture. | Week 1: spike with Payroll and HRIS engineering. Biggest delivery risk. |

**Launch gate (shadow mode, Weeks 5–12, 2 monthly payroll cycles in FR, US-CA and JP):** the engine runs silently next to specialists. Auto-clear turns on per market only if it agrees with specialists ≥99.5% of the time, never passes something a specialist blocked, and extraction scores F1 ≥98.5% on a labeled set of real Pebl requests.

I built a working version of the rules engine and a test harness to show how these gates would run in CI (linked above). Its test cases are synthetic ones I wrote, so the harness shows the mechanism. It is not evidence that the targets are reachable on Pebl's data.

| Not in MVP | Why | When |
| --- | --- | --- |
| **All 185 countries** | Encoding every labor code up front delays launch by a year; long-tail countries have little volume and run on partner payroll. | 6 markets in MVP → 20+ in Phase 2; partner packets elsewhere. |
| **Expenses in Phase 1** | Overtime and leave errors are wage violations; expense errors are usually fixable next cycle. Also the core of a Time PM's charter. | Phase 2, on the same engine. If Week-1 data shows expenses cost more hours, I'd swap the order. |
| **AI doing the math or filing with governments** | Models get boundary math wrong; government portals change without notice. | Engine computes; specialists sign filings using the prepared case. |
| **Importing client handbooks automatically** | Handbooks often fall below local minimums, so importing them would encode illegal defaults. | Guided policy setup that enforces statutory floors, with admin sign-off. |

## 4. MVP plan

- **Phase 1 (Weeks 1–12): Time and statutory leave in 6 owned-entity markets.** Chosen to cover 4 different kinds of rules: daily overtime and exempt status (US-CA/FLSA); a 35-hour week with 25%/50% tiers and *forfait jours* (France); multi-window caps (Japan Art. 36: 45h/month, 360h/year, special clause up to 720h/year with 80h 2–6-month average and <100h in any month); and split-payer leave plus holiday expiry rules (Germany, UK, Canada). Ships the rules engine, timesheet pre-check, leave assistant, specialist queue and shadow mode.
- **Phase 2 (Weeks 13–24): expenses and 20+ markets.** Receipt reading plus deterministic VAT/GST, meal-cap and mileage checks on the same engine. A rule-authoring tool lets Legal Ops add countries and annual law changes; each rule pack needs ≥25 test cases and a 30-day replay before release.
- **Phase 3 (Months 6–12): cross-module checks.** Work logged during leave, travel that triggers tax residency, and alerts 10 days before cutoff.

## 5. PRD excerpt: Timesheet pre-check and leave assistant

| ID | User | Requirement |
| --- | --- | --- |
| FR-1 | Employee | As hours are entered, show progress against local limits, the overtime split and the gross pay impact (incl. public holidays) in <200ms. The form adapts to the contract (e.g., France hourly vs. *forfait jours* day count with rest-period attestation). "Why?" shows the rule and its source. |
| FR-2 | Employee | A warning asks for confirmation; a block stops submission and offers "adjust to the limit", "request an exception" (e.g., Japan special clause) or "ask a specialist" with context attached. |
| FR-3 | Employee | Leave assistant (builds on Nov 2026 Leave Forecasting): describe the leave in plain language → dates, job-protection period, who pays what, missing documents. Medical details are hidden from client admins (GDPR Art. 9). Warns before holiday expires (Germany: the employer must notify the employee before carried-over leave lapses, per BAG/CJEU case law on BUrlG §7). |
| FR-4 | Client admin | Clean items batch-approve in one click. Reminders at 72h and 24h before cutoff (24h goes to a backup admin). At cutoff, base pay runs on time; unapproved overtime moves to the next cycle *only where local pay-timing law allows*, otherwise it escalates to a specialist. |
| FR-5 | Local specialist | Queue shows only exceptions, each with verified documents, applicable rules, deadlines and pay impact; one-click approve and sync to payroll. |

**Edge cases:** edits after payroll lock create an adjustment dated to the original period; inherited tenure after acquisitions; shifts crossing midnight or a regional holiday use the work location's time zone; unmapped collective agreements or engine timeouts always route to a specialist and never pass silently.

## 6. How we'd know it worked

**North star: Compliant Straight-Through Rate**, the share of Time and Leave submissions paid correctly with no specialist touch and no later correction. Baseline is unknown; the 65% touch estimate implies it's at most ~35%. Measure in Week 1. Target ≥70% in launch markets by month 6.

| Area | Metric | Target (launch markets, 6 months) |
| --- | --- | --- |
| **Ops load** | Specialist touches per 1k employees per month | −60% (~800 hrs per 10k) |
| **Speed** | Median time to approval: timesheets / leave plan | <6h / <24h (baseline measured Week 1) |
| **Compliance (hard gate)** | Breaches found by specialists re-checking a random 2% of auto-cleared items each week | 0. Any miss pauses auto-clear for that rule pack. |
| **Agent quality** | Self-fix rate; specialist prepared-case acceptance without rework; explanation-check match | ≥75%; ≥90%; 100% |
| **Quality & gaming** | Wrongful blocks / later payroll corrections / hours bunching just under caps (44.5–45h JP, 7.9h CA) | <3% / <0.5% / alert Legal Ops |
| **Real deflection** | Employee & admin CSAT paired with ticket-reopen / repeat-contact rate (guards against "bad deflection") | ≥4.6/5; no rise in reopens |
