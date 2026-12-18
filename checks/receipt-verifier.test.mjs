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
import {
  computeReceiptSha256,
  verifyLedgerReceipt,
} from '../core/receipt-verifier.mjs';

const ONE = Q16_SCALE;

test('verifyLedgerReceipt passes all four Ledger 1 core kernels unchanged', () => {
  const results = [
    runParityShot({ slopeQ16: DEFAULT_SQRT2_Q16, budget: 5, requestedTicks: 6 }),
    runCurvedShot({ slopeQ16: DEFAULT_SQRT2_Q16, budget: 5, requestedTicks: 5 }),
    evaluateDualCue({
      cueA: [
        [ONE, 0n],
        [0n, ONE],
      ],
      cueB: [
        [ONE, 0n],
        [0n, ONE],
      ],
      stateVector: [ONE, ONE],
      budget: 2,
    }),
    evaluateSheafLoop({
      edges: [
        { id: 'ab', from: 'A', to: 'B' },
        { id: 'ba', from: 'B', to: 'A' },
      ],
      stalkValues: { A: ONE, B: ONE },
      budget: 2,
    }),
  ];

  for (const result of results) {
    const check = verifyLedgerReceipt(result);
    assert.equal(check.valid, true);
    assert.equal(check.structureOk, true);
    assert.equal(check.digestMatches, true);
    assert.equal(check.expectedReceipt, result.receiptSha256);
    assert.equal(check.actualReceipt, result.receiptSha256);
    assert.deepEqual(check.issues, []);
  }
});

test('mutating a single recorded bit without re-hashing fails digestMatches while structureOk remains true', () => {
  const shot = runParityShot({
    slopeQ16: DEFAULT_SQRT2_Q16,
    budget: 5,
    requestedTicks: 5,
  });
  const tamperedEvents = shot.events.map((event) =>
    event.seq === 1 ? { ...event, r: event.r ^ 1 } : { ...event },
  );

  const check = verifyLedgerReceipt({
    events: tamperedEvents,
    receiptSha256: shot.receiptSha256,
  });

  assert.equal(check.valid, false);
  assert.equal(check.structureOk, true);
  assert.equal(check.digestMatches, false);
  assert.deepEqual(check.issues, ['SHA256_RECEIPT_MISMATCH']);
});

test('re-hashing a structurally invalid event log still fails structureOk', () => {
  const forgedEvents = [
    { seq: 0, op: 'Pop', tick: 1 },
    { seq: 1, op: 'Collapse', rule: 'EARLY' },
    { seq: 3, op: 'Mutate', tick: 2 },
  ];
  const forgedReceipt = computeReceiptSha256(forgedEvents);

  const check = verifyLedgerReceipt({
    events: forgedEvents,
    receiptSha256: forgedReceipt,
  });

  assert.equal(check.valid, false);
  assert.equal(check.structureOk, false);
  assert.equal(check.digestMatches, true);
  assert.ok(check.issues.includes('MISSING_INITIAL_BIND'));
  assert.ok(check.issues.includes('MISSING_TERMINAL_COLLAPSE'));
  assert.ok(check.issues.includes('PREMATURE_COLLAPSE_AT_1'));
  assert.ok(check.issues.includes('NON_CONTIGUOUS_SEQ_AT_2'));
  assert.ok(check.issues.includes('INVALID_OP_AT_2'));
});

test('non-object inputs and non-array computeReceiptSha256 inputs are rejected cleanly', () => {
  const invalid = verifyLedgerReceipt(null);
  assert.equal(invalid.valid, false);
  assert.equal(invalid.structureOk, false);
  assert.equal(invalid.digestMatches, false);
  assert.deepEqual(invalid.issues, ['LEDGER_RESULT_NOT_OBJECT']);

  assert.throws(() => computeReceiptSha256('not-an-array'), TypeError);
});
