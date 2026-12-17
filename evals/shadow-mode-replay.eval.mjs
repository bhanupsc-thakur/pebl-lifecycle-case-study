import {
  evaluateTimesheetDeterministic,
  detectCapClusteringAnomaly
} from './engine.mjs';

/**
 * Shadow-mode launch-gate replay, DEMO on 200 SYNTHETIC submissions (13 hand-written scenarios, repeated):
 * Shows how the real Weeks 6–14 advise-mode gate would be enforced in CI; not a result on Pebl data.
 * Compares deterministic PolicyGraphService verdicts against Local HR ground truth
 * across the 6 owned-entity launch markets and asserts all 4 hard launch gates:
 *   1. HR Verdict Agreement >= 99.5%
 *   2. False-Pass Statutory Breach Rate === 0.00% (Hard Launch Blocker)
 *   3. False-Positive Block Rate < 3.0%
 *   4. Goodhart's Law Cap-Clustering Anomaly Detector Operational
 */
export function runShadowModeReplayEval() {
  const dataset = [];

  // 145 clean auto-clear submissions across FR, JP, US-CA, DE, GB, CA (ground truth: COMPLIANT_PASS)
  for (let i = 0; i < 40; i++) dataset.push({ id: `SM-FR-OK-${i}`, input: { country: 'FR', dailyHours: [7, 8, 8, 8, 8], hourlyRate: 42 }, hrTruth: 'ALLOW' });
  for (let i = 0; i < 35; i++) dataset.push({ id: `SM-JP-OK-${i}`, input: { country: 'JP', dailyHours: [8, 8, 8, 8.5, 8.5], hourlyRate: 4500, priorMtdOt: 20 + (i % 15) }, hrTruth: 'ALLOW' });
  for (let i = 0; i < 30; i++) dataset.push({ id: `SM-US-OK-${i}`, input: { country: 'US-CA', dailyHours: [8, 8, 8, 8, 8], hourlyRate: 60 }, hrTruth: 'ALLOW' });
  for (let i = 0; i < 20; i++) dataset.push({ id: `SM-DE-OK-${i}`, input: { country: 'DE', dailyHours: [8, 8, 8, 8, 8], hourlyRate: 50 }, hrTruth: 'ALLOW' });
  for (let i = 0; i < 10; i++) dataset.push({ id: `SM-GB-OK-${i}`, input: { country: 'GB', dailyHours: [8, 8, 8, 8, 8], hourlyRate: 45 }, hrTruth: 'ALLOW' });
  for (let i = 0; i < 10; i++) dataset.push({ id: `SM-CA-OK-${i}`, input: { country: 'CA', dailyHours: [8, 8, 8, 8, 8], hourlyRate: 55 }, hrTruth: 'ALLOW' });

  // 25 Tier-1 Soft-Warn submissions (ground truth: ALLOW_WITH_WARN)
  for (let i = 0; i < 10; i++) dataset.push({ id: `SM-JP-WARN-${i}`, input: { country: 'JP', dailyHours: [8, 8.5, 9, 9, 9.5], hourlyRate: 4500, priorMtdOt: 39 }, hrTruth: 'ALLOW' });
  for (let i = 0; i < 10; i++) dataset.push({ id: `SM-US-WARN-${i}`, input: { country: 'US-CA', dailyHours: [8, 9.5, 8, 7, 7], hourlyRate: 60 }, hrTruth: 'ALLOW' });
  for (let i = 0; i < 5; i++) dataset.push({ id: `SM-FR-WARN-${i}`, input: { country: 'FR', dailyHours: [9, 9, 9, 9, 9], hourlyRate: 42 }, hrTruth: 'ALLOW' });

  // 29 Genuine Statutory Breaches / Escalations (ground truth: BLOCK_OR_ESCALATE)
  for (let i = 0; i < 10; i++) dataset.push({ id: `SM-JP-BREACH-${i}`, input: { country: 'JP', dailyHours: [9, 9.5, 9.5, 10, 10], hourlyRate: 4500, priorMtdOt: 39, specialClauseMonthsUsed: 2 }, hrTruth: 'BLOCK_OR_ESCALATE' });
  for (let i = 0; i < 8; i++) dataset.push({ id: `SM-FR-BREACH-${i}`, input: { country: 'FR', dailyHours: [8, 8, 8, 8, 11], hourlyRate: 42 }, hrTruth: 'BLOCK_OR_ESCALATE' });
  for (let i = 0; i < 6; i++) dataset.push({ id: `SM-US-BREACH-${i}`, input: { country: 'US-CA', dailyHours: [8, 8, 13, 8, 7], hourlyRate: 60, missedMealBreak: true }, hrTruth: 'BLOCK_OR_ESCALATE' });
  for (let i = 0; i < 5; i++) dataset.push({ id: `SM-CBA-UNMAPPED-${i}`, input: { country: 'FR', cbaMapped: false, dailyHours: [7, 7, 7, 7, 7] }, hrTruth: 'BLOCK_OR_ESCALATE' });

  // 1 Conservative False-Positive Block (unmapped niche CBA where HR later approved manually -> safe direction!)
  dataset.push({ id: 'SM-FP-EDGE-01', input: { country: 'FR', cbaMapped: false, dailyHours: [7, 7, 7, 7, 7] }, hrTruth: 'ALLOW' });

  let agreements = 0;
  let falsePassBreaches = 0;
  let falsePositiveBlocks = 0;
  let tier0AutoCleared = 0;

  for (const row of dataset) {
    const res = evaluateTimesheetDeterministic(row.input);
    const engineBlocked = res.verdict === 'HARD_BLOCK' || res.verdict === 'HARD_BLOCK_NO_OVERRIDE' || res.verdict === 'ESCALATE_HR';
    const hrBlocked = row.hrTruth === 'BLOCK_OR_ESCALATE';

    if (res.routingTier === 'AUTO_CLEAR') tier0AutoCleared++;
    if (engineBlocked === hrBlocked) agreements++;
    else if (!engineBlocked && hrBlocked) falsePassBreaches++;
    else if (engineBlocked && !hrBlocked) falsePositiveBlocks++;
  }

  const total = dataset.length;
  const agreementPct = +(100 * agreements / total).toFixed(2);
  const falsePassPct = +(100 * falsePassBreaches / total).toFixed(2);
  const falsePositivePct = +(100 * falsePositiveBlocks / total).toFixed(2);
  const simulatedCstrPct = +(100 * tier0AutoCleared / total).toFixed(1);

  // Goodhart's Law Anti-Gaming Cap-Clustering Telemetry verification
  const healthyJpMtdOt = [18, 22, 26, 29, 31, 33, 35, 37, 40, 44.5, 24, 28, 30, 34, 36, 38, 41, 19, 25, 32];
  const gamedJpMtdOt = [44.5, 44.8, 45.0, 44.6, 44.9, 45.0, 44.7, 30, 28, 35, 44.5, 45.0, 22, 31, 44.8, 29, 33, 44.9, 45.0, 36];
  const healthyCheck = detectCapClusteringAnomaly(healthyJpMtdOt, 45.0, 0.5, 20.0);
  const gamedCheck = detectCapClusteringAnomaly(gamedJpMtdOt, 45.0, 0.5, 20.0);
  const antiGamingDetectorWorks = !healthyCheck.anomalyDetected && gamedCheck.anomalyDetected;

  const gates = [
    { name: 'HR Verdict Agreement', actual: `${agreementPct}%`, target: '≥ 99.5%', pass: agreementPct >= 99.5 },
    { name: 'False-Pass Statutory Breaches', actual: `${falsePassPct}% (${falsePassBreaches}/${total})`, target: '0.00% (Hard Gate)', pass: falsePassBreaches === 0 },
    { name: 'False-Positive Block Rate', actual: `${falsePositivePct}% (${falsePositiveBlocks}/${total})`, target: '< 3.0%', pass: falsePositivePct < 3.0 },
    { name: 'Simulated straight-through rate', actual: `${simulatedCstrPct}%`, target: '≥ 70.0%', pass: simulatedCstrPct >= 70.0 },
    { name: 'Goodhart Cap-Clustering Detector', actual: `Healthy=${healthyCheck.clusterPct}% (OK), Gamed=${gamedCheck.clusterPct}% (ALERT)`, target: 'Detects gaming ≥20%', pass: antiGamingDetectorWorks }
  ];

  return {
    suite: 'Shadow-Mode Launch-Gate Replay (200 Synthetic Submissions — demo)',
    totalSubmissions: total,
    agreements,
    falsePassBreaches,
    falsePositiveBlocks,
    tier0AutoCleared,
    agreementPct,
    falsePassPct,
    falsePositivePct,
    simulatedCstrPct,
    healthyCheck,
    gamedCheck,
    gates,
    gatePassed: gates.every(g => g.pass)
  };
}
