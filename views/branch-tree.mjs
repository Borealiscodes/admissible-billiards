function describeEvent(event) {
  if (event.op === 'Bind') {
    const details = [];
    if (event.mode !== undefined) details.push(`mode=${event.mode}`);
    if (event.slopeQ16 !== undefined) details.push(`slopeQ16=${event.slopeQ16}`);
    if (event.dimension !== undefined) details.push(`dim=${event.dimension}`);
    if (event.edgeCount !== undefined) details.push(`edges=${event.edgeCount}`);
    if (event.budgetRemaining !== undefined) {
      details.push(`budget=${event.budgetRemaining}`);
    }
    return `Bind (${details.join(', ')})`;
  }

  if (event.op === 'Pop') {
    const details = [];
    if (event.tick !== undefined) details.push(`tick=${event.tick}`);
    if (event.r !== undefined) details.push(`r=${event.r}`);
    if (event.d !== undefined) details.push(`d=${event.d}`);
    if (event.order !== undefined) details.push(`order=${event.order}`);
    if (event.edgeId !== undefined) details.push(`edge=${event.edgeId}`);
    if (event.budgetRemaining !== undefined) {
      details.push(`budgetLeft=${event.budgetRemaining}`);
    }
    return `[+] Pop (${details.join(', ')})`;
  }

  if (event.op === 'Refuse') {
    const details = [`reason=${event.reason}`];
    if (event.tick !== undefined) details.push(`tick=${event.tick}`);
    if (event.edgeId !== undefined) details.push(`edge=${event.edgeId}`);
    if (event.budgetRemaining !== undefined) {
      details.push(`budgetLeft=${event.budgetRemaining}`);
    }
    return `[x] Refuse (${details.join(', ')})`;
  }

  if (event.op === 'Collapse') {
    const details = [`rule=${event.rule}`];
    if (event.rotePrefix !== undefined) {
      details.push(`rote=${event.rotePrefix}`);
    }
    if (event.sturmianPrefix !== undefined) {
      details.push(`sturmian=${event.sturmianPrefix}`);
    }
    if (event.commutes !== undefined) {
      details.push(`commutes=${event.commutes}`);
    }
    if (event.consistent !== undefined) {
      details.push(`consistent=${event.consistent}`);
    }
    return `[*] Collapse (${details.join(', ')})`;
  }

  return `[?] ${String(event.op)}`;
}

export function formatBranchTree(ledgerResult) {
  if (!ledgerResult || !Array.isArray(ledgerResult.events)) {
    throw new TypeError('ledgerResult must include an events array');
  }

  const lines = [];
  let popCount = 0;
  let refuseCount = 0;
  let depth = 0;

  for (let i = 0; i < ledgerResult.events.length; i += 1) {
    const event = ledgerResult.events[i];
    const label = describeEvent(event);

    if (event.op === 'Bind') {
      lines.push(label);
      depth = 1;
    } else if (event.op === 'Pop') {
      popCount += 1;
      const indent = '  '.repeat(depth - 1);
      lines.push(`${indent}|-- ${label}`);
      depth += 1;
    } else if (event.op === 'Refuse') {
      refuseCount += 1;
      const indent = '  '.repeat(Math.max(0, depth - 1));
      lines.push(`${indent}+-- ${label} (pruned)`);
    } else if (event.op === 'Collapse') {
      const indent = '  '.repeat(Math.max(0, depth - 1));
      lines.push(`${indent}\`-- ${label}`);
    } else {
      const indent = '  '.repeat(Math.max(0, depth - 1));
      lines.push(`${indent}|-- ${label}`);
    }
  }

  const receiptSha256 = ledgerResult.receiptSha256 ?? null;
  lines.push(`Receipt SHA-256 : ${receiptSha256}`);

  return Object.freeze({
    popCount,
    refuseCount,
    receiptSha256,
    text: lines.join('\n'),
  });
}
