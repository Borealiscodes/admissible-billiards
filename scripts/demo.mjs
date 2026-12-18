import {
  DEFAULT_SQRT2_Q16,
  Q16_SCALE,
  runParityShot,
} from '../core/parity-shot.mjs';
import { evaluateDualCue } from '../core/dual-cue.mjs';
import { evaluateSheafLoop } from '../core/sheaf-loop.mjs';
import { formatDualTape } from '../views/dual-tape.mjs';
import { projectAccessibleReadout } from '../views/accessible-readout.mjs';
import { compareUnsettledSchedules } from '../sandbox/unsettled-scope.mjs';

const ONE = Q16_SCALE;
const TWO = 2n * Q16_SCALE;
const THREE = 3n * Q16_SCALE;

console.log('=== 1. Ledger 1: Parity Shot (budget=5, requestedTicks=6) ===');
const shot = runParityShot({
  slopeQ16: DEFAULT_SQRT2_Q16,
  budget: 5,
  requestedTicks: 6,
});
const tape = formatDualTape(shot);
console.log(tape.text);

console.log('\n=== 2. Ledger 2: Accessible Readout (<= 850 Hz, zero strobe) ===');
const readout = projectAccessibleReadout(shot);
for (const frame of readout.frames) {
  console.log(
    `${frame.brailleBar} | ${frame.audio.freqHz} Hz | ${frame.ariaLiveText}`,
  );
}

console.log('\n=== 3. Ledger 1: Dual-Cue Commutator ([A, B] = AB - BA) ===');
const swap = [
  [0n, ONE],
  [ONE, 0n],
];
const scaleX = [
  [TWO, 0n],
  [0n, ONE],
];
const dual = evaluateDualCue({
  cueA: swap,
  cueB: scaleX,
  stateVector: [ONE, THREE],
  budget: 2,
});
console.log(
  `commutes=${dual.commutes} | branchAB=[${dual.abState.join(', ')}] | branchBA=[${dual.baState.join(', ')}] | sha256=${dual.receiptSha256}`,
);

console.log('\n=== 4. Ledger 1: Sheaf Pocket Loop (3-room cycle) ===');
const loop = evaluateSheafLoop({
  edges: [
    { id: 'ab', from: 'A', to: 'B', restrictFrom: TWO, restrictTo: ONE },
    { id: 'bc', from: 'B', to: 'C', restrictFrom: ONE, restrictTo: TWO },
    { id: 'ca', from: 'C', to: 'A', restrictFrom: ONE, restrictTo: ONE },
  ],
  stalkValues: { A: ONE, B: TWO, C: ONE },
  budget: 3,
});
console.log(
  `closedLoop=${loop.closedLoop} | consistent=${loop.consistent} | sha256=${loop.receiptSha256}`,
);

console.log('\n=== 5. Sandbox (Non-Authoritative): Unsettled Scope Order ===');
const sandbox = compareUnsettledSchedules({ innerTokens: 1, budget: 2 });
console.log(
  `status=${sandbox.status} | authoritativeLedger1=${sandbox.authoritativeLedger1} | confluent=${sandbox.confluent} | innerFirst=${sandbox.innerFirst.innerTokens} | boundaryFirst=${sandbox.boundaryFirst.innerTokens}`,
);
