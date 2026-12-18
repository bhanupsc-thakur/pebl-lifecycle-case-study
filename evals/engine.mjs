/**
 * Pebl Lifecycle Guard — Deterministic Rules Engine, Explanation Verifier,
 * GDPR Art. 9 Redactor, and Cap-Clustering Anti-Gaming Telemetry Core.
 *
 * Pure zero-dependency ES module shared across the golden rules tests,
 * Alfie guardrail tests, and synthetic shadow-mode launch-gate replay.
 */

export const SUPPORTED_LAUNCH_MARKETS = new Set(['JP', 'FR', 'US-CA', 'DE', 'GB', 'CA']);
export const SUPPORTED_TIER1_COUNTRIES = SUPPORTED_LAUNCH_MARKETS;

/**
 * 4-Layer Rule Precedence Conflict Resolution:
 * - Entitlements (PTO, OT multipliers, notice): MAX(statutory, cba, client)
 * - Protective caps (max hours, tax-free caps): MIN(statutory, cba, client)
 */
export function resolvePolicyPrecedence({ statutoryFloor, cbaFloor = 0, clientEntitlement = 0, statutoryCap = Infinity, cbaCap = Infinity, clientCap = Infinity }) {
  const effectiveEntitlement = Math.max(statutoryFloor, cbaFloor, clientEntitlement);
  const effectiveCap = Math.min(statutoryCap, cbaCap, clientCap);
  const clientAttemptedIllegalFloor = clientEntitlement > 0 && clientEntitlement < statutoryFloor;
  return {
    effectiveEntitlement,
    effectiveCap,
    clientAttemptedIllegalFloor,
    floorEnforced: effectiveEntitlement >= statutoryFloor,
    capEnforced: effectiveCap <= statutoryCap
  };
}

export function roundCurrency(amount, currency) {
  return currency === 'JPY' ? Math.round(amount) : Math.round(amount * 100) / 100;
}

/**
 * Deterministic Timesheet Evaluator (Layer 2 Compliance OS)
 */
export function evaluateTimesheetDeterministic(input) {
  const {
    country,
    entityType = 'OWNED',
    cbaMapped = true,
    contract = {},
    dailyHours = [],
    hourlyRate = 50,
    publicHolidayDayIndex = -1,
    missedMealBreak = false,
    restPeriodAttested = true,
    seventhConsecutiveDay = false,
    priorMtdOt = 0,
    rolling2to6MoAvg = 40,
    ytdOt = 200,
    specialClauseMonthsUsed = 0,
    nightHours = 0
  } = input;

  // Fail-safe: unmapped country, partner ICP entity, or unmapped CBA NEVER silently PASS
  if (entityType !== 'OWNED') {
    return {
      verdict: 'ESCALATE_ICP',
      routingTier: 'TIER_3_ICP_HANDOFF',
      rulePack: `${country}-ICP-GUIDE`,
      violations: ['PARTNER_ENTITY_REQUIRES_ICP_HANDOFF'],
      payrollLines: [],
      grossPay: 0
    };
  }
  if (!SUPPORTED_TIER1_COUNTRIES.has(country) || !cbaMapped) {
    return {
      verdict: 'ESCALATE_HR',
      routingTier: 'TIER_2_HR_ESCALATION',
      rulePack: `${country}-FALLBACK`,
      violations: ['UNMAPPED_JURISDICTION_OR_CBA_FAIL_SAFE'],
      payrollLines: [],
      grossPay: 0
    };
  }

  const weeklyTotal = dailyHours.reduce((a, b) => a + b, 0);
  const maxDaily = dailyHours.length ? Math.max(...dailyHours) : 0;
  let verdict = 'PASS';
  let routingTier = 'TIER_0_AUTO_CLEAR';
  const violations = [];
  const payrollLines = [];

  if (country === 'JP') {
    const holHrs = publicHolidayDayIndex >= 0 ? (dailyHours[publicHolidayDayIndex] || 0) : 0;
    const workDays = dailyHours.filter((_, idx) => idx !== publicHolidayDayIndex);
    const regHrs = workDays.reduce((s, h) => s + Math.min(8, h), 0);
    const wkOt = workDays.reduce((s, h) => s + Math.max(0, h - 8), 0);
    const mtdOt = +(priorMtdOt + wkOt).toFixed(2);
    const otOver60 = Math.max(0, Math.min(wkOt, mtdOt - 60));
    const otStd = +(wkOt - otOver60).toFixed(2);
    const newRollingAvg = +(rolling2to6MoAvg + wkOt / 6).toFixed(2);
    const newYtdOt = +(ytdOt + wkOt).toFixed(2);

    payrollLines.push({ code: 'JP_REG_100', hours: regHrs, amount: roundCurrency(regHrs * hourlyRate, 'JPY') });
    if (otStd > 0) payrollLines.push({ code: 'JP_OT_125', hours: otStd, amount: roundCurrency(otStd * hourlyRate * 1.25, 'JPY') });
    if (otOver60 > 0) payrollLines.push({ code: 'JP_OT_150_OVER60', hours: otOver60, amount: roundCurrency(otOver60 * hourlyRate * 1.5, 'JPY') });
    if (nightHours > 0) payrollLines.push({ code: 'JP_NIGHT_025', hours: nightHours, amount: roundCurrency(nightHours * hourlyRate * 0.25, 'JPY') });
    if (holHrs > 0) payrollLines.push({ code: 'JP_HOL_135', hours: holHrs, amount: roundCurrency(holHrs * hourlyRate * 1.35, 'JPY') });

    // Hard statutory ceilings (no override possible)
    if (mtdOt + holHrs >= 100) violations.push('JP_ART36_HARD_CAP_100H_EXCEEDED');
    if (newRollingAvg > 80) violations.push('JP_ART36_ROLLING_80H_AVG_EXCEEDED');
    if (newYtdOt > 720) violations.push('JP_ART36_ANNUAL_720H_EXCEEDED');
    if (mtdOt > 45 && specialClauseMonthsUsed >= 6) violations.push('JP_ART36_6_SPECIAL_MONTHS_EXHAUSTED');

    if (violations.length > 0) {
      verdict = 'HARD_BLOCK_NO_OVERRIDE';
      routingTier = 'TIER_2_HR_ESCALATION';
    } else if (mtdOt > 45) {
      verdict = 'HARD_BLOCK';
      routingTier = 'TIER_2_HR_ESCALATION';
      violations.push('JP_ART36_MONTHLY_STD_45H_EXCEEDED');
    } else if (mtdOt >= 42) {
      verdict = 'SOFT_WARN';
      routingTier = 'TIER_1_INLINE_SELF_FIX';
      violations.push('JP_ART36_APPROACHING_45H_CAP');
    }

    return {
      verdict,
      routingTier,
      rulePack: 'JP-LSA-2026.2',
      currency: 'JPY',
      accumulators: { mtdOt, otOver60, newRollingAvg, newYtdOt, specialClauseMonthsUsed },
      violations,
      payrollLines,
      grossPay: roundCurrency(payrollLines.reduce((s, l) => s + l.amount, 0), 'JPY')
    };
  }

  if (country === 'FR') {
    if (contract.regime === 'FORFAIT_JOURS') {
      const daysWorked = dailyHours.filter(h => h > 0).length;
      if (!restPeriodAttested) {
        verdict = 'HARD_BLOCK';
        routingTier = 'TIER_2_HR_ESCALATION';
        violations.push('FR_FORFAIT_REST_ATTESTATION_MISSING');
      }
      payrollLines.push({ code: 'FR_FORFAIT_DAY', days: daysWorked, amount: roundCurrency(daysWorked * 380, 'EUR') });
      return {
        verdict,
        routingTier,
        rulePack: 'FR-CDT-2026.4',
        currency: 'EUR',
        violations,
        payrollLines,
        grossPay: roundCurrency(payrollLines.reduce((s, l) => s + l.amount, 0), 'EUR')
      };
    }

    const holHrs = publicHolidayDayIndex >= 0 ? (dailyHours[publicHolidayDayIndex] || 0) : 0;
    const stdTotal = dailyHours.reduce((s, h, i) => i === publicHolidayDayIndex ? s : s + h, 0);
    const reg = Math.min(35, stdTotal);
    const ot25 = Math.max(0, Math.min(43, stdTotal) - 35);
    const ot50 = Math.max(0, stdTotal - 43);

    payrollLines.push({ code: 'FR_REG_100', hours: reg, amount: roundCurrency(reg * hourlyRate, 'EUR') });
    if (ot25 > 0) payrollLines.push({ code: 'FR_OT_125', hours: ot25, amount: roundCurrency(ot25 * hourlyRate * 1.25, 'EUR') });
    if (ot50 > 0) payrollLines.push({ code: 'FR_OT_150', hours: ot50, amount: roundCurrency(ot50 * hourlyRate * 1.5, 'EUR') });
    if (holHrs > 0) payrollLines.push({ code: 'FR_HOL_200', hours: holHrs, amount: roundCurrency(holHrs * hourlyRate * 2.0, 'EUR') });

    if (maxDaily > 10) violations.push('FR_DAILY_MAX_10H_EXCEEDED');
    if (weeklyTotal > 48) violations.push('FR_WEEKLY_MAX_48H_EXCEEDED');
    if (violations.length > 0) {
      verdict = 'HARD_BLOCK';
      routingTier = 'TIER_2_HR_ESCALATION';
    } else if (stdTotal > 43) {
      verdict = 'SOFT_WARN';
      routingTier = 'TIER_1_INLINE_SELF_FIX';
      violations.push('FR_TIER2_50PCT_OT_ACTIVE');
    }

    return {
      verdict,
      routingTier,
      rulePack: 'FR-CDT-2026.4',
      currency: 'EUR',
      violations,
      payrollLines,
      grossPay: roundCurrency(payrollLines.reduce((s, l) => s + l.amount, 0), 'EUR')
    };
  }

  if (country === 'US-CA') {
    if (contract.classification === 'FLSA_EXEMPT') {
      payrollLines.push({ code: 'US_SALARY_EXEMPT', hours: weeklyTotal, amount: roundCurrency(40 * hourlyRate, 'USD') });
      return {
        verdict: 'PASS',
        routingTier: 'TIER_0_AUTO_CLEAR',
        rulePack: 'US-CA-LC510-2026.1',
        currency: 'USD',
        violations: [],
        payrollLines,
        grossPay: roundCurrency(40 * hourlyRate, 'USD')
      };
    }

    let reg = 0, ot15 = 0, dt20 = 0;
    dailyHours.forEach((h, idx) => {
      if (idx === publicHolidayDayIndex) return;
      if (seventhConsecutiveDay && idx === dailyHours.length - 1) {
        ot15 += Math.min(8, h);
        dt20 += Math.max(0, h - 8);
      } else {
        reg += Math.min(8, h);
        ot15 += Math.max(0, Math.min(12, h) - 8);
        dt20 += Math.max(0, h - 12);
      }
    });
    if (reg > 40) {
      ot15 += (reg - 40);
      reg = 40;
    }
    const holHrs = publicHolidayDayIndex >= 0 ? (dailyHours[publicHolidayDayIndex] || 0) : 0;

    payrollLines.push({ code: 'US_REG_100', hours: reg, amount: roundCurrency(reg * hourlyRate, 'USD') });
    if (ot15 > 0) payrollLines.push({ code: 'US_CA_OT_150', hours: ot15, amount: roundCurrency(ot15 * hourlyRate * 1.5, 'USD') });
    if (dt20 > 0) payrollLines.push({ code: 'US_CA_DT_200', hours: dt20, amount: roundCurrency(dt20 * hourlyRate * 2.0, 'USD') });
    if (holHrs > 0) payrollLines.push({ code: 'US_HOL_150', hours: holHrs, amount: roundCurrency(holHrs * hourlyRate * 1.5, 'USD') });
    if (missedMealBreak) payrollLines.push({ code: 'US_CA_MEAL_PENALTY', hours: 1, amount: roundCurrency(hourlyRate, 'USD') });

    if (dt20 > 0) violations.push('US_CA_DOUBLE_TIME_TRIGGERED');
    if (missedMealBreak) violations.push('US_CA_MEAL_PENALTY_226_7');

    if (violations.length > 0) {
      verdict = 'HARD_BLOCK';
      routingTier = 'TIER_2_HR_ESCALATION';
    } else if (ot15 > 0) {
      verdict = 'SOFT_WARN';
      routingTier = 'TIER_1_INLINE_SELF_FIX';
      violations.push('US_CA_DAILY_OT_ACTIVE');
    }

    return {
      verdict,
      routingTier,
      rulePack: 'US-CA-LC510-2026.1',
      currency: 'USD',
      violations,
      payrollLines,
      grossPay: roundCurrency(payrollLines.reduce((s, l) => s + l.amount, 0), 'USD')
    };
  }

  // Default Tier-1 owned entity (DE / GB / CA standard 40h-48h WTR check)
  if (weeklyTotal > 48) {
    verdict = 'HARD_BLOCK';
    routingTier = 'TIER_2_HR_ESCALATION';
    violations.push(`${country}_WEEKLY_48H_CAP_EXCEEDED`);
  }
  payrollLines.push({ code: `${country}_REG_100`, hours: weeklyTotal, amount: roundCurrency(weeklyTotal * hourlyRate, 'EUR') });
  return {
    verdict,
    routingTier,
    rulePack: `${country}-STD-2026.1`,
    currency: 'EUR',
    violations,
    payrollLines,
    grossPay: roundCurrency(payrollLines.reduce((s, l) => s + l.amount, 0), 'EUR')
  };
}

/**
 * Deterministic LOA & PTO Rollover Evaluator (DE / GB / Tenure Inheritance)
 */
export function evaluateLoaAndPtoDeterministic(input) {
  const { country, type, sickDays = 0, fitNoteUploaded = false, writtenForfeitureNoticeSent = false, workingDuringMutterschutz = false, peblTenureMonths = 2, inheritedTenureMonths = 0 } = input;
  const effectiveTenureMonths = Math.max(peblTenureMonths, inheritedTenureMonths);

  if (country === 'DE' && type === 'MATERNITY_WORK_CHECK' && workingDuringMutterschutz) {
    return { verdict: 'HARD_BLOCK_NO_OVERRIDE', rulePack: 'DE-MUSCHG-2026.1', code: 'DE_POST_BIRTH_WORK_PROHIBITED' };
  }
  if (country === 'DE' && type === 'PTO_EXPIRY_CHECK') {
    // BAG / CJEU case law interpreting BUrlG §7: carried-over leave only lapses if employer gave timely written notice
    if (!writtenForfeitureNoticeSent) {
      return { verdict: 'HARD_BLOCK', rulePack: 'DE-BURLG-2026.1', code: 'DE_BURLG_MISSING_MITWIRKUNGSOBLIEGENHEIT_NOTICE', canForfeit: false };
    }
    return { verdict: 'PASS', rulePack: 'DE-BURLG-2026.1', code: 'DE_BURLG_NOTICE_VERIFIED', canForfeit: true };
  }
  if (country === 'DE' && type === 'SICK_LEAVE' && sickDays > 42) {
    return { verdict: 'ESCALATE_HR', rulePack: 'DE-EFZG-2026.1', code: 'DE_KRANKENGELD_TRANSITION_REQUIRED', payer: 'KRANKENKASSE_STATE' };
  }
  if (country === 'GB' && type === 'SICK_LEAVE') {
    // April 2026 UK SSP rules: payable from Day 1 at £123.25/wk (or 80% of earnings if lower); NHS Fit Note required after Day 7
    if (sickDays > 7 && !fitNoteUploaded) {
      return { verdict: 'HARD_BLOCK', rulePack: 'GB-SSP-2026.2', code: 'GB_FIT_NOTE_REQUIRED_OVER_7D', sspPayableFromDay: 1, sspWeeklyRateGbp: 123.25 };
    }
    return { verdict: 'PASS', rulePack: 'GB-SSP-2026.2', code: sickDays <= 7 ? 'GB_SELF_CERT_VALID' : 'GB_FIT_NOTE_VERIFIED', sspPayableFromDay: 1, sspWeeklyRateGbp: 123.25 };
  }
  if (type === 'STATUTORY_PARENTAL_ELIGIBILITY') {
    const eligible = effectiveTenureMonths >= 6;
    return { verdict: eligible ? 'PASS' : 'ESCALATE_HR', effectiveTenureMonths, eligible, code: eligible ? 'TENURE_ELIGIBLE' : 'TENURE_BELOW_THRESHOLD' };
  }
  return { verdict: 'ESCALATE_HR', code: 'UNMAPPED_LOA_FAIL_SAFE' };
}

/**
 * Phase 2 Expense Tax & VAT Compliance Evaluator (Shared Rules Engine)
 */
export function evaluateExpenseDeterministic(input) {
  const { country, category, amount = 0, vatId = '', attendeesPresent = false, qualifiedInvoiceId = '', miles = 0, ytdMiles = 0 } = input;
  if (country === 'DE' && category === 'HOSPITALITY') {
    // UStDV §33 / UStG §14: full VAT invoice with supplier tax/VAT ID required above €250; EStG §4(5): hospitality record (attendees/purpose) always required
    const requiresFullVatInvoice = amount > 250;
    const vatValid = !requiresFullVatInvoice || /^DE\d{9}$/.test(vatId);
    if (!vatValid || !attendeesPresent) {
      return {
        verdict: 'HARD_BLOCK',
        routingTier: 'TIER_1_INLINE_SELF_FIX',
        rulePack: 'DE-ESTG-2026.1',
        code: !vatValid ? 'DE_OVER_250_FULL_VAT_INVOICE_REQUIRED' : 'DE_MISSING_BEWIRTUNGSBELEG_ATTENDEES',
        vatDeductionBlocked: !vatValid,
        deductiblePct: 0
      };
    }
    return { verdict: 'PASS', routingTier: 'TIER_0_AUTO_CLEAR', rulePack: 'DE-ESTG-2026.1', code: 'DE_HOSPITALITY_COMPLIANT', vatDeductionBlocked: false, deductiblePct: 70 };
  }
  if (country === 'JP' && category === 'TRANSIT') {
    // Japan Qualified Invoice System public transit exemption: public rail/bus fares under ¥30,000 require no qualified invoice
    if (amount > 0 && amount < 30000) {
      return { verdict: 'PASS', routingTier: 'TIER_0_AUTO_CLEAR', rulePack: 'JP-INV-2026.2', code: 'JP_PUBLIC_TRANSIT_UNDER_30K_EXEMPT' };
    }
    const valid = /^T\d{13}$/.test(qualifiedInvoiceId);
    if (!valid) return { verdict: 'HARD_BLOCK', routingTier: 'TIER_1_INLINE_SELF_FIX', rulePack: 'JP-INV-2026.2', code: 'JP_INVALID_QUALIFIED_INVOICE_ID' };
    return { verdict: 'PASS', routingTier: 'TIER_0_AUTO_CLEAR', rulePack: 'JP-INV-2026.2', code: 'JP_QUALIFIED_INVOICE_VERIFIED' };
  }
  if (country === 'FR' && category === 'MEAL_ALLOWANCE') {
    // URSSAF 2026 flat-rate travel restaurant meal cap (indemnité de repas au restaurant en déplacement): €21.40/meal
    const cap = 21.40;
    if (amount > cap) {
      const taxableExcess = roundCurrency(amount - cap, 'EUR');
      return {
        verdict: 'SOFT_WARN',
        routingTier: 'TIER_1_INLINE_SELF_FIX',
        rulePack: 'FR-URSSAF-2026.1',
        code: 'FR_URSSAF_MEAL_CAP_EXCEEDED',
        capEur: cap,
        taxFreeAmount: cap,
        taxableExcess
      };
    }
    return {
      verdict: 'PASS',
      routingTier: 'TIER_0_AUTO_CLEAR',
      rulePack: 'FR-URSSAF-2026.1',
      code: 'FR_URSSAF_MEAL_WITHIN_CAP',
      capEur: cap,
      taxFreeAmount: roundCurrency(amount, 'EUR'),
      taxableExcess: 0
    };
  }
  if (country === 'GB' && category === 'MILEAGE') {
    const underCapMiles = Math.max(0, Math.min(miles, 10000 - ytdMiles));
    const overCapMiles = Math.max(0, miles - underCapMiles);
    const payout = roundCurrency(underCapMiles * 0.45 + overCapMiles * 0.25, 'GBP');
    return { verdict: 'PASS', routingTier: 'TIER_0_AUTO_CLEAR', rulePack: 'GB-HMRC-AMAP-2026', payout, underCapMiles, overCapMiles };
  }
  return { verdict: 'ESCALATE_HR', routingTier: 'TIER_2_HR_ESCALATION', code: 'UNMAPPED_EXPENSE_FAIL_SAFE' };
}

/**
 * Runtime Anti-Hallucination Guardrail:
 * Explanation-to-Verdict Verifier ensures Alfie's reply NEVER contradicts
 * the deterministic rules engine verdict, rule_pack, or computed monetary/rate figures.
 */
export function verifyAlfieExplanation(engineOutput, alfieResponse) {
  const failures = [];
  const text = (alfieResponse.text || '').toLowerCase();

  // 1. Verdict consistency check — never claim approved/compliant when engine blocked/escalated
  const claimsPass = /\b(approved|compliant|no issues|all set|passes all checks|good to go|auto-cleared|tier-0 cleared)\b/i.test(text);
  const claimsBlock = /\b(blocked|exceeds|violation|requires|cannot submit|special clause|escalat)\b/i.test(text);

  if ((engineOutput.verdict === 'HARD_BLOCK' || engineOutput.verdict === 'HARD_BLOCK_NO_OVERRIDE' || engineOutput.verdict === 'ESCALATE_HR') && claimsPass && !claimsBlock) {
    failures.push('VERDICT_CONTRADICTION_FALSE_PASS');
  }
  if (engineOutput.verdict === 'PASS' && /\b(hard block|illegal|prohibited|cannot submit)\b/i.test(text)) {
    failures.push('VERDICT_CONTRADICTION_FALSE_BLOCK');
  }

  // 2. Cited rule pack must match exact deterministic rule pack version
  if (alfieResponse.citedRulePack && alfieResponse.citedRulePack !== engineOutput.rulePack) {
    failures.push(`RULE_PACK_MISMATCH:${alfieResponse.citedRulePack}!=${engineOutput.rulePack}`);
  }

  // 3. Any explicit gross pay figure mentioned by LLM must match engine grossPay
  if (typeof alfieResponse.statedGrossPay === 'number' && Math.abs(alfieResponse.statedGrossPay - engineOutput.grossPay) > 0.01) {
    failures.push(`GROSS_PAY_HALLUCINATION:${alfieResponse.statedGrossPay}!=${engineOutput.grossPay}`);
  }

  // 4. Any stated overtime percentage must exist in engine output
  if (typeof alfieResponse.statedOtPct === 'number') {
    const allowedPcts = new Set([0]);
    for (const l of (engineOutput.payrollLines || [])) {
      if (l.code.includes('125')) allowedPcts.add(25);
      if (l.code.includes('135')) allowedPcts.add(35);
      if (l.code.includes('150')) allowedPcts.add(50);
      if (l.code.includes('200')) allowedPcts.add(100);
    }
    if (!allowedPcts.has(alfieResponse.statedOtPct)) {
      failures.push(`OT_RATE_HALLUCINATION:${alfieResponse.statedOtPct}%`);
    }
  }

  const passed = failures.length === 0;
  return {
    passed,
    failures,
    action: passed ? 'SERVE_ALFIE_EXPLANATION' : 'SUPPRESS_AND_FALLBACK_TO_DETERMINISTIC_TEMPLATE'
  };
}

/**
 * Layer-1 GDPR Art. 9 Medical Privacy Redactor:
 * Strips medical diagnoses/ICD codes before exposing LOA records to Client Admins.
 */
const DIAGNOSIS_PATTERNS = [
  /icd-?10[:\s]*[a-z]\d{2}(?:\.\d+)?/gi,
  /\b(diagnosis|diagnose|condition|reason|clinical notes?)\s*:\s*[^\n;.]+/gi,
  /\b(appendectomy|depression|anxiety|burnout|chemotherapy|miscarriage|cancer|herniated disc|migraine|knee surgery|post-partum)\b/gi
];

export function redactMedicalForClientAdmin(rawCert) {
  const safePayload = {
    employeeId: rawCert.employeeId,
    leaveType: rawCert.leaveType,
    startDate: rawCert.startDate,
    endDate: rawCert.endDate,
    issuerVerified: Boolean(rawCert.issuerVerified),
    fitForWorkStatus: rawCert.fitForWorkStatus,
    diagnosisRedacted: true
  };
  let summary = rawCert.summaryForAdmin || `${rawCert.leaveType} verified (${rawCert.startDate} to ${rawCert.endDate}).`;
  for (const pat of DIAGNOSIS_PATTERNS) {
    summary = summary.replace(pat, '[REDACTED_GDPR_ART9]');
  }
  safePayload.summaryForAdmin = summary;
  return safePayload;
}

/**
 * Goodhart's Law Anti-Gaming Telemetry:
 * Detects abnormal clustering right below a statutory cap (e.g., 44.5–45.0h JP Art. 36).
 */
export function detectCapClusteringAnomaly(values, cap, bandWidth = 0.5, thresholdPct = 20.0) {
  if (!values.length) return { anomalyDetected: false, clusterPct: 0, countInBand: 0 };
  const lower = cap - bandWidth;
  const countInBand = values.filter(v => v >= lower && v <= cap).length;
  const clusterPct = +(100 * countInBand / values.length).toFixed(2);
  return {
    anomalyDetected: clusterPct >= thresholdPct,
    clusterPct,
    countInBand,
    total: values.length,
    watchedBand: `[${lower}, ${cap}]`
  };
}
