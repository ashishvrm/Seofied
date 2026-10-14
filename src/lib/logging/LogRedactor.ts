const REDACTED = '[REDACTED]';
const MAX_DEPTH = 6;
const MAX_STRING_LENGTH = 4000;
const SENSITIVE_KEY_PATTERN = /pass(word)?|secret|token|api[-_]?key|authorization|cookie|session|credential|private[-_]?key/i;

/** Secrets that turn up inside text (error messages, URLs), whatever the key they sit under. */
const SECRET_TEXT_PATTERNS: readonly [RegExp, string][] = [
  [/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi, `$1 ${REDACTED}`],
  [/\b([a-z][a-z0-9+.-]*:\/\/)[^\s:/@]+:[^\s@/]+@/gi, `$1${REDACTED}@`],
  [/([?&#](?:access_token|refresh_token|id_token|token|key|api_key|apikey|secret|password|signature|sig|code)=)[^&#\s]+/gi, `$1${REDACTED}`],
  [/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g, REDACTED],
  [/\b(?:sk|pk|rk)-(?:ant-|proj-|live-|test-)?[A-Za-z0-9_-]{16,}/g, REDACTED],
  [/\bAIza[0-9A-Za-z_-]{30,}/g, REDACTED],
  [/\bya29\.[0-9A-Za-z_-]{20,}/g, REDACTED],
  [/\b1\/\/0[0-9A-Za-z_-]{20,}/g, REDACTED],
  [/\bsb_(?:secret|publishable)_[A-Za-z0-9_-]{16,}/g, REDACTED],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/g, REDACTED],
];

/**
 * Removes secrets from anything about to be logged, and keeps entries a sane size. Keys that look
 * sensitive are masked whatever their value; long strings are truncated.
 */
export class LogRedactor {
  static redact<T>(value: T): T {
    return LogRedactor.visit(value, 0, new WeakSet()) as T;
  }

  private static visit(value: unknown, depth: number, seen: WeakSet<object>): unknown {
    if (typeof value === 'string') return LogRedactor.truncate(LogRedactor.redactText(value));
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

  /** Masks secrets embedded in free text: bearer tokens, URL credentials and secret query parameters, and well-known key formats. */
  static redactText(text: string): string {
    return SECRET_TEXT_PATTERNS.reduce((result, [pattern, replacement]) => result.replace(pattern, replacement), text);
  }

  private static truncate(text: string): string {
    return text.length > MAX_STRING_LENGTH ? text.slice(0, MAX_STRING_LENGTH) + '…[truncated]' : text;
  }
}
