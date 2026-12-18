import { Q16_SCALE } from '../core/parity-shot.mjs';

const TWO_Q16 = 2n * Q16_SCALE;
export const DEFAULT_PHASE_SLOTS = 16;

function positiveMod(value, modulus) {
  const remainder = value % modulus;
  return remainder < 0n ? remainder + modulus : remainder;
}

export function renderPhaseTrack(positionQ16, periodQ16, slots = DEFAULT_PHASE_SLOTS) {
  const width = Number(slots);
  if (!Number.isInteger(width) || width < 4 || width % 2 !== 0) {
    throw new RangeError('slots must be an even integer >= 4');
  }

  const wrapped = positiveMod(positionQ16, periodQ16);
  const index = Math.min(width - 1, Number((wrapped * BigInt(width)) / periodQ16));
  const half = width / 2;

  const cells = [];
  for (let i = 0; i < width; i += 1) {
    if (i === half) {
      cells.push('|');
    }
    cells.push(i === index ? '*' : '.');
  }
  return `[${cells.join('')}]`;
}

export function formatCirclePhase(shotResult, { slots = DEFAULT_PHASE_SLOTS } = {}) {
  const rows = [
    Object.freeze({
      tick: 0,
      quotient: '0',
      mod1Track: renderPhaseTrack(0n, Q16_SCALE, slots),
      mod2Track: renderPhaseTrack(0n, TWO_Q16, slots),
      roteParity: 0,
      sinePositiveBit: 0,
    }),
  ];

  for (const event of shotResult.events) {
    if (event.op !== 'Pop') continue;

    const scaled = BigInt(event.scaledProduct);
    const parity = Number(event.r);
    // For k > 0 on irrational boundaries, sin(pi * k * alpha) > 0 flips parity.
    const sinePositiveBit = parity ^ 1;

    rows.push(
      Object.freeze({
        tick: event.tick,
        quotient: String(event.quotient),
        mod1Track: renderPhaseTrack(scaled, Q16_SCALE, slots),
        mod2Track: renderPhaseTrack(scaled, TWO_Q16, slots),
        roteParity: parity,
        sinePositiveBit,
      }),
    );
  }

  const header =
    'tick | q_k | mod-1 (drops parity) | mod-2 (0 half | 1 half) | r_k | sin>0';
  const body = rows.map(
    (row) =>
      `${String(row.tick).padStart(4, ' ')} | ${row.quotient.padStart(3, ' ')} | ${row.mod1Track}   | ${row.mod2Track}      |  ${row.roteParity}  |   ${row.sinePositiveBit}`,
  );
  const text = [
    header,
    ...body,
    `Receipt SHA-256 : ${shotResult.receiptSha256}`,
  ].join('\n');

  return Object.freeze({
    receiptSha256: shotResult.receiptSha256,
    slots: Number(slots),
    rows: Object.freeze(rows),
    text,
  });
}
