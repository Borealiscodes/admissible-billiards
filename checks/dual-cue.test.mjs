import test from 'node:test';
import assert from 'node:assert/strict';
import { Q16_SCALE } from '../core/parity-shot.mjs';
import { evaluateDualCue } from '../core/dual-cue.mjs';

const ONE = Q16_SCALE;
const TWO = 2n * Q16_SCALE;
const THREE = 3n * Q16_SCALE;

test('commuting diagonal cues emit Pop and collapse to a single admissible future', () => {
  const cueA = [
    [TWO, 0n],
    [0n, ONE],
  ];
  const cueB = [
    [ONE, 0n],
    [0n, THREE],
  ];
  const stateVector = [ONE, TWO];

  const result = evaluateDualCue({ cueA, cueB, stateVector, budget: 2 });

  assert.equal(result.commutes, true);
  assert.equal(result.refused, false);
  assert.deepEqual(result.commutator, [
    ['0', '0'],
    ['0', '0'],
  ]);
  assert.deepEqual(result.abState, result.baState);
  assert.deepEqual(result.abState, [TWO.toString(), (6n * ONE).toString()]);
  assert.equal(result.events[1].op, 'Pop');
  assert.equal(result.events[1].order, 'A_THEN_B_EQUIV_B_THEN_A');
  assert.equal(result.events[2].rule, 'DUAL_CUE_COMMUTING_FUTURE');
  assert.match(result.receiptSha256, /^[0-9a-f]{64}$/);
});

test('non-commuting cues refuse automatic merge and expose both branchAB and branchBA', () => {
  const swap = [
    [0n, ONE],
    [ONE, 0n],
  ];
  const scaleX = [
    [TWO, 0n],
    [0n, ONE],
  ];
  const stateVector = [ONE, THREE];

  const result = evaluateDualCue({
    cueA: swap,
    cueB: scaleX,
    stateVector,
    budget: 2,
  });

  assert.equal(result.commutes, false);
  assert.equal(result.refused, true);
  assert.deepEqual(result.commutator, [
    ['0', (-ONE).toString()],
    [ONE.toString(), '0'],
  ]);
  assert.deepEqual(result.abState, [THREE.toString(), TWO.toString()]);
  assert.deepEqual(result.baState, [(6n * ONE).toString(), ONE.toString()]);
  assert.equal(result.events[1].op, 'Refuse');
  assert.equal(result.events[1].reason, 'NON_COMMUTING_ORDER_CONFLICT');
  assert.equal(result.events[2].rule, 'DUAL_CUE_SPLIT_FUTURES');
});

test('dual-cue evaluation with budget < 2 halts with Refuse(BUDGET_EXCEEDED) and seals deterministically', () => {
  const identity = [
    [ONE, 0n],
    [0n, ONE],
  ];
  const first = evaluateDualCue({
    cueA: identity,
    cueB: identity,
    stateVector: [ONE, ONE],
    budget: 1,
  });
  const second = evaluateDualCue({
    cueA: identity,
    cueB: identity,
    stateVector: [ONE, ONE],
    budget: 1,
  });

  assert.equal(first.commutes, null);
  assert.equal(first.refused, true);
  assert.equal(first.events[1].op, 'Refuse');
  assert.equal(first.events[1].reason, 'BUDGET_EXCEEDED');
  assert.equal(first.events[2].rule, 'DUAL_CUE_HALTED_ON_BUDGET');
  assert.equal(first.receiptSha256, second.receiptSha256);
});
