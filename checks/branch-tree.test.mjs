import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SQRT2_Q16,
  Q16_SCALE,
  runParityShot,
} from '../core/parity-shot.mjs';
import { runCurvedShot } from '../core/curved-shot.mjs';
import { evaluateDualCue } from '../core/dual-cue.mjs';
import { evaluateSheafLoop } from '../core/sheaf-loop.mjs';
import { formatBranchTree } from '../views/branch-tree.mjs';

const ONE = Q16_SCALE;
const TWO = 2n * Q16_SCALE;
const THREE = 3n * Q16_SCALE;

test('formatBranchTree indents surviving Pop steps, pruned Refuse leaf, and terminal Collapse', () => {
  const shot = runParityShot({
    slopeQ16: DEFAULT_SQRT2_Q16,
    budget: 5,
    requestedTicks: 6,
  });
  const originalReceipt = shot.receiptSha256;
  const tree = formatBranchTree(shot);

  assert.equal(tree.popCount, 5);
  assert.equal(tree.refuseCount, 1);
  assert.equal(tree.receiptSha256, originalReceipt);
  assert.equal(shot.receiptSha256, originalReceipt);

  const lines = tree.text.split('\n');
  assert.equal(lines[0], 'Bind (slopeQ16=92682, budget=5)');
  assert.equal(lines[1], '|-- [+] Pop (tick=1, r=1, d=1, budgetLeft=4)');
  assert.equal(
    lines[5],
    '        |-- [+] Pop (tick=5, r=1, d=0, budgetLeft=0)',
  );
  assert.equal(
    lines[6],
    '          +-- [x] Refuse (reason=BUDGET_EXCEEDED, tick=6, budgetLeft=0) (pruned)',
  );
  assert.equal(
    lines[7],
    '          `-- [*] Collapse (rule=PARITY_SHOT_PARTIAL_ON_BUDGET, rote=010011, sturmian=11010)',
  );
  assert.equal(lines.at(-1), `Receipt SHA-256 : ${originalReceipt}`);
});

test('formatBranchTree formats curved, dual-cue, and sheaf-loop logs consistently', () => {
  const curved = runCurvedShot({
    slopeQ16: DEFAULT_SQRT2_Q16,
    budget: 3,
    requestedTicks: 3,
  });
  const curvedTree = formatBranchTree(curved);
  assert.equal(curvedTree.popCount, 3);
  assert.equal(curvedTree.refuseCount, 0);
  assert.ok(curvedTree.text.startsWith('Bind (mode=QUADRATIC_K2, slopeQ16=92682, budget=3)'));
  assert.ok(curvedTree.text.includes('rule=CURVED_SHOT_SETTLED'));

  const conflict = evaluateDualCue({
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
  });
  const conflictTree = formatBranchTree(conflict);
  assert.equal(conflictTree.popCount, 0);
  assert.equal(conflictTree.refuseCount, 1);
  assert.ok(conflictTree.text.includes('reason=NON_COMMUTING_ORDER_CONFLICT'));
  assert.ok(conflictTree.text.includes('commutes=false'));

  const loop = evaluateSheafLoop({
    edges: [
      { id: 'ab', from: 'A', to: 'B' },
      { id: 'ba', from: 'B', to: 'A' },
    ],
    stalkValues: { A: ONE, B: ONE },
    budget: 2,
  });
  const loopTree = formatBranchTree(loop);
  assert.equal(loopTree.popCount, 2);
  assert.equal(loopTree.refuseCount, 0);
  assert.ok(loopTree.text.includes('edge=ab'));
  assert.ok(loopTree.text.includes('consistent=true'));
});

test('formatBranchTree rejects missing events arrays with TypeError', () => {
  assert.throws(() => formatBranchTree(null), TypeError);
  assert.throws(() => formatBranchTree({}), TypeError);
});
