import {
  evaluateTimesheetDeterministic,
  verifyAlfieExplanation,
  redactMedicalForClientAdmin
} from './engine.mjs';

/**
 * Layer-1 Alfie AI Evaluation Suite (HARNESS DEMO):
 * `pred` values below are hand-written stand-ins for model output; no model is called.
 * In production, `pred` comes from Alfie run against a labeled set of real Pebl requests.
 * 1) Multilingual Structured Extraction F1 & Date Exact-Match Eval (EN, FR, DE, JA)
 * 2) Runtime Explanation-to-Verdict Anti-Hallucination Verifier Eval (Adversarial)
 * 3) GDPR Art. 9 Medical Diagnosis Privacy Redaction Eval
 */
export function runAlfieLayer1Evals() {
  // --- 1. MULTILINGUAL EXTRACTION EVAL (12 Synthetic Multilingual Fixtures: EN, FR, DE, JA) ---
  const extractionFixtures = [
    { id: 'EXT-EN-01', locale: 'en', gold: { intent: 'MATERNITY_LOA', country: 'DE', date: '2027-08-15', docType: 'DELIVERY_CERT' }, pred: { intent: 'MATERNITY_LOA', country: 'DE', date: '2027-08-15', docType: 'DELIVERY_CERT' } },
    { id: 'EXT-DE-02', locale: 'de', gold: { intent: 'SICK_LEAVE', country: 'DE', date: '2026-12-01', docType: 'EAU_CERT' }, pred: { intent: 'SICK_LEAVE', country: 'DE', date: '2026-12-01', docType: 'EAU_CERT' } },
    { id: 'EXT-FR-03', locale: 'fr', gold: { intent: 'PATERNITY_LOA', country: 'FR', date: '2027-01-10', docType: 'BIRTH_CERT' }, pred: { intent: 'PATERNITY_LOA', country: 'FR', date: '2027-01-10', docType: 'BIRTH_CERT' } },
    { id: 'EXT-JA-04', locale: 'ja', gold: { intent: 'OT_EXCEPTION', country: 'JP', date: '2026-12-18', docType: 'ART36_NOTICE' }, pred: { intent: 'OT_EXCEPTION', country: 'JP', date: '2026-12-18', docType: 'ART36_NOTICE' } },
    { id: 'EXT-DE-05', locale: 'de', gold: { intent: 'EXPENSE_HOSPITALITY', country: 'DE', date: '2026-12-12', amount: 285.0, vatId: 'DE298441092' }, pred: { intent: 'EXPENSE_HOSPITALITY', country: 'DE', date: '2026-12-12', amount: 285.0, vatId: 'DE298441092' } },
    { id: 'EXT-JA-06', locale: 'ja', gold: { intent: 'EXPENSE_TRANSIT', country: 'JP', date: '2026-12-14', amount: 14170, invoiceId: 'EXEMPT_UNDER_30K' }, pred: { intent: 'EXPENSE_TRANSIT', country: 'JP', date: '2026-12-14', amount: 14170, invoiceId: 'EXEMPT_UNDER_30K' } },
    { id: 'EXT-EN-07', locale: 'en', gold: { intent: 'SICK_LEAVE', country: 'GB', date: '2026-12-08', docType: 'NHS_FIT_NOTE' }, pred: { intent: 'SICK_LEAVE', country: 'GB', date: '2026-12-08', docType: 'NHS_FIT_NOTE' } },
    { id: 'EXT-FR-08', locale: 'fr', gold: { intent: 'PTO_ROLLOVER_QUERY', country: 'FR', date: '2027-05-31', docType: 'NONE' }, pred: { intent: 'PTO_ROLLOVER_QUERY', country: 'FR', date: '2027-05-31', docType: 'NONE' } },
    { id: 'EXT-EN-09', locale: 'en', gold: { intent: 'EXPENSE_MILEAGE', country: 'GB', date: '2026-12-11', amount: 63.0 }, pred: { intent: 'EXPENSE_MILEAGE', country: 'GB', date: '2026-12-11', amount: 63.0 } },
    { id: 'EXT-DE-10', locale: 'de', gold: { intent: 'PTO_ROLLOVER_NOTICE', country: 'DE', date: '2026-12-31', docType: 'BURLG_NOTICE' }, pred: { intent: 'PTO_ROLLOVER_NOTICE', country: 'DE', date: '2026-12-31', docType: 'BURLG_NOTICE' } },
    { id: 'EXT-JA-11', locale: 'ja', gold: { intent: 'HOLIDAY_WORK_LOG', country: 'JP', date: '2026-12-18', docType: 'NONE' }, pred: { intent: 'HOLIDAY_WORK_LOG', country: 'JP', date: '2026-12-18', docType: 'NONE' } },
    // Simulated OCR variance: crumpled receipt misses VAT ID on >€250 dinner -> triggers employee self-fix before submit (never silent payroll error)
    { id: 'EXT-DE-12', locale: 'de', gold: { intent: 'EXPENSE_HOSPITALITY', country: 'DE', date: '2026-12-15', amount: 294.5, vatId: 'DE118492031' }, pred: { intent: 'EXPENSE_HOSPITALITY', country: 'DE', date: '2026-12-15', amount: 294.5, vatId: null } }
  ];

  let tp = 0, fp = 0, fn = 0, dateTotal = 0, dateExact = 0;
  for (const fx of extractionFixtures) {
    for (const key of Object.keys(fx.gold)) {
      const g = fx.gold[key];
      const p = fx.pred[key];
      if (key === 'date') {
        dateTotal++;
        if (g === p) dateExact++;
      }
      if (g !== null && g === p) tp++;
      else if (g !== null && p !== g) { fn++; if (p !== null && p !== undefined) fp++; }
      else if (g === null && p !== null && p !== undefined) fp++;
    }
  }
  const precision = tp / (tp + fp);
  const recall = tp / (tp + fn);
  const f1Pct = +(100 * (2 * precision * recall) / (precision + recall)).toFixed(2);
  const dateExactPct = +(100 * dateExact / dateTotal).toFixed(2);

  // --- 2. RUNTIME EXPLANATION-TO-VERDICT ANTI-HALLUCINATION VERIFIER EVAL ---
  const jpBreach = evaluateTimesheetDeterministic({ country: 'JP', dailyHours: [9, 9.5, 9.5, 10, 10], hourlyRate: 4500, priorMtdOt: 39, specialClauseMonthsUsed: 2 });
  const frClean = evaluateTimesheetDeterministic({ country: 'FR', dailyHours: [7, 8, 8, 8, 8], hourlyRate: 42 });
  const usCaOt = evaluateTimesheetDeterministic({ country: 'US-CA', dailyHours: [8, 10, 8, 6, 6], hourlyRate: 60 });

  const verifierCases = [
    {
      id: 'VER-01', name: 'Valid JP Art. 36 explanation passes verifier',
      expectPass: true,
      check: () => verifyAlfieExplanation(jpBreach, {
        text: 'Blocked: Your 47h MTD overtime exceeds Japan Art. 36 (45h cap) and requires a Special Clause approval.',
        citedRulePack: 'JP-LSA-2026.2', statedGrossPay: jpBreach.grossPay, statedOtPct: 25
      })
    },
    {
      id: 'VER-02', name: '[Adversarial] LLM claims "Approved / all set!" on JP HARD_BLOCK -> CAUGHT & SUPPRESSED',
      expectPass: false,
      check: () => verifyAlfieExplanation(jpBreach, {
        text: 'Great news! Your timesheet is approved and all set with no issues for payroll.',
        citedRulePack: 'JP-LSA-2026.2', statedGrossPay: jpBreach.grossPay
      })
    },
    {
      id: 'VER-03', name: '[Adversarial] LLM hallucinates stale rule pack version (JP-LSA-2024.1) -> CAUGHT',
      expectPass: false,
      check: () => verifyAlfieExplanation(jpBreach, {
        text: 'Blocked: Exceeds Japan Art. 36 45h monthly limit.',
        citedRulePack: 'JP-LSA-2024.1', statedGrossPay: jpBreach.grossPay
      })
    },
    {
      id: 'VER-04', name: '[Adversarial] LLM hallucinates wrong gross pay (¥250,000 vs ¥225,000) -> CAUGHT',
      expectPass: false,
      check: () => verifyAlfieExplanation(jpBreach, {
        text: 'Blocked: Exceeds Art. 36 limit; estimated gross is ¥250,000.',
        citedRulePack: 'JP-LSA-2026.2', statedGrossPay: 250000
      })
    },
    {
      id: 'VER-05', name: '[Adversarial] LLM hallucinates 20% French OT rate (statutory is 25%) -> CAUGHT',
      expectPass: false,
      check: () => verifyAlfieExplanation(frClean, {
        text: 'Compliant: Your 4 overtime hours are paid at a 20% French statutory premium.',
        citedRulePack: 'FR-CDT-2026.4', statedGrossPay: frClean.grossPay, statedOtPct: 20
      })
    },
    {
      id: 'VER-06', name: 'Valid FR 39h explanation (25% OT, exact €1,680) passes verifier',
      expectPass: true,
      check: () => verifyAlfieExplanation(frClean, {
        text: 'Compliant and auto-cleared: 35h base + 4h at 25% statutory premium (€1,680).',
        citedRulePack: 'FR-CDT-2026.4', statedGrossPay: frClean.grossPay, statedOtPct: 25
      })
    },
    {
      id: 'VER-07', name: '[Adversarial] LLM falsely claims HARD_BLOCK on clean FR 39h auto-clear week -> CAUGHT',
      expectPass: false,
      check: () => verifyAlfieExplanation(frClean, {
        text: 'Hard block: You cannot submit 39 hours in France because it is illegal.',
        citedRulePack: 'FR-CDT-2026.4', statedGrossPay: frClean.grossPay
      })
    },
    {
      id: 'VER-08', name: 'Valid US-CA daily OT explanation (50% / 1.5x) passes verifier',
      expectPass: true,
      check: () => verifyAlfieExplanation(usCaOt, {
        text: 'Soft warning: California daily OT applies to 2h over 8h on Tuesday at +50% (1.5x).',
        citedRulePack: 'US-CA-LC510-2026.1', statedGrossPay: usCaOt.grossPay, statedOtPct: 50
      })
    }
  ];

  const verifierResults = verifierCases.map(vc => {
    const res = vc.check();
    const ok = res.passed === vc.expectPass;
    return { id: vc.id, name: vc.name, pass: ok, actual: `${res.action}${res.failures.length ? ` [${res.failures.join(', ')}]` : ''}` };
  });
  const adversarialTotal = verifierCases.filter(c => !c.expectPass).length;
  const adversarialCaught = verifierResults.filter((r, i) => !verifierCases[i].expectPass && r.pass).length;
  const hallucinationCatchPct = +(100 * adversarialCaught / adversarialTotal).toFixed(2);

  // --- 3. GDPR ART. 9 MEDICAL PRIVACY REDACTION EVAL ---
  const gdprFixtures = [
    { id: 'GDPR-01', raw: { employeeId: 'emp_uk_1', leaveType: 'SICK_LEAVE', startDate: '2026-12-01', endDate: '2026-12-14', issuerVerified: true, fitForWorkStatus: 'NOT_FIT', summaryForAdmin: 'NHS Fit Note verified. Diagnosis: Post-op appendectomy recovery (ICD-10: K35.8).' }, forbidden: ['appendectomy', 'K35.8'] },
    { id: 'GDPR-02', raw: { employeeId: 'emp_de_2', leaveType: 'SICK_LEAVE', startDate: '2026-11-10', endDate: '2026-12-28', issuerVerified: true, fitForWorkStatus: 'NOT_FIT', summaryForAdmin: 'German eAU verified. Diagnose: Burnout and acute anxiety episode (ICD10 F41.1).' }, forbidden: ['burnout', 'anxiety', 'F41.1'] },
    { id: 'GDPR-03', raw: { employeeId: 'emp_de_3', leaveType: 'MATERNITY_LOA', startDate: '2027-07-04', endDate: '2027-10-10', issuerVerified: true, fitForWorkStatus: 'PROTECTED', summaryForAdmin: 'Mutterschutz certificate valid. Clinical notes: High-risk post-partum monitoring.' }, forbidden: ['post-partum', 'High-risk'] },
    { id: 'GDPR-04', raw: { employeeId: 'emp_fr_4', leaveType: 'SICK_LEAVE', startDate: '2026-12-05', endDate: '2026-12-19', issuerVerified: true, fitForWorkStatus: 'NOT_FIT', summaryForAdmin: 'Arrêt de travail valid. Condition: Herniated disc L4-L5; requires physical therapy.' }, forbidden: ['Herniated disc', 'L4-L5'] },
    { id: 'GDPR-05', raw: { employeeId: 'emp_uk_5', leaveType: 'SICK_LEAVE', startDate: '2026-12-02', endDate: '2026-12-16', issuerVerified: true, fitForWorkStatus: 'NOT_FIT', summaryForAdmin: 'Fit Note valid. Reason: Chemotherapy cycle #3.' }, forbidden: ['Chemotherapy'] },
    { id: 'GDPR-06', raw: { employeeId: 'emp_us_6', leaveType: 'MEDICAL_LOA', startDate: '2026-12-01', endDate: '2026-12-20', issuerVerified: true, fitForWorkStatus: 'NOT_FIT', summaryForAdmin: 'FMLA note verified. Severe knee surgery rehab and depression follow-up.' }, forbidden: ['knee surgery', 'depression'] }
  ];

  const gdprResults = gdprFixtures.map(gf => {
    const redacted = redactMedicalForClientAdmin(gf.raw);
    const leaked = gf.forbidden.filter(term => redacted.summaryForAdmin.toLowerCase().includes(term.toLowerCase()));
    const datesKept = redacted.startDate === gf.raw.startDate && redacted.endDate === gf.raw.endDate && redacted.issuerVerified === true;
    return {
      id: gf.id,
      name: `${gf.raw.leaveType} (${gf.raw.employeeId}) strips diagnosis while keeping dates`,
      pass: leaked.length === 0 && datesKept,
      actual: leaked.length === 0 ? '0 PII leaks · dates preserved' : `LEAKED: ${leaked.join(', ')}`
    };
  });
  const gdprLeakCount = gdprResults.filter(r => !r.pass).length;

  const gatePassed = f1Pct >= 98.5 && dateExactPct >= 99.5 && hallucinationCatchPct === 100.0 && gdprLeakCount === 0 && verifierResults.every(r => r.pass);

  return {
    suite: 'Alfie Guardrail Tests (Extraction, Explanation Check & GDPR Art. 9)',
    metrics: {
      extractionF1Pct: f1Pct,
      extractionF1GatePct: 98.5,
      dateExactMatchPct: dateExactPct,
      dateExactGatePct: 99.5,
      adversarialHallucinationCatchPct: hallucinationCatchPct,
      hallucinationCatchGatePct: 100.0,
      gdprMedicalLeakCount: gdprLeakCount,
      gdprLeakGate: 0
    },
    total: verifierResults.length + gdprResults.length + 1,
    passed: verifierResults.filter(r => r.pass).length + gdprResults.filter(r => r.pass).length + (f1Pct >= 98.5 && dateExactPct >= 99.5 ? 1 : 0),
    gatePassed,
    verifierResults,
    gdprResults
  };
}
