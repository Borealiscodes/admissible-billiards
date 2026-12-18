import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SQRT2_Q16, runParityShot } from '../core/parity-shot.mjs';
import { collectDistinctFactors, formatDualTape } from '../views/dual-tape.mjs';
import {
  SANDBOX_STATUS,
  compareUnsettledSchedules,
} from '../sandbox/unsettled-scope.mjs';

test('formatDualTape aligns Rote and Sturmian rows and tracks 2-bit factor growth', () => {
  const shot5 = runParityShot({
    slopeQ16: DEFAULT_SQRT2_Q16,
    budget: 5,
    requestedTicks: 6,
  });
  const tape5 = formatDualTape(shot5);

  assert.equal(tape5.rotePrefix, '010011');
  assert.equal(tape5.sturmianPrefix, '11010');
  assert.deepEqual(tape5.roteBlocks, ['00', '01', '10', '11']);
  assert.deepEqual(tape5.missingRoteBlocks, []);
  assert.deepEqual(tape5.sturmianBlocks, ['01', '10', '11']);
  assert.equal(tape5.sturmianBlocks.length, 3);
  assert.equal(tape5.receiptSha256, shot5.receiptSha256);

  const lines = tape5.text.split('\n');
  assert.equal(lines[0], 'Rote parity     : 0 1 0 0 1 1');
  assert.equal(lines[1], 'Sturmian switch : - 1 1 0 1 0');
  assert.ok(lines.some((line) => line.includes('[x] tick 6: Refuse (BUDGET_EXCEEDED, budgetLeft=0)')));
  assert.equal(lines.at(-1), `Receipt SHA-256 : ${shot5.receiptSha256}`);
});

test('collectDistinctFactors validates width and sorts unique blocks', () => {
  assert.deepEqual(collectDistinctFactors('01001101', 2), ['00', '01', '10', '11']);
  assert.throws(() => collectDistinctFactors('0101', 0), RangeError);
});

test('unsettled-scope sandbox stays quarantined, diverges by schedule order, and halts on low budget', () => {
  const diverged = compareUnsettledSchedules({ innerTokens: 1, budget: 2 });

  assert.equal(diverged.status, SANDBOX_STATUS);
  assert.equal(diverged.authoritativeLedger1, false);
  assert.equal(diverged.confluent, false);
  assert.equal(diverged.innerFirst.halted, false);
  assert.equal(diverged.innerFirst.innerTokens, 2);
  assert.equal(diverged.innerFirst.boundaryOpen, false);
  assert.equal(diverged.boundaryFirst.halted, false);
  assert.equal(diverged.boundaryFirst.innerTokens, 1);
  assert.equal(diverged.boundaryFirst.boundaryOpen, false);

  const halted = compareUnsettledSchedules({ innerTokens: 1, budget: 1 });
  assert.equal(halted.confluent, false);
  assert.equal(halted.innerFirst.halted, true);
  assert.equal(halted.innerFirst.reason, 'BUDGET_EXCEEDED');
  assert.equal(halted.boundaryFirst.halted, false);
});
