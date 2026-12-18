import { createHash } from 'node:crypto';
import { Q16_SCALE, saturateInt32 } from './parity-shot.mjs';

function scaleQ16(factor, value) {
  return saturateInt32((factor * value) / Q16_SCALE);
}

export function evaluateSheafLoop({
  edges,
  stalkValues,
  budget,
} = {}) {
  if (!Array.isArray(edges) || edges.length === 0) {
    throw new TypeError('edges must be a non-empty array of directed pocket links');
  }
  if (!stalkValues || typeof stalkValues !== 'object') {
    throw new TypeError('stalkValues must be an object mapping room IDs to Q16.16 integers');
  }

  const normalizedEdges = edges.map((edge, index) => {
    if (!edge || typeof edge.from !== 'string' || typeof edge.to !== 'string') {
      throw new TypeError(`edge[${index}] must define string from and to room IDs`);
    }
    const restrictFrom = saturateInt32(BigInt(edge.restrictFrom ?? Q16_SCALE));
    const restrictTo = saturateInt32(BigInt(edge.restrictTo ?? Q16_SCALE));
    return {
      id: typeof edge.id === 'string' ? edge.id : `e${index}`,
      from: edge.from,
      to: edge.to,
      restrictFrom,
      restrictTo,
    };
  });

  const maxSteps = budget === undefined ? normalizedEdges.length : Number(budget);
  if (!Number.isInteger(maxSteps) || maxSteps < 0) {
    throw new RangeError('budget must be a non-negative integer');
  }

  const serializedStalks = {};
  for (const key of Object.keys(stalkValues).sort()) {
    serializedStalks[key] = saturateInt32(BigInt(stalkValues[key])).toString();
  }

  const isClosed =
    normalizedEdges[0].from === normalizedEdges[normalizedEdges.length - 1].to;

  const events = [
    {
      seq: 0,
      op: 'Bind',
      edgeCount: normalizedEdges.length,
      closedLoop: isClosed,
      stalkValues: serializedStalks,
      budgetRemaining: maxSteps,
    },
  ];

  const edgeResiduals = [];
  let remaining = maxSteps;
  let refused = false;
  let refuseReason = null;

  for (let i = 0; i < normalizedEdges.length; i += 1) {
    const edge = normalizedEdges[i];
    if (remaining === 0) {
      events.push({
        seq: events.length,
        op: 'Refuse',
        edgeId: edge.id,
        reason: 'BUDGET_EXCEEDED',
        budgetRemaining: 0,
      });
      refused = true;
      refuseReason = 'BUDGET_EXCEEDED';
      break;
    }

    if (
      !Object.hasOwn(stalkValues, edge.from) ||
      !Object.hasOwn(stalkValues, edge.to)
    ) {
      events.push({
        seq: events.length,
        op: 'Refuse',
        edgeId: edge.id,
        reason: 'MISSING_ROOM_STALK',
        budgetRemaining: remaining,
      });
      refused = true;
      refuseReason = 'MISSING_ROOM_STALK';
      break;
    }

    const xFrom = saturateInt32(BigInt(stalkValues[edge.from]));
    const xTo = saturateInt32(BigInt(stalkValues[edge.to]));
    const coboundary = saturateInt32(
      scaleQ16(edge.restrictTo, xTo) - scaleQ16(edge.restrictFrom, xFrom),
    );
    remaining -= 1;

    edgeResiduals.push(
      Object.freeze({
        edgeId: edge.id,
        from: edge.from,
        to: edge.to,
        coboundary: coboundary.toString(),
      }),
    );

    if (coboundary !== 0n) {
      events.push({
        seq: events.length,
        op: 'Refuse',
        edgeId: edge.id,
        from: edge.from,
        to: edge.to,
        coboundary: coboundary.toString(),
        reason: 'SHEAF_COBOUNDARY_MISMATCH',
        budgetRemaining: remaining,
      });
      refused = true;
      refuseReason = 'SHEAF_COBOUNDARY_MISMATCH';
      break;
    }

    events.push({
      seq: events.length,
      op: 'Pop',
      edgeId: edge.id,
      from: edge.from,
      to: edge.to,
      coboundary: '0',
      budgetRemaining: remaining,
    });
  }

  const consistent = !refused && isClosed;
  let collapseRule = 'SHEAF_LOOP_CONSISTENT';
  if (refuseReason === 'BUDGET_EXCEEDED') {
    collapseRule = 'SHEAF_LOOP_HALTED_ON_BUDGET';
  } else if (refuseReason === 'SHEAF_COBOUNDARY_MISMATCH') {
    collapseRule = 'SHEAF_LOOP_FRICTION_REFUSED';
  } else if (refuseReason === 'MISSING_ROOM_STALK') {
    collapseRule = 'SHEAF_LOOP_MISSING_STALK';
  } else if (!isClosed) {
    collapseRule = 'SHEAF_PATH_OPEN';
  }

  events.push({
    seq: events.length,
    op: 'Collapse',
    rule: collapseRule,
    consistent,
  });

  const receiptSha256 = createHash('sha256')
    .update(JSON.stringify(events))
    .digest('hex');

  return Object.freeze({
    closedLoop: isClosed,
    consistent,
    refused,
    edgeResiduals: Object.freeze(edgeResiduals),
    events: Object.freeze(events),
    receiptSha256,
  });
}
