/** Helpers that turn the prototype's display strings back into raw values. */

/** "12.1K" → 12100, "74K" → 74000, "1.18M" → 1180000, "3,820" → 3820. */
export function parseCompactNumber(label: string): number {
  const match = /^\$?([\d.,]+)\s*([KM])?/i.exec(label.trim());
  if (!match) throw new Error(`parseCompactNumber: unrecognised "${label}"`);
  const value = Number(match[1].replace(/,/g, ''));
  const multiplier = match[2]?.toUpperCase() === 'M' ? 1_000_000 : match[2]?.toUpperCase() === 'K' ? 1000 : 1;
  return Math.round(value * multiplier);
}

/** "$412" → 41200 (cents). Anything without a number ("—", "Included") → 0. */
export function parseDollarsToCents(label: string): number {
  const match = /\$([\d,.]+)/.exec(label);
  return match ? Math.round(Number(match[1].replace(/,/g, '')) * 100) : 0;
}

/** "Mental health" → "mental_health". */
export function toSnakeCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

/** "Maya Reyes" → "MR". */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
