const REDACTED = '[REDACTED]';
const MAX_DEPTH = 6;
const MAX_STRING_LENGTH = 4000;
const SENSITIVE_KEY_PATTERN = /pass(word)?|secret|token|api[-_]?key|authorization|cookie|session|credential|private[-_]?key/i;

/**
 * Removes secrets from anything about to be logged, and keeps entries a sane size. Keys that look
 * sensitive are masked whatever their value; long strings are truncated.
 */
export class LogRedactor {
  static redact<T>(value: T): T {
    return LogRedactor.visit(value, 0, new WeakSet()) as T;
  }

  private static visit(value: unknown, depth: number, seen: WeakSet<object>): unknown {
    if (typeof value === 'string') return LogRedactor.truncate(value);
    if (value === null || typeof value !== 'object') return value;
    if (seen.has(value)) return '[Circular]';
    if (depth >= MAX_DEPTH) return '[MaxDepth]';
    seen.add(value);

    if (Array.isArray(value)) return value.map((item) => LogRedactor.visit(item, depth + 1, seen));

    const result: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value)) {
      result[key] = SENSITIVE_KEY_PATTERN.test(key) ? REDACTED : LogRedactor.visit(nested, depth + 1, seen);
    }
    return result;
  }

  private static truncate(text: string): string {
    return text.length > MAX_STRING_LENGTH ? text.slice(0, MAX_STRING_LENGTH) + '…[truncated]' : text;
  }
}
