export const MAX_AUDIO_HZ = 850;
export const BASE_AUDIO_HZ = 220;
export const SWITCH_STEP_HZ = 110;
export const BRAILLE_CELLS = 5;

const BRAILLE_BLANK = '\u2800';
const BRAILLE_PARITY_EVEN = '\u2801';
const BRAILLE_PARITY_ODD = '\u2807';
const BRAILLE_SWITCH_MARK = '\u28FF';

export function clampAudioHz(hz) {
  const numeric = Number(hz);
  if (!Number.isFinite(numeric) || numeric <= 0) return BASE_AUDIO_HZ;
  return Math.min(numeric, MAX_AUDIO_HZ);
}

export function bearingFromBits(parity, switchBit) {
  if (switchBit === 0) return 0;
  return parity === 1 ? 1 : -1;
}

export function renderBrailleRadarBar(tick, totalTicks, parity, switchBit) {
  const span = Math.max(1, Number(totalTicks));
  const clampedTick = Math.max(0, Math.min(Number(tick), span));
  const activeIndex = Math.min(
    BRAILLE_CELLS - 1,
    Math.floor((clampedTick * (BRAILLE_CELLS - 1)) / span),
  );

  const cells = [];
  for (let i = 0; i < BRAILLE_CELLS; i += 1) {
    if (i !== activeIndex) {
      cells.push(BRAILLE_BLANK);
    } else if (switchBit === 1) {
      cells.push(BRAILLE_SWITCH_MARK);
    } else {
      cells.push(parity === 1 ? BRAILLE_PARITY_ODD : BRAILLE_PARITY_EVEN);
    }
  }
  return cells.join('');
}

export function projectAccessibleReadout(shotResult) {
  const totalTicks = Math.max(1, shotResult.budget);
  const frames = [];

  for (const event of shotResult.events) {
    if (event.op === 'Pop') {
      const bearing = bearingFromBits(event.r, event.d);
      const rawHz =
        BASE_AUDIO_HZ + event.r * SWITCH_STEP_HZ + event.d * SWITCH_STEP_HZ;
      const freqHz = clampAudioHz(rawHz);
      const brailleBar = renderBrailleRadarBar(
        event.tick,
        totalTicks,
        event.r,
        event.d,
      );

      frames.push(
        Object.freeze({
          seq: event.seq,
          op: 'Pop',
          tick: event.tick,
          role: 'status',
          ariaLive: 'polite',
          ariaLiveText: `Tick ${event.tick}: parity ${event.r}, switch ${event.d}, bearing ${bearing}, budget left ${event.budgetRemaining}`,
          bearing,
          brailleBar,
          audio: Object.freeze({
            freqHz,
            maxHz: MAX_AUDIO_HZ,
            waveform: 'sine',
          }),
          sensoryLock: Object.freeze({
            strobeAllowed: false,
            cameraShakeAllowed: false,
          }),
        }),
      );
    } else if (event.op === 'Refuse') {
      frames.push(
        Object.freeze({
          seq: event.seq,
          op: 'Refuse',
          tick: event.tick,
          role: 'status',
          ariaLive: 'polite',
          ariaLiveText: `Tick ${event.tick} refused: ${event.reason}, budget left 0`,
          bearing: 0,
          brailleBar: renderBrailleRadarBar(totalTicks, totalTicks, 0, 0),
          audio: Object.freeze({
            freqHz: clampAudioHz(BASE_AUDIO_HZ),
            maxHz: MAX_AUDIO_HZ,
            waveform: 'sine',
          }),
          sensoryLock: Object.freeze({
            strobeAllowed: false,
            cameraShakeAllowed: false,
          }),
        }),
      );
    }
  }

  return Object.freeze({
    receiptSha256: shotResult.receiptSha256,
    rotePrefix: shotResult.rotePrefix,
    sturmianPrefix: shotResult.sturmianPrefix,
    refused: shotResult.refused,
    frames: Object.freeze(frames),
  });
}
