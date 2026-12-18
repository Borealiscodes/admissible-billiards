import { createHash } from 'node:crypto';
import { Q16_SCALE, saturateInt32 } from './parity-shot.mjs';

function toBigIntMatrix(matrix, name) {
  if (!Array.isArray(matrix) || matrix.length === 0) {
    throw new TypeError(`${name} must be a non-empty square matrix`);
  }
  const size = matrix.length;
  return matrix.map((row) => {
    if (!Array.isArray(row) || row.length !== size) {
      throw new TypeError(`${name} must be a ${size}x${size} square matrix`);
    }
    return row.map((entry) => saturateInt32(BigInt(entry)));
  });
}

function toBigIntVector(vector, size) {
  if (!Array.isArray(vector) || vector.length !== size) {
    throw new TypeError(`state vector must have length ${size}`);
  }
  return vector.map((entry) => saturateInt32(BigInt(entry)));
}

export function multiplyQ16Matrices(left, right) {
  const size = left.length;
  const product = Array.from({ length: size }, () => Array(size).fill(0n));

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      let sum = 0n;
      for (let k = 0; k < size; k += 1) {
        sum += (left[row][k] * right[k][col]) / Q16_SCALE;
      }
      product[row][col] = saturateInt32(sum);
    }
  }
  return product;
}

export function applyQ16Matrix(matrix, vector) {
  return matrix.map((row) => {
    let sum = 0n;
    for (let k = 0; k < vector.length; k += 1) {
      sum += (row[k] * vector[k]) / Q16_SCALE;
    }
    return saturateInt32(sum);
  });
}

export function subtractMatrices(left, right) {
  return left.map((row, r) =>
    row.map((val, c) => saturateInt32(val - right[r][c])),
  );
}

export function isZeroMatrix(matrix) {
  return matrix.every((row) => row.every((entry) => entry === 0n));
}

function serializeMatrix(matrix) {
  return matrix.map((row) => row.map((entry) => entry.toString()));
}

function serializeVector(vector) {
  return vector.map((entry) => entry.toString());
}

export function evaluateDualCue({
  cueA,
  cueB,
  stateVector,
  budget = 2,
} = {}) {
  const matA = toBigIntMatrix(cueA, 'cueA');
  const matB = toBigIntMatrix(cueB, 'cueB');
  if (matA.length !== matB.length) {
    throw new RangeError('cueA and cueB must have matching dimensions');
  }

  const state = toBigIntVector(stateVector, matA.length);
  const maxSteps = Number(budget);
  if (!Number.isInteger(maxSteps) || maxSteps < 0) {
    throw new RangeError('budget must be a non-negative integer');
  }

  const events = [
    {
      seq: 0,
      op: 'Bind',
      dimension: matA.length,
      cueA: serializeMatrix(matA),
      cueB: serializeMatrix(matB),
      state: serializeVector(state),
      budgetRemaining: maxSteps,
    },
  ];

  if (maxSteps < 2) {
    events.push({
      seq: events.length,
      op: 'Refuse',
      reason: 'BUDGET_EXCEEDED',
      requiredSteps: 2,
      budgetRemaining: maxSteps,
    });
    events.push({
      seq: events.length,
      op: 'Collapse',
      rule: 'DUAL_CUE_HALTED_ON_BUDGET',
      commutes: null,
    });

    const receiptSha256 = createHash('sha256')
      .update(JSON.stringify(events))
      .digest('hex');

    return Object.freeze({
      commutes: null,
      refused: true,
      commutator: null,
      abState: null,
      baState: null,
      events: Object.freeze(events),
      receiptSha256,
    });
  }

  const ab = multiplyQ16Matrices(matA, matB);
  const ba = multiplyQ16Matrices(matB, matA);
  const commutator = subtractMatrices(ab, ba);
  const commutes = isZeroMatrix(commutator);
  const abState = applyQ16Matrix(ab, state);
  const baState = applyQ16Matrix(ba, state);

  if (commutes) {
    events.push({
      seq: events.length,
      op: 'Pop',
      order: 'A_THEN_B_EQUIV_B_THEN_A',
      nextState: serializeVector(abState),
      budgetRemaining: maxSteps - 2,
    });
    events.push({
      seq: events.length,
      op: 'Collapse',
      rule: 'DUAL_CUE_COMMUTING_FUTURE',
      commutes: true,
    });
  } else {
    events.push({
      seq: events.length,
      op: 'Refuse',
      reason: 'NON_COMMUTING_ORDER_CONFLICT',
      commutator: serializeMatrix(commutator),
      branchAB: serializeVector(abState),
      branchBA: serializeVector(baState),
      budgetRemaining: maxSteps - 2,
    });
    events.push({
      seq: events.length,
      op: 'Collapse',
      rule: 'DUAL_CUE_SPLIT_FUTURES',
      commutes: false,
    });
  }

  const receiptSha256 = createHash('sha256')
    .update(JSON.stringify(events))
    .digest('hex');

  return Object.freeze({
    commutes,
    refused: !commutes,
    commutator: Object.freeze(serializeMatrix(commutator)),
    abState: Object.freeze(serializeVector(abState)),
    baState: Object.freeze(serializeVector(baState)),
    events: Object.freeze(events),
    receiptSha256,
  });
}
