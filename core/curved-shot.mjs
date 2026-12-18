import { createHash } from 'node:crypto';
import {
  DEFAULT_SQRT2_Q16,
  Q16_SCALE,
  saturateInt32,
} from './parity-shot.mjs';

export function runCurvedShot({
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
      mode: 'QUADRATIC_K2',
      tick: 0,
      slopeQ16: slope.toString(),
      budgetRemaining: maxSteps,
    },
  ];

  const roteBits = [0];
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

    const kBig = BigInt(k);
    const scaledProduct = kBig * kBig * slope;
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
    ? 'CURVED_SHOT_PARTIAL_ON_BUDGET'
    : 'CURVED_SHOT_SETTLED';

  events.push({
    seq: events.length,
    op: 'Collapse',
    rule: collapseRule,
    rotePrefix: roteBits.join(''),
    sturmianPrefix: sturmianBits.join(''),
  });

  const receiptSha256 = createHash('sha256')
    .update(JSON.stringify(events))
    .digest('hex');

  return Object.freeze({
    mode: 'QUADRATIC_K2',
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
