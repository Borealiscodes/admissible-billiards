import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SQRT2_Q16, runParityShot } from '../core/parity-shot.mjs';
import {
  BASE_AUDIO_HZ,
  BRAILLE_CELLS,
  MAX_AUDIO_HZ,
  bearingFromBits,
  clampAudioHz,
  projectAccessibleReadout,
  renderBrailleRadarBar,
} from '../views/accessible-readout.mjs';

test('audio limiter clamps values to <= 850 Hz and falls back on invalid inputs', () => {
  assert.equal(MAX_AUDIO_HZ, 850);
  assert.equal(clampAudioHz(2400), MAX_AUDIO_HZ);
  assert.equal(clampAudioHz(440), 440);
  assert.equal(clampAudioHz(0), BASE_AUDIO_HZ);
  assert.equal(clampAudioHz(-120), BASE_AUDIO_HZ);
  assert.equal(clampAudioHz(Number.NaN), BASE_AUDIO_HZ);
});

test('bearing mapping stays within ternary {-1, 0, +1} and Braille bars stay 5 cells in U+2800..U+28FF', () => {
  assert.equal(bearingFromBits(0, 0), 0);
  assert.equal(bearingFromBits(1, 0), 0);
  assert.equal(bearingFromBits(1, 1), 1);
  assert.equal(bearingFromBits(0, 1), -1);

  for (let tick = 0; tick <= 5; tick += 1) {
    const bar = renderBrailleRadarBar(tick, 5, tick % 2, (tick + 1) % 2);
    assert.equal(bar.length, BRAILLE_CELLS);
    assert.match(bar, /^[\u2800-\u28FF]{5}$/);
  }
});

test('projectAccessibleReadout preserves Ledger 1 receipt and enforces sensory locks on Pop and Refuse', () => {
  const shot = runParityShot({
    slopeQ16: DEFAULT_SQRT2_Q16,
    budget: 5,
    requestedTicks: 6,
  });
  const beforeReceipt = shot.receiptSha256;
  const readout = projectAccessibleReadout(shot);

  assert.equal(readout.receiptSha256, beforeReceipt);
  assert.equal(shot.receiptSha256, beforeReceipt);
  assert.equal(readout.refused, true);
  assert.equal(readout.frames.length, 6);

  for (const frame of readout.frames) {
    assert.equal(frame.role, 'status');
    assert.equal(frame.ariaLive, 'polite');
    assert.ok([-1, 0, 1].includes(frame.bearing));
    assert.equal(frame.brailleBar.length, 5);
    assert.match(frame.brailleBar, /^[\u2800-\u28FF]{5}$/);
    assert.ok(frame.audio.freqHz > 0 && frame.audio.freqHz <= 850);
    assert.equal(frame.audio.maxHz, 850);
    assert.equal(frame.sensoryLock.strobeAllowed, false);
    assert.equal(frame.sensoryLock.cameraShakeAllowed, false);
  }

  assert.equal(
    readout.frames[2].ariaLiveText,
    'Tick 3: parity 0, switch 0, bearing 0, budget left 2',
  );
  assert.equal(
    readout.frames[5].ariaLiveText,
    'Tick 6 refused: BUDGET_EXCEEDED, budget left 0',
  );
});
