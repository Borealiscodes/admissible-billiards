const ALL_TWO_BIT_BLOCKS = ['00', '01', '10', '11'];

export function collectDistinctFactors(bitstring, width = 2) {
  const n = Number(width);
  if (!Number.isInteger(n) || n < 1) {
    throw new RangeError('width must be a positive integer');
  }
  const seen = new Set();
  for (let i = 0; i + n <= bitstring.length; i += 1) {
    seen.add(bitstring.slice(i, i + n));
  }
  return Object.freeze([...seen].sort());
}

export function formatDualTape(shotResult) {
  const rotePrefix = String(shotResult.rotePrefix ?? '');
  const sturmianPrefix = String(shotResult.sturmianPrefix ?? '');
  const roteBlocks = collectDistinctFactors(rotePrefix, 2);
  const sturmianBlocks = collectDistinctFactors(sturmianPrefix, 2);
  const missingRoteBlocks = ALL_TWO_BIT_BLOCKS.filter(
    (block) => !roteBlocks.includes(block),
  );

  const alignedRote = rotePrefix.split('').join(' ');
  const alignedSturmian =
    sturmianPrefix.length > 0
      ? `- ${sturmianPrefix.split('').join(' ')}`
      : '-';

  const branchLines = shotResult.events
    .filter((event) => event.op === 'Pop' || event.op === 'Refuse')
    .map((event) => {
      if (event.op === 'Pop') {
        return `  [+] tick ${event.tick}: Pop (r=${event.r}, d=${event.d}, budgetLeft=${event.budgetRemaining})`;
      }
      return `  [x] tick ${event.tick}: Refuse (${event.reason}, budgetLeft=${event.budgetRemaining})`;
    });

  const text = [
    `Rote parity     : ${alignedRote}`,
    `Sturmian switch : ${alignedSturmian}`,
    `Rote 2-bit set  : ${roteBlocks.join(', ') || '(none)'} (${roteBlocks.length}/4 seen)`,
    `Sturmian 2-bits : ${sturmianBlocks.join(', ') || '(none)'} (${sturmianBlocks.length}/4 seen)`,
    'Branches:',
    ...branchLines,
    `Receipt SHA-256 : ${shotResult.receiptSha256}`,
  ].join('\n');

  return Object.freeze({
    rotePrefix,
    sturmianPrefix,
    roteBlocks,
    sturmianBlocks,
    missingRoteBlocks: Object.freeze(missingRoteBlocks),
    receiptSha256: shotResult.receiptSha256,
    text,
  });
}
