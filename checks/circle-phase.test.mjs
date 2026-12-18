import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SQRT2_Q16,
  Q16_SCALE,
  runParityShot,
} from '../core/parity-shot.mjs';
import {
  DEFAULT_PHASE_SLOTS,
  formatCirclePhase,
  renderPhaseTrack,
} from '../views/circle-phase.mjs';

test('renderPhaseTrack validates even slot count >= 4 and places * in the matching half', () => {
  assert.throws(() => renderPhaseTrack(0n, Q16_SCALE, 3), RangeError);
  assert.throws(() => renderPhaseTrack(0n, Q16_SCALE, 2), RangeError);

  const twoQ16 = 2n * Q16_SCALE;
  const leftTrack = renderPhaseTrack(0n, twoQ16, 8);
  const rightTrack = renderPhaseTrack(Q16_SCALE, twoQ16, 8);

  const [leftA, leftB] = leftTrack.slice(1, -1).split('|');
  assert.ok(leftA.includes('*'));
  assert.ok(!leftB.includes('*'));

  const [rightA, rightB] = rightTrack.slice(1, -1).split('|');
  assert.ok(!rightA.includes('*'));
  assert.ok(rightB.includes('*'));
});

test('formatCirclePhase aligns mod-2 semicircle with Rote parity and flips sin>0 for k > 0', () => {
  const shot = runParityShot({
    slopeQ16: DEFAULT_SQRT2_Q16,
    budget: 5,
    requestedTicks: 5,
  });
  const phase = formatCirclePhase(shot, { slots: DEFAULT_PHASE_SLOTS });

  assert.equal(phase.receiptSha256, shot.receiptSha256);
  assert.equal(phase.slots, DEFAULT_PHASE_SLOTS);
  assert.equal(phase.rows.length, 6);

  // At tick 0 both floor parity and positive-sine test evaluate to 0.
  assert.equal(phase.rows[0].tick, 0);
  assert.equal(phase.rows[0].roteParity, 0);
  assert.equal(phase.rows[0].sinePositiveBit, 0);

  // For positive integer ticks k = 1..5, sin>0 flips every bit of r_k.
  assert.deepEqual(
    phase.rows.map((row) => row.roteParity),
,
  );
  assert.deepEqual(
    phase.rows.map((row) => row.sinePositiveBit),
,
  );

  for (const row of phase.rows) {
    const [leftHalf, rightHalf] = row.mod2Track.slice(1, -1).split('|');
    if (row.roteParity === 0) {
      assert.ok(leftHalf.includes('*'));
      assert.ok(!rightHalf.includes('*'));
    } else {
      assert.ok(!leftHalf.includes('*'));
      assert.ok(rightHalf.includes('*'));
    }
  }

  assert.equal(
    phase.text.split('\n').at(-1),
    `Receipt SHA-256 : ${shot.receiptSha256}`,
  );
});
