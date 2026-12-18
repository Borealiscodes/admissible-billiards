import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import {
  DEFAULT_SQRT2_Q16,
  Q16_SCALE,
  runParityShot,
} from '../core/parity-shot.mjs';
import { runCurvedShot } from '../core/curved-shot.mjs';
import { evaluateDualCue } from '../core/dual-cue.mjs';
import { evaluateSheafLoop } from '../core/sheaf-loop.mjs';
import { verifyLedgerReceipt } from '../core/receipt-verifier.mjs';
import { compareUnsettledSchedules } from '../sandbox/unsettled-scope.mjs';

const testFiles = readdirSync('checks')
  .filter((name) => name.endsWith('.test.mjs'))
  .sort()
  .map((name) => `checks/${name}`);

assert.ok(testFiles.length > 0, 'Expected at least one *.test.mjs file in checks/');

execFileSync(process.execPath, ['--test', ...testFiles], { stdio: 'inherit' });
execFileSync(process.execPath, ['scripts/demo.mjs'], { stdio: 'ignore' });

const ONE = Q16_SCALE;
const TWO = 2n * Q16_SCALE;
const THREE = 3n * Q16_SCALE;

const ledgerResults = [
  ['parity-shot', runParityShot({ slopeQ16: DEFAULT_SQRT2_Q16, budget: 5, requestedTicks: 6 })],
  ['curved-shot', runCurvedShot({ slopeQ16: DEFAULT_SQRT2_Q16, budget: 5, requestedTicks: 5 })],
  [
    'dual-cue',
    evaluateDualCue({
      cueA: [
        [0n, ONE],
        [ONE, 0n],
      ],
      cueB: [
        [TWO, 0n],
        [0n, ONE],
      ],
      stateVector: [ONE, THREE],
      budget: 2,
    }),
  ],
  [
    'sheaf-loop',
    evaluateSheafLoop({
      edges: [
        { id: 'ab', from: 'A', to: 'B', restrictFrom: TWO, restrictTo: ONE },
        { id: 'bc', from: 'B', to: 'C', restrictFrom: ONE, restrictTo: TWO },
        { id: 'ca', from: 'C', to: 'A', restrictFrom: ONE, restrictTo: ONE },
      ],
      stalkValues: { A: ONE, B: TWO, C: ONE },
      budget: 3,
    }),
  ],
];

for (const [label, result] of ledgerResults) {
  const check = verifyLedgerReceipt(result);
  assert.equal(
    check.valid,
    true,
    `${label} failed receipt verification: ${check.issues.join(', ')}`,
  );
  console.log(`[ok] ${label}: valid=${check.valid} sha256=${result.receiptSha256}`);
}

const sandbox = compareUnsettledSchedules({ innerTokens: 1, budget: 2 });
assert.equal(sandbox.authoritativeLedger1, false);
assert.equal(sandbox.confluent, false);
console.log(
  `[ok] sandbox quarantined: authoritativeLedger1=${sandbox.authoritativeLedger1} confluent=${sandbox.confluent}`,
);
