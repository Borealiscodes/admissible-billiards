import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SQRT2_Q16, Q16_SCALE } from '../core/parity-shot.mjs';
import { runCurvedShot } from '../core/curved-shot.mjs';
import { formatDualTape } from '../views/dual-tape.mjs';
import { formatCirclePhase } from '../views/circle-phase.mjs';
import { projectAccessibleReadout } from '../views/accessible-readout.mjs';

test('default 5-budget quadratic shot matches exact k^2 * Q16.16 quotients and prefixes', () => {
  const result = runCurvedShot({
    slopeQ16: DEFAULT_SQRT2_Q16,
    budget: 5,
    requestedTicks: 5,
  });

  assert.equal(result.mode, 'QUADRATIC_K2');
  assert.equal(result.scale, Number(Q16_SCALE));
  assert.equal(result.slopeQ16, 92682);
  assert.equal(result.budget, 5);
  assert.equal(result.refused, false);
  assert.equal(result.rotePrefix, '011001');
  assert.equal(result.sturmianPrefix, '10101');

  const popEvents = result.events.filter((event) => event.op === 'Pop');
  assert.deepEqual(
    popEvents.map((event) => event.quotient),
    ['1', '5', '12', '22', '35'],
  );

  assert.equal(result.events[0].op, 'Bind');
  assert.equal(result.events[0].mode, 'QUADRATIC_K2');
  assert.equal(result.events.at(-1).op, 'Collapse');
  assert.equal(result.events.at(-1).rule, 'CURVED_SHOT_SETTLED');
  assert.match(result.receiptSha256, /^[0-9a-f]{64}$/);
});

test('requesting tick 6 with budget 5 emits Refuse(BUDGET_EXCEEDED) and keeps receipt deterministic', () => {
  const first = runCurvedShot({
    slopeQ16: DEFAULT_SQRT2_Q16,
    budget: 5,
    requestedTicks: 6,
  });
  const second = runCurvedShot({
    slopeQ16: DEFAULT_SQRT2_Q16,
    budget: 5,
    requestedTicks: 6,
  });

  assert.equal(first.refused, true);
  assert.equal(first.receiptSha256, second.receiptSha256);
  assert.deepEqual(first.events[6], {
    seq: 6,
    op: 'Refuse',
    tick: 6,
    reason: 'BUDGET_EXCEEDED',
    budgetRemaining: 0,
  });
  assert.equal(first.events.at(-1).rule, 'CURVED_SHOT_PARTIAL_ON_BUDGET');
});

test('all Ledger 2 projections consume runCurvedShot without altering its SHA-256 receipt', () => {
  const shot = runCurvedShot({
    slopeQ16: DEFAULT_SQRT2_Q16,
    budget: 5,
    requestedTicks: 5,
  });
  const originalReceipt = shot.receiptSha256;

  const tape = formatDualTape(shot);
  const phase = formatCirclePhase(shot);
  const readout = projectAccessibleReadout(shot);

  assert.equal(tape.receiptSha256, originalReceipt);
  assert.equal(phase.receiptSha256, originalReceipt);
  assert.equal(readout.receiptSha256, originalReceipt);
  assert.equal(shot.receiptSha256, originalReceipt);
  assert.equal(readout.frames.length, 5);
  for (const frame of readout.frames) {
    assert.ok(frame.audio.freqHz > 0 && frame.audio.freqHz <= 850);
    assert.equal(frame.sensoryLock.strobeAllowed, false);
    assert.equal(frame.sensoryLock.cameraShakeAllowed, false);
  }
});
