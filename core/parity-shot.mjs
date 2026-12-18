import { createHash } from 'node:crypto';

export const Q16_SCALE = 65536n;
export const DEFAULT_SQRT2_Q16 = 92682n;
export const MAX_INT32 = 2147483647n;
export const MIN_INT32 = -2147483648n;

export function saturateInt32(value) {
  if (value > MAX_INT32) return MAX_INT32;
  if (value < MIN_INT32) return MIN_INT32;
  return value;
}

export function runParityShot({
  slopeQ16 = DEFAULT_SQRT2_Q16,
  budget = 5,
  requestedTicks = budget,
} = {}) {
  const slope = saturateInt32(BigInt(slopeQ16));
  const maxSteps = Number(budget);
  const targetTicks = Number(requestedTicks);

  if (!Number.isInteger(maxSteps) || maxSteps < 0) {
    throw new RangeError('budget must be a non-negative integer');
  }
  if (!Number.isInteger(targetTicks) || targetTicks < 0) {
    throw new RangeError('requestedTicks must be a non-negative integer');
  }

  const events = [
    {
      seq: 0,
      op: 'Bind',
      tick: 0,
      slopeQ16: slope.toString(),
      budgetRemaining: maxSteps,
    },
  ];

  const roteBits =;
  const sturmianBits = [];
  let prevParity = 0;
  let remaining = maxSteps;
  let refused = false;

  for (let k = 1; k <= targetTicks; k += 1) {
    if (remaining === 0) {
      events.push({
        seq: events.length,
        op: 'Refuse',
        tick: k,
        reason: 'BUDGET_EXCEEDED',
        budgetRemaining: 0,
      });
      refused = true;
      break;
    }

    const scaledProduct = BigInt(k) * slope;
    const quotient = scaledProduct / Q16_SCALE;
    const parity = Number(quotient & 1n);
    const switchBit = parity ^ prevParity;

    remaining -= 1;
    prevParity = parity;
    roteBits.push(parity);
    sturmianBits.push(switchBit);

    events.push({
      seq: events.length,
      op: 'Pop',
      tick: k,
      scaledProduct: scaledProduct.toString(),
      quotient: quotient.toString(),
      r: parity,
      d: switchBit,
      budgetRemaining: remaining,
    });
  }

  const collapseRule = refused
    ? 'PARITY_SHOT_PARTIAL_ON_BUDGET'
    : 'PARITY_SHOT_SETTLED';

  events.push({
    seq: events.length,
    op: 'Collapse',
    rule: collapseRule,
    rotePrefix: roteBits.join(''),
    sturmianPrefix: sturmianBits.join(''),
  });

  const canonicalLog = JSON.stringify(events);
  const receiptSha256 = createHash('sha256')
    .update(canonicalLog)
    .digest('hex');

  return Object.freeze({
    scale: Number(Q16_SCALE),
    slopeQ16: Number(slope),
    budget: maxSteps,
    rotePrefix: roteBits.join(''),
    sturmianPrefix: sturmianBits.join(''),
    refused,
    events: Object.freeze(events),
    receiptSha256,
  });
}
