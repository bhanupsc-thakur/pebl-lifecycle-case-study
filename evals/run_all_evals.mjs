import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runPolicyGraphGoldenEvals } from './policy-graph-golden.eval.mjs';
import { runAlfieLayer1Evals } from './alfie-layer1-ai.eval.mjs';
import { runShadowModeReplayEval } from './shadow-mode-replay.eval.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const l2 = runPolicyGraphGoldenEvals();
const l1 = runAlfieLayer1Evals();
const shadow = runShadowModeReplayEval();

const allPassed = l2.gatePassed && l1.gatePassed && shadow.gatePassed;

const report = {
  generatedAt: new Date().toISOString(),
  overallStatus: allPassed ? 'PASS_ALL_LAUNCH_GATES' : 'FAIL_BLOCKED_FROM_GA',
  summary: {
    layer2GoldenFixtures: `${l2.passed}/${l2.total} (${l2.passRatePct}%)`,
    layer1ExtractionF1: `${l1.metrics.extractionF1Pct}% (gate ≥ ${l1.metrics.extractionF1GatePct}%)`,
    layer1DateExactMatch: `${l1.metrics.dateExactMatchPct}% (gate ≥ ${l1.metrics.dateExactGatePct}%)`,
    layer1AdversarialCatch: `${l1.metrics.adversarialHallucinationCatchPct}% (gate 100%)`,
    layer1GdprArt9Leaks: `${l1.metrics.gdprMedicalLeakCount} (gate 0)`,
    shadowModeAgreement: `${shadow.agreementPct}% (${shadow.agreements}/${shadow.totalSubmissions}, gate ≥ 99.5%)`,
    shadowModeFalsePassBreaches: `${shadow.falsePassPct}% (hard gate 0.00%)`,
    shadowModeFalsePositiveBlocks: `${shadow.falsePositivePct}% (gate < 3.0%)`,
    shadowModeSimulatedCstr: `${shadow.simulatedCstrPct}% (target ≥ 70.0%)`
  },
  suites: { layer2: l2, layer1: l1, shadowMode: shadow }
};

fs.writeFileSync(path.join(__dirname, 'latest-eval-report.json'), JSON.stringify(report, null, 2) + '\n');

console.log('\n======================================================================');
console.log(' LIFECYCLE GUARD — LAUNCH-GATE TEST HARNESS');
console.log(' NOTE: synthetic test cases; extraction predictions are hand-written');
console.log(' stand-ins (no model called). Demonstrates the gates, not Pebl results.');
console.log('======================================================================');
console.log(` 1. ${l2.suite}: ${l2.passed}/${l2.total} PASSED (${l2.passRatePct}%) -> ${l2.gatePassed ? 'PASS' : 'FAIL'}`);
if (l2.failed > 0) {
  l2.results.filter(r => !r.pass).forEach(r => console.log(`    ✗ [${r.id}] ${r.name} -> ${r.actual}`));
}

console.log(` 2. ${l1.suite}:`);
console.log(`    • Extraction F1: ${l1.metrics.extractionF1Pct}% (gate ≥ 98.5%) | Date Exact Match: ${l1.metrics.dateExactMatchPct}% (gate ≥ 99.5%)`);
console.log(`    • Adversarial Hallucination Verifier Catch Rate: ${l1.metrics.adversarialHallucinationCatchPct}% (gate 100%)`);
console.log(`    • GDPR Art. 9 Medical Privacy Leaks: ${l1.metrics.gdprMedicalLeakCount} (gate 0) -> ${l1.gatePassed ? 'PASS' : 'FAIL'}`);

console.log(` 3. ${shadow.suite}:`);
shadow.gates.forEach(g => console.log(`    • ${g.pass ? '✓' : '✗'} ${g.name}: ${g.actual} (target: ${g.target})`));

console.log('----------------------------------------------------------------------');
console.log(` OVERALL LAUNCH GATE STATUS: ${report.overallStatus}`);
console.log('======================================================================\n');

if (!allPassed) {
  process.exit(1);
}
