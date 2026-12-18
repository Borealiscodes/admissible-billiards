import { createHash } from 'node:crypto';

const VALID_OPS = new Set(['Bind', 'Pop', 'Refuse', 'Collapse']);

export function computeReceiptSha256(events) {
  if (!Array.isArray(events)) {
    throw new TypeError('events must be an array');
  }
  return createHash('sha256')
    .update(JSON.stringify(events))
    .digest('hex');
}

export function verifyLedgerReceipt(ledgerResult) {
  const issues = [];

  if (!ledgerResult || typeof ledgerResult !== 'object') {
    return Object.freeze({
      valid: false,
      structureOk: false,
      digestMatches: false,
      expectedReceipt: null,
      actualReceipt: null,
      issues: Object.freeze(['LEDGER_RESULT_NOT_OBJECT']),
    });
  }

  const { events, receiptSha256 } = ledgerResult;
  if (!Array.isArray(events) || events.length < 2) {
    issues.push('EVENTS_MISSING_OR_TOO_SHORT');
  } else {
    if (events[0]?.op !== 'Bind') {
      issues.push('MISSING_INITIAL_BIND');
    }
    if (events.at(-1)?.op !== 'Collapse') {
      issues.push('MISSING_TERMINAL_COLLAPSE');
    }

    for (let i = 0; i < events.length; i += 1) {
      const event = events[i];
      if (!event || typeof event !== 'object') {
        issues.push(`EVENT_NOT_OBJECT_AT_${i}`);
        continue;
      }
      if (event.seq !== i) {
        issues.push(`NON_CONTIGUOUS_SEQ_AT_${i}`);
      }
      if (!VALID_OPS.has(event.op)) {
        issues.push(`INVALID_OP_AT_${i}`);
      }
      if (i > 0 && i < events.length - 1 && event.op === 'Collapse') {
        issues.push(`PREMATURE_COLLAPSE_AT_${i}`);
      }
    }
  }

  const structureOk = issues.length === 0;
  const actualReceipt = Array.isArray(events)
    ? computeReceiptSha256(events)
    : null;
  const expectedReceipt =
    typeof receiptSha256 === 'string' ? receiptSha256 : null;
  const digestMatches =
    expectedReceipt !== null &&
    actualReceipt !== null &&
    expectedReceipt === actualReceipt;

  if (!digestMatches) {
    issues.push('SHA256_RECEIPT_MISMATCH');
  }

  return Object.freeze({
    valid: structureOk && digestMatches,
    structureOk,
    digestMatches,
    expectedReceipt,
    actualReceipt,
    issues: Object.freeze(issues),
  });
}
