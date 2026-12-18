import {
  evaluateTimesheetDeterministic,
  evaluateLoaAndPtoDeterministic,
  evaluateExpenseDeterministic,
  resolvePolicyPrecedence
} from './engine.mjs';

export function runPolicyGraphGoldenEvals() {
  const cases = [
    // --- JAPAN ARTICLE 36 (JP-LSA-2026.2) ---
    {
      id: 'JP-01', category: 'Japan Art. 36', name: 'Compliant week under 42h MTD OT auto-clears',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'JP', dailyHours: [8, 8, 8.5, 9, 8.5], hourlyRate: 4500, priorMtdOt: 38 });
        return { pass: r.verdict === 'PASS' && r.routingTier === 'TIER_0_AUTO_CLEAR' && r.accumulators.mtdOt === 40, actual: `${r.verdict} (${r.accumulators.mtdOt}h MTD)` };
      }
    },
    {
      id: 'JP-02', category: 'Japan Art. 36', name: 'Exact 45.0h MTD OT triggers SOFT_WARN (not HARD_BLOCK)',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'JP', dailyHours: [8, 8, 9, 9.5, 11.5], hourlyRate: 4500, priorMtdOt: 39 });
        return { pass: r.verdict === 'SOFT_WARN' && r.accumulators.mtdOt === 45, actual: `${r.verdict} (${r.accumulators.mtdOt}h MTD)` };
      }
    },
    {
      id: 'JP-03', category: 'Japan Art. 36', name: '45.5h MTD OT exceeds standard cap -> HARD_BLOCK (Special Clause)',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'JP', dailyHours: [8, 8, 9, 10, 11.5], hourlyRate: 4500, priorMtdOt: 39, specialClauseMonthsUsed: 2 });
        return { pass: r.verdict === 'HARD_BLOCK' && r.violations.includes('JP_ART36_MONTHLY_STD_45H_EXCEEDED'), actual: `${r.verdict} (${r.accumulators.mtdOt}h MTD)` };
      }
    },
    {
      id: 'JP-04', category: 'Japan Art. 36', name: 'Over 60h/mo OT triggers mandatory +50% statutory multiplier',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'JP', dailyHours: [10, 10, 10, 10, 10], hourlyRate: 4000, priorMtdOt: 55, specialClauseMonthsUsed: 1 });
        const line150 = r.payrollLines.find(l => l.code === 'JP_OT_150_OVER60');
        return { pass: Boolean(line150) && line150.hours === 5 && line150.amount === 30000, actual: line150 ? `JP_OT_150_OVER60: ${line150.hours}h = ¥${line150.amount}` : 'missing' };
      }
    },
    {
      id: 'JP-05', category: 'Japan Art. 36', name: 'Rolling 2–6mo avg > 80h triggers non-overridable HARD_BLOCK_NO_OVERRIDE',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'JP', dailyHours: [10, 10, 10, 10, 10], hourlyRate: 4500, priorMtdOt: 40, rolling2to6MoAvg: 79.5 });
        return { pass: r.verdict === 'HARD_BLOCK_NO_OVERRIDE' && r.violations.includes('JP_ART36_ROLLING_80H_AVG_EXCEEDED'), actual: `${r.verdict} (${r.accumulators.newRollingAvg}h avg)` };
      }
    },
    {
      id: 'JP-06', category: 'Japan Art. 36', name: 'Annual YTD > 720h triggers non-overridable HARD_BLOCK_NO_OVERRIDE',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'JP', dailyHours: [10, 10, 10, 10, 10], hourlyRate: 4500, priorMtdOt: 30, ytdOt: 715 });
        return { pass: r.verdict === 'HARD_BLOCK_NO_OVERRIDE' && r.violations.includes('JP_ART36_ANNUAL_720H_EXCEEDED'), actual: `${r.verdict} (${r.accumulators.newYtdOt}h YTD)` };
      }
    },
    {
      id: 'JP-07', category: 'Japan Art. 36', name: '6/6 Special Clause months exhausted blocks >45h with no override',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'JP', dailyHours: [9, 9.5, 9.5, 10, 10], hourlyRate: 4500, priorMtdOt: 39, specialClauseMonthsUsed: 6 });
        return { pass: r.verdict === 'HARD_BLOCK_NO_OVERRIDE' && r.violations.includes('JP_ART36_6_SPECIAL_MONTHS_EXHAUSTED'), actual: r.verdict };
      }
    },
    {
      id: 'JP-08', category: 'Japan Art. 36', name: 'Statutory Rest Day worked applies +35% integer JPY premium + night +25%',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'JP', dailyHours: [8, 8, 8, 8, 10], hourlyRate: 4500, publicHolidayDayIndex: 4, nightHours: 2, priorMtdOt: 10 });
        const hol = r.payrollLines.find(l => l.code === 'JP_HOL_135');
        const night = r.payrollLines.find(l => l.code === 'JP_NIGHT_025');
        return { pass: hol?.amount === 60750 && Number.isInteger(hol.amount) && night?.amount === 2250, actual: `Holiday ¥${hol?.amount}, Night ¥${night?.amount}` };
      }
    },

    // --- FRANCE CODE DU TRAVAIL (FR-CDT-2026.4) ---
    {
      id: 'FR-01', category: 'France 35h / RTT', name: 'Standard 35.0h week auto-clears with zero OT',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'FR', dailyHours: [7, 7, 7, 7, 7], hourlyRate: 42 });
        return { pass: r.verdict === 'PASS' && r.grossPay === 1470 && r.payrollLines.length === 1, actual: `${r.verdict} €${r.grossPay}` };
      }
    },
    {
      id: 'FR-02', category: 'France 35h / RTT', name: '39.0h week computes 4h @ 125% (+€210) and auto-clears',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'FR', dailyHours: [7, 8, 8, 8, 8], hourlyRate: 42 });
        const ot25 = r.payrollLines.find(l => l.code === 'FR_OT_125');
        return { pass: r.verdict === 'PASS' && ot25?.hours === 4 && ot25?.amount === 210, actual: `${r.verdict} OT25=€${ot25?.amount}` };
      }
    },
    {
      id: 'FR-03', category: 'France 35h / RTT', name: '45.0h week splits 8h @ 125% + 2h @ 150% and emits SOFT_WARN',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'FR', dailyHours: [9, 9, 9, 9, 9], hourlyRate: 40 });
        const ot25 = r.payrollLines.find(l => l.code === 'FR_OT_125');
        const ot50 = r.payrollLines.find(l => l.code === 'FR_OT_150');
        return { pass: r.verdict === 'SOFT_WARN' && ot25?.hours === 8 && ot50?.hours === 2 && ot50?.amount === 120, actual: `${r.verdict} 25%:${ot25?.hours}h, 50%:${ot50?.hours}h` };
      }
    },
    {
      id: 'FR-04', category: 'France 35h / RTT', name: '10.5h single day breaches French 10h daily statutory max -> HARD_BLOCK',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'FR', dailyHours: [7, 7, 7, 7, 10.5], hourlyRate: 42 });
        return { pass: r.verdict === 'HARD_BLOCK' && r.violations.includes('FR_DAILY_MAX_10H_EXCEEDED'), actual: `${r.verdict} (${r.violations.join(',')})` };
      }
    },
    {
      id: 'FR-05', category: 'France 35h / RTT', name: '49.0h week breaches French 48h weekly statutory max -> HARD_BLOCK',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'FR', dailyHours: [10, 10, 10, 10, 9], hourlyRate: 42 });
        return { pass: r.verdict === 'HARD_BLOCK' && r.violations.includes('FR_WEEKLY_MAX_48H_EXCEEDED'), actual: r.verdict };
      }
    },
    {
      id: 'FR-06', category: 'France 35h / RTT', name: 'Forfait Jours (218d) passes with rest attestation, blocks without it',
      run: () => {
        const ok = evaluateTimesheetDeterministic({ country: 'FR', contract: { regime: 'FORFAIT_JOURS' }, dailyHours: [9, 9, 9, 9, 9], restPeriodAttested: true });
        const bad = evaluateTimesheetDeterministic({ country: 'FR', contract: { regime: 'FORFAIT_JOURS' }, dailyHours: [9, 9, 9, 9, 9], restPeriodAttested: false });
        return { pass: ok.verdict === 'PASS' && bad.verdict === 'HARD_BLOCK', actual: `attested=${ok.verdict}, unattested=${bad.verdict}` };
      }
    },
    {
      id: 'FR-07', category: 'France 35h / RTT', name: 'Jour Férié (Public Holiday) worked applies +100% (2.0x) multiplier',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'FR', dailyHours: [7, 7, 7, 7, 7], hourlyRate: 40, publicHolidayDayIndex: 4 });
        const hol = r.payrollLines.find(l => l.code === 'FR_HOL_200');
        return { pass: hol?.hours === 7 && hol?.amount === 560, actual: `FR_HOL_200=€${hol?.amount}` };
      }
    },

    // --- US CALIFORNIA (US-CA-LC510-2026.1) ---
    {
      id: 'US-01', category: 'US FLSA / CA', name: 'CA Daily OT triggers on 10h day even when weekly total is 38h (<40h)',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'US-CA', dailyHours: [8, 10, 8, 6, 6], hourlyRate: 60 });
        const ot = r.payrollLines.find(l => l.code === 'US_CA_OT_150');
        return { pass: r.verdict === 'SOFT_WARN' && ot?.hours === 2 && ot?.amount === 180, actual: `${r.verdict} OT=${ot?.hours}h ($${ot?.amount})` };
      }
    },
    {
      id: 'US-02', category: 'US FLSA / CA', name: 'CA >12h day triggers 2.0x double-time + missed meal triggers §226.7 1h penalty',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'US-CA', dailyHours: [8, 8, 13, 8, 7], hourlyRate: 60, missedMealBreak: true });
        const dt = r.payrollLines.find(l => l.code === 'US_CA_DT_200');
        const meal = r.payrollLines.find(l => l.code === 'US_CA_MEAL_PENALTY');
        return { pass: r.verdict === 'HARD_BLOCK' && dt?.hours === 1 && dt?.amount === 120 && meal?.amount === 60, actual: `${r.verdict} DT=$${dt?.amount}, Meal=$${meal?.amount}` };
      }
    },
    {
      id: 'US-03', category: 'US FLSA / CA', name: 'CA 7th consecutive workday pays first 8h @ 1.5x and >8h @ 2.0x',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'US-CA', dailyHours: [6, 6, 6, 6, 6, 6, 10], hourlyRate: 50, seventhConsecutiveDay: true });
        const ot = r.payrollLines.find(l => l.code === 'US_CA_OT_150');
        const dt = r.payrollLines.find(l => l.code === 'US_CA_DT_200');
        return { pass: r.verdict === 'HARD_BLOCK' && ot?.hours === 8 && dt?.hours === 2, actual: `7th day OT=${ot?.hours}h, DT=${dt?.hours}h` };
      }
    },
    {
      id: 'US-04', category: 'US FLSA / CA', name: 'FLSA Exempt contract classification bypasses hourly OT calculations cleanly',
      run: () => {
        const r = evaluateTimesheetDeterministic({ country: 'US-CA', contract: { classification: 'FLSA_EXEMPT' }, dailyHours: [10, 11, 10, 10, 10], hourlyRate: 75 });
        return { pass: r.verdict === 'PASS' && r.payrollLines[0].code === 'US_SALARY_EXEMPT', actual: `${r.verdict} (${r.payrollLines[0].code})` };
      }
    },

    // --- LOA, PTO ROLLOVER & TENURE INHERITANCE (DE / GB) ---
    {
      id: 'LOA-01', category: 'LOA & PTO Rules', name: 'Germany Mutterschutz blocks work during mandatory 8wk post-birth period',
      run: () => {
        const r = evaluateLoaAndPtoDeterministic({ country: 'DE', type: 'MATERNITY_WORK_CHECK', workingDuringMutterschutz: true });
        return { pass: r.verdict === 'HARD_BLOCK_NO_OVERRIDE' && r.code === 'DE_POST_BIRTH_WORK_PROHIBITED', actual: r.verdict };
      }
    },
    {
      id: 'LOA-02', category: 'LOA & PTO Rules', name: 'Germany BUrlG §7: carried-over leave cannot lapse without prior employer notice (BAG / CJEU case law)',
      run: () => {
        const blocked = evaluateLoaAndPtoDeterministic({ country: 'DE', type: 'PTO_EXPIRY_CHECK', writtenForfeitureNoticeSent: false });
        const ok = evaluateLoaAndPtoDeterministic({ country: 'DE', type: 'PTO_EXPIRY_CHECK', writtenForfeitureNoticeSent: true });
        return { pass: blocked.verdict === 'HARD_BLOCK' && !blocked.canForfeit && ok.verdict === 'PASS' && ok.canForfeit, actual: `noNotice=${blocked.verdict}, noticeSent=${ok.verdict}` };
      }
    },
    {
      id: 'LOA-03', category: 'LOA & PTO Rules', name: 'Germany sick leave >42 days escalates to Local HR for Krankengeld transition',
      run: () => {
        const r = evaluateLoaAndPtoDeterministic({ country: 'DE', type: 'SICK_LEAVE', sickDays: 45 });
        return { pass: r.verdict === 'ESCALATE_HR' && r.payer === 'KRANKENKASSE_STATE', actual: `${r.verdict} (${r.payer})` };
      }
    },
    {
      id: 'LOA-04', category: 'LOA & PTO Rules', name: 'UK Sick Leave enforces NHS Fit Note only after Day 7 (Apr 2026 Day-1 SSP £123.25/wk)',
      run: () => {
        const d5 = evaluateLoaAndPtoDeterministic({ country: 'GB', type: 'SICK_LEAVE', sickDays: 5, fitNoteUploaded: false });
        const d10NoDoc = evaluateLoaAndPtoDeterministic({ country: 'GB', type: 'SICK_LEAVE', sickDays: 10, fitNoteUploaded: false });
        const d10Doc = evaluateLoaAndPtoDeterministic({ country: 'GB', type: 'SICK_LEAVE', sickDays: 10, fitNoteUploaded: true });
        return { pass: d5.verdict === 'PASS' && d5.sspPayableFromDay === 1 && d5.sspWeeklyRateGbp === 123.25 && d10NoDoc.verdict === 'HARD_BLOCK' && d10Doc.verdict === 'PASS', actual: `5d=${d5.verdict} (Day-${d5.sspPayableFromDay} £${d5.sspWeeklyRateGbp}), 10dNoDoc=${d10NoDoc.verdict}, 10dDoc=${d10Doc.verdict}` };
      }
    },
    {
      id: 'LOA-05', category: 'LOA & PTO Rules', name: 'M&A / Contractor-to-EOR Tenure Inheritance preserves statutory parental eligibility',
      run: () => {
        const r = evaluateLoaAndPtoDeterministic({ country: 'GB', type: 'STATUTORY_PARENTAL_ELIGIBILITY', peblTenureMonths: 1, inheritedTenureMonths: 18 });
        return { pass: r.verdict === 'PASS' && r.effectiveTenureMonths === 18 && r.eligible, actual: `effectiveTenure=${r.effectiveTenureMonths}mo (${r.verdict})` };
      }
    },

    // --- PHASE 2 EXPENSE TAX GUARD (SHARED RULES ENGINE) ---
    {
      id: 'EXP-01', category: 'Phase 2 Expenses', name: 'Germany hospitality: ≤€250 small receipt passes with attendees; >€250 (€285) requires full VAT ID + attendees',
      run: () => {
        const smallOk = evaluateExpenseDeterministic({ country: 'DE', category: 'HOSPITALITY', amount: 185, vatId: '', attendeesPresent: true });
        const overBad = evaluateExpenseDeterministic({ country: 'DE', category: 'HOSPITALITY', amount: 285, vatId: '', attendeesPresent: false });
        const overGood = evaluateExpenseDeterministic({ country: 'DE', category: 'HOSPITALITY', amount: 285, vatId: 'DE298441092', attendeesPresent: true });
        return { pass: smallOk.verdict === 'PASS' && overBad.verdict === 'HARD_BLOCK' && overBad.vatDeductionBlocked === true && overGood.verdict === 'PASS' && overGood.deductiblePct === 70, actual: `€185=${smallOk.verdict}, €285noVAT=${overBad.verdict}, €285withVAT=${overGood.verdict}` };
      }
    },
    {
      id: 'EXP-02', category: 'Phase 2 Expenses', name: 'UK HMRC Mileage shifts rate from £0.45/mi to £0.25/mi cleanly across 10,000-mile cap',
      run: () => {
        const r = evaluateExpenseDeterministic({ country: 'GB', category: 'MILEAGE', miles: 200, ytdMiles: 9900 });
        return { pass: r.verdict === 'PASS' && r.underCapMiles === 100 && r.overCapMiles === 100 && r.payout === 70, actual: `£${r.payout} (100@45p + 100@25p)` };
      }
    },
    {
      id: 'EXP-03', category: 'Phase 2 Expenses', name: 'Japan public rail transit: <¥30,000 exempt from Qualified Invoice; ≥¥30,000 requires T+13 invoice ID',
      run: () => {
        const under = evaluateExpenseDeterministic({ country: 'JP', category: 'TRANSIT', amount: 14170, qualifiedInvoiceId: '' });
        const overBad = evaluateExpenseDeterministic({ country: 'JP', category: 'TRANSIT', amount: 35000, qualifiedInvoiceId: '' });
        const overGood = evaluateExpenseDeterministic({ country: 'JP', category: 'TRANSIT', amount: 35000, qualifiedInvoiceId: 'T1010401089281' });
        return { pass: under.verdict === 'PASS' && overBad.verdict === 'HARD_BLOCK' && overGood.verdict === 'PASS', actual: `¥14.2k=${under.verdict}, ¥35kNoID=${overBad.verdict}, ¥35kWithID=${overGood.verdict}` };
      }
    },
    {
      id: 'EXP-04', category: 'Phase 2 Expenses', name: 'France URSSAF 2026 meal cap (€21.40): €19 passes tax-free; €30 splits €21.40 exempt + €8.60 taxable',
      run: () => {
        const within = evaluateExpenseDeterministic({ country: 'FR', category: 'MEAL_ALLOWANCE', amount: 19.0 });
        const over = evaluateExpenseDeterministic({ country: 'FR', category: 'MEAL_ALLOWANCE', amount: 30.0 });
        return { pass: within.verdict === 'PASS' && within.taxableExcess === 0 && over.verdict === 'SOFT_WARN' && over.taxFreeAmount === 21.4 && over.taxableExcess === 8.6, actual: `€19=${within.verdict}, €30=${over.verdict} (€${over.taxFreeAmount} exempt + €${over.taxableExcess} taxable)` };
      }
    },

    // --- ARCHITECTURAL INVARIANTS & FAIL-SAFE ROUTING ---
    {
      id: 'INV-01', category: 'Policy Invariants', name: '4-Layer Precedence MAX/MIN invariant prevents client policy from undercutting statutory floor',
      run: () => {
        const r = resolvePolicyPrecedence({ statutoryFloor: 25, cbaFloor: 25, clientEntitlement: 15, statutoryCap: 48, clientCap: 55 });
        return { pass: r.effectiveEntitlement === 25 && r.effectiveCap === 48 && r.clientAttemptedIllegalFloor && r.floorEnforced && r.capEnforced, actual: `entitlement=${r.effectiveEntitlement}d, cap=${r.effectiveCap}h` };
      }
    },
    {
      id: 'INV-02', category: 'Policy Invariants', name: 'Unmapped CBA fails safe to specialist review; Partner entity routes to partner handoff packet',
      run: () => {
        const unmapped = evaluateTimesheetDeterministic({ country: 'FR', cbaMapped: false, dailyHours: [7, 7, 7, 7, 7] });
        const partner = evaluateTimesheetDeterministic({ country: 'BR', entityType: 'PARTNER_ICP', dailyHours: [8, 8, 8, 8, 8] });
        return { pass: unmapped.verdict === 'ESCALATE_HR' && partner.verdict === 'ESCALATE_ICP' && partner.routingTier === 'TIER_3_ICP_HANDOFF', actual: `unmappedCBA=${unmapped.verdict}, partnerICP=${partner.verdict}` };
      }
    }
  ];

  const results = cases.map(c => {
    const out = c.run();
    return { id: c.id, category: c.category, name: c.name, pass: out.pass, actual: out.actual };
  });
  const passed = results.filter(r => r.pass).length;
  return {
    suite: 'Deterministic Rules Engine Golden Tests',
    total: results.length,
    passed,
    failed: results.length - passed,
    passRatePct: +(100 * passed / results.length).toFixed(2),
    gateThresholdPct: 100.0,
    gatePassed: passed === results.length,
    results
  };
}
