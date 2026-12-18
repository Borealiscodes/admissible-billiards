export const SANDBOX_STATUS = 'NON_AUTHORITATIVE_UNSETTLED_SCOPE';

function duplicateInnerFirst(state, budget) {
  let remaining = budget;
  let innerCount = state.innerTokens;
  let boundaryOpen = state.boundaryOpen;
  const trace = [
    {
      step: 0,
      strategy: 'INNER_FIRST',
      innerTokens: innerCount,
      boundaryOpen,
      budgetRemaining: remaining,
    },
  ];

  // Unsettled duplication fires before outer boundary contraction.
  if (remaining === 0) {
    return {
      strategy: 'INNER_FIRST',
      halted: true,
      reason: 'BUDGET_EXCEEDED',
      innerTokens: innerCount,
      boundaryOpen,
      trace,
    };
  }
  innerCount *= 2;
  remaining -= 1;
  trace.push({
    step: 1,
    action: 'DUPLICATE_INNER',
    innerTokens: innerCount,
    boundaryOpen,
    budgetRemaining: remaining,
  });

  if (remaining === 0) {
    return {
      strategy: 'INNER_FIRST',
      halted: true,
      reason: 'BUDGET_EXCEEDED',
      innerTokens: innerCount,
      boundaryOpen,
      trace,
    };
  }
  boundaryOpen = false;
  remaining -= 1;
  trace.push({
    step: 2,
    action: 'CONTRACT_BOUNDARY',
    innerTokens: innerCount,
    boundaryOpen,
    budgetRemaining: remaining,
  });

  return {
    strategy: 'INNER_FIRST',
    halted: false,
    reason: null,
    innerTokens: innerCount,
    boundaryOpen,
    trace,
  };
}

function contractBoundaryFirst(state, budget) {
  let remaining = budget;
  let innerCount = state.innerTokens;
  let boundaryOpen = state.boundaryOpen;
  const trace = [
    {
      step: 0,
      strategy: 'BOUNDARY_FIRST',
      innerTokens: innerCount,
      boundaryOpen,
      budgetRemaining: remaining,
    },
  ];

  // Outer boundary closes before the inner duplicating rule can fire.
  if (remaining === 0) {
    return {
      strategy: 'BOUNDARY_FIRST',
      halted: true,
      reason: 'BUDGET_EXCEEDED',
      innerTokens: innerCount,
      boundaryOpen,
      trace,
    };
  }
  boundaryOpen = false;
  remaining -= 1;
  trace.push({
    step: 1,
    action: 'CONTRACT_BOUNDARY',
    innerTokens: innerCount,
    boundaryOpen,
    budgetRemaining: remaining,
  });

  return {
    strategy: 'BOUNDARY_FIRST',
    halted: false,
    reason: null,
    innerTokens: innerCount,
    boundaryOpen,
    trace,
  };
}

export function compareUnsettledSchedules({
  innerTokens = 1,
  budget = 2,
} = {}) {
  const initialTokens = Number(innerTokens);
  const maxSteps = Number(budget);

  if (!Number.isInteger(initialTokens) || initialTokens < 1) {
    throw new RangeError('innerTokens must be a positive integer');
  }
  if (!Number.isInteger(maxSteps) || maxSteps < 0) {
    throw new RangeError('budget must be a non-negative integer');
  }

  const start = { innerTokens: initialTokens, boundaryOpen: true };
  const innerFirst = duplicateInnerFirst(start, maxSteps);
  const boundaryFirst = contractBoundaryFirst(start, maxSteps);
  const confluent =
    !innerFirst.halted &&
    !boundaryFirst.halted &&
    innerFirst.innerTokens === boundaryFirst.innerTokens &&
    innerFirst.boundaryOpen === boundaryFirst.boundaryOpen;

  return Object.freeze({
    status: SANDBOX_STATUS,
    authoritativeLedger1: false,
    confluent,
    innerFirst: Object.freeze(innerFirst),
    boundaryFirst: Object.freeze(boundaryFirst),
  });
}
