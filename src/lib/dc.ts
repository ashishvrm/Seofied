import type { CSSProperties } from 'react';

/**
 * Helpers used by the screen components that were converted from the Claude Design
 * prototype. They reproduce the prototype runtime's rendering rules so the converted
 * markup renders exactly as designed.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Vals = Record<string, any>;

/** Text interpolation: null/undefined/booleans render nothing, everything else as a string. */
export function $t(v: unknown): string | null {
  if (v === undefined || v === null || typeof v === 'boolean') return null;
  return String(v);
}

/** Attribute/style interpolation inside a larger string: missing values become "". */
export function $s(v: unknown): string {
  return v === undefined || v === null ? '' : String(v);
}

/** Controlled input value: undefined/null becomes "" so React keeps the input controlled. */
export function $val(v: unknown): string | number | readonly string[] {
  return v === undefined || v === null ? '' : (v as string | number | readonly string[]);
}

/** List rendering: anything that is not an array renders as an empty list. */
export function $arr<T = unknown>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

const kebabToCamel = (s: string) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** A whole-attribute style binding: accepts a CSS declaration string or a style object. */
export function $css(v: unknown): CSSProperties | undefined {
  if (v && typeof v === 'object') return v as CSSProperties;
  if (typeof v !== 'string') return undefined;
  const o: Record<string, string> = {};
  for (const decl of v.split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim();
    o[prop.startsWith('--') ? prop : kebabToCamel(prop)] = decl.slice(i + 1).trim();
  }
  return o as CSSProperties;
}
