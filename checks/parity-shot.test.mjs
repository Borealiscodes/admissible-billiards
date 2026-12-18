import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SQRT2_Q16,
  Q16_SCALE,
  runParityShot,
  saturateInt32,
} from '../core/parity-shot.mjs';

test('default 5-budget shot matches worked Q16.16 Rote and Sturmian prefixes', () => {
  const result = runParityShot({
    slopeQ16: DEFAULT_SQRT2_Q16,
    budget: 5,
    requestedTicks: 5,
  });

  assert.equal(result.scale, Number(Q16_SCALE));
  assert.equal(result.slopeQ16, 92682);
  assert.equal(result.budget, 5);
  assert.equal(result.refused, false);
  assert.equal(result.rotePrefix, '010011');
  assert.equal(result.sturmianPrefix, '11010');

  const popEvents = result.events.filter((event) => event.op === 'Pop');
  assert.deepEqual(
    popEvents.map((event) => event.quotient),
    ['1', '2', '4', '5', '7'],
  );

  assert.equal(result.events[0].op, 'Bind');
  assert.equal(result.events.at(-1).op, 'Collapse');
  assert.equal(result.events.at(-1).rule, 'PARITY_SHOT_SETTLED');
  assert.match(result.receiptSha256, /^[0-9a-f]{64}$/);
});

test('requesting tick 6 with budget 5 emits Refuse(BUDGET_EXCEEDED)', () => {
  const result = runParityShot({
    slopeQ16: DEFAULT_SQRT2_Q16,
    budget: 5,
    requestedTicks: 6,
  });

  assert.equal(result.refused, true);
  assert.equal(result.rotePrefix, '010011');
  assert.equal(result.sturmianPrefix, '11010');

  const refusal = result.events.find((event) => event.op === 'Refuse');
  assert.deepEqual(refusal, {
    seq: 6,
    op: 'Refuse',
    tick: 6,
    reason: 'BUDGET_EXCEEDED',
    budgetRemaining: 0,
  });
  assert.equal(result.events.at(-1).rule, 'PARITY_SHOT_PARTIAL_ON_BUDGET');
});

test('identical inputs produce identical SHA-256 receipts and signed 32-bit saturation holds', () => {
  const first = runParityShot({ slopeQ16: 92682, budget: 5, requestedTicks: 5 });
  const second = runParityShot({ slopeQ16: 92682, budget: 5, requestedTicks: 5 });

  assert.equal(first.receiptSha256, second.receiptSha256);
  assert.equal(saturateInt32(999999999999n), 2147483647n);
  assert.equal(saturateInt32(-999999999999n), -2147483648n);
});
