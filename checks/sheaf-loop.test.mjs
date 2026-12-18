import test from 'node:test';
import assert from 'node:assert/strict';
import { Q16_SCALE } from '../core/parity-shot.mjs';
import { evaluateSheafLoop } from '../core/sheaf-loop.mjs';

const ONE = Q16_SCALE;
const TWO = 2n * Q16_SCALE;

test('zero-friction closed 3-pocket cycle commits every edge with Pop and collapses as consistent', () => {
  const edges = [
    { id: 'ab', from: 'A', to: 'B', restrictFrom: TWO, restrictTo: ONE },
    { id: 'bc', from: 'B', to: 'C', restrictFrom: ONE, restrictTo: TWO },
    { id: 'ca', from: 'C', to: 'A', restrictFrom: ONE, restrictTo: ONE },
  ];
  const stalkValues = {
    A: ONE,
    B: TWO,
    C: ONE,
  };

  const result = evaluateSheafLoop({ edges, stalkValues, budget: 3 });

  assert.equal(result.closedLoop, true);
  assert.equal(result.consistent, true);
  assert.equal(result.refused, false);
  assert.deepEqual(
    result.edgeResiduals.map((item) => item.coboundary),
    ['0', '0', '0'],
  );
  assert.deepEqual(
    result.events.filter((event) => event.op === 'Pop').map((event) => event.edgeId),
    ['ab', 'bc', 'ca'],
  );
  assert.equal(result.events.at(-1).rule, 'SHEAF_LOOP_CONSISTENT');
  assert.match(result.receiptSha256, /^[0-9a-f]{64}$/);
});

test('twisted edge with nonzero coboundary emits Refuse(SHEAF_COBOUNDARY_MISMATCH)', () => {
  const edges = [
    { id: 'ab', from: 'A', to: 'B', restrictFrom: ONE, restrictTo: ONE },
    { id: 'ba', from: 'B', to: 'A', restrictFrom: ONE, restrictTo: TWO },
  ];
  const stalkValues = {
    A: ONE,
    B: ONE,
  };

  const result = evaluateSheafLoop({ edges, stalkValues, budget: 2 });

  assert.equal(result.closedLoop, true);
  assert.equal(result.consistent, false);
  assert.equal(result.refused, true);
  assert.deepEqual(result.events[2], {
    seq: 2,
    op: 'Refuse',
    edgeId: 'ba',
    from: 'B',
    to: 'A',
    coboundary: ONE.toString(),
    reason: 'SHEAF_COBOUNDARY_MISMATCH',
    budgetRemaining: 0,
  });
  assert.equal(result.events.at(-1).rule, 'SHEAF_LOOP_FRICTION_REFUSED');
});

test('open consistent path collapses as SHEAF_PATH_OPEN rather than a closed cycle', () => {
  const edges = [
    { id: 'ab', from: 'A', to: 'B', restrictFrom: ONE, restrictTo: ONE },
  ];
  const result = evaluateSheafLoop({
    edges,
    stalkValues: { A: TWO, B: TWO },
    budget: 1,
  });

  assert.equal(result.closedLoop, false);
  assert.equal(result.consistent, false);
  assert.equal(result.refused, false);
  assert.equal(result.events.at(-1).rule, 'SHEAF_PATH_OPEN');
});

test('missing stalk and mid-cycle budget exhaustion halt with explicit Refuse codes and stable receipts', () => {
  const missing = evaluateSheafLoop({
    edges: [{ id: 'az', from: 'A', to: 'Z' }],
    stalkValues: { A: ONE },
    budget: 1,
  });
  assert.equal(missing.refused, true);
  assert.equal(missing.events[1].reason, 'MISSING_ROOM_STALK');
  assert.equal(missing.events.at(-1).rule, 'SHEAF_LOOP_MISSING_STALK');

  const cycleEdges = [
    { id: 'ab', from: 'A', to: 'B' },
    { id: 'ba', from: 'B', to: 'A' },
  ];
  const first = evaluateSheafLoop({
    edges: cycleEdges,
    stalkValues: { B: ONE, A: ONE },
    budget: 1,
  });
  const second = evaluateSheafLoop({
    edges: cycleEdges,
    stalkValues: { A: ONE, B: ONE },
    budget: 1,
  });

  assert.equal(first.refused, true);
  assert.equal(first.events[2].reason, 'BUDGET_EXCEEDED');
  assert.equal(first.events.at(-1).rule, 'SHEAF_LOOP_HALTED_ON_BUDGET');
  assert.equal(first.receiptSha256, second.receiptSha256);
});
