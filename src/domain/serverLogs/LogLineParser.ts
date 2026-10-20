/** One request from a web server or CDN log. */
export type LogEntry = {
  ip: string;
  time: Date | null;
  method: string;
  /** The path without its query string (query strings can hold personal data and aren't kept). */
  path: string;
  hasQuery: boolean;
  status: number;
  userAgent: string;
};

export const LOG_FORMATS = ['combined', 'w3c', 'json'] as const;
export type LogFormat = (typeof LOG_FORMATS)[number];

export type ParsedLine = { entry: LogEntry; format: LogFormat };

const MAX_PATH_LENGTH = 300;
const MAX_USER_AGENT_LENGTH = 400;

/**
 * Apache/Nginx "combined" and "common" (optionally prefixed with a virtual host):
 * `1.2.3.4 - - [10/Oct/2026:13:55:36 +0000] "GET /a HTTP/1.1" 200 512 "ref" "agent"`.
 */
const COMBINED = /^(?:\S+ )?(\S+) \S+ \S+ \[([^\]]+)\] "([^"]*)" (\d{3}) \S+(?: "(?:[^"\\]|\\.)*" "((?:[^"\\]|\\.)*)")?/;
const CLF_DATE = /^(\d{2})\/(\w{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2}) ([+-])(\d{2})(\d{2})$/;
const MONTHS: Record<string, number> = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

/** Field names tried, in order, for JSON logs (Cloudflare, Google Cloud, Nginx/Caddy/Fastly JSON and the like). */
const JSON_FIELDS = {
  ip: ['ClientIP', 'remote_addr', 'client_ip', 'clientIp', 'remoteIp', 'ip', 'c-ip', 'request.remote_ip', 'httpRequest.remoteIp'],
  method: ['ClientRequestMethod', 'request_method', 'method', 'http_method', 'request.method', 'httpRequest.requestMethod'],
  uri: ['ClientRequestURI', 'request_uri', 'uri', 'path', 'url', 'request.uri', 'httpRequest.requestUrl', 'ClientRequestPath'],
  request: ['request'],
  status: ['EdgeResponseStatus', 'status', 'status_code', 'statusCode', 'response_status', 'httpRequest.status', 'OriginResponseStatus'],
  userAgent: ['ClientRequestUserAgent', 'http_user_agent', 'user_agent', 'userAgent', 'ua', 'request.headers.User-Agent', 'httpRequest.userAgent'],
  time: ['EdgeStartTimestamp', 'timestamp', '@timestamp', 'time', 'time_iso8601', 'time_local', 'datetime', 'ts'],
} as const;

/**
 * Reads log lines in the common formats: Apache/Nginx combined (or common), W3C extended (IIS,
 * CloudFront — the `#Fields:` header says which column is which) and JSON per line. It is stateful
 * only for W3C headers, so one parser reads one file.
 */
export class LogLineParser {
  private w3cFields: Map<string, number> | null = null;

  parse(rawLine: string): ParsedLine | null {
    const line = rawLine.trim();
    if (!line) return null;
    if (line.startsWith('#')) {
      this.readW3cDirective(line);
      return null;
    }
    if (line.startsWith('{')) return LogLineParser.parseJson(line);
    if (this.w3cFields) return this.parseW3c(line);
    return LogLineParser.parseCombined(line);
  }

  private readW3cDirective(line: string): void {
    const match = /^#Fields:\s*(.+)$/i.exec(line);
    if (match)
      this.w3cFields = new Map(
        match[1]
          .trim()
          .split(/\s+/)
          .map((field, index) => [field.toLowerCase(), index]),
      );
  }

  private static parseCombined(line: string): ParsedLine | null {
    const match = COMBINED.exec(line);
    if (!match) return null;
    const [, ip, date, request, status, userAgent = ''] = match;
    const [method = '', target = ''] = request.split(' ');
    const entry = LogLineParser.entry({ ip, time: parseClfDate(date), method, target, status: Number(status), userAgent: userAgent.replace(/\\"/g, '"') });
    return entry && { entry, format: 'combined' };
  }

  private parseW3c(line: string): ParsedLine | null {
    const fields = this.w3cFields;
    if (!fields) return null;
    const values = line.split(/\s+/);
    const value = (...names: string[]) => {
      for (const name of names) {
        const index = fields.get(name);
        if (index !== undefined && values[index] !== undefined && values[index] !== '-') return values[index];
      }
      return '';
    };
    const query = value('cs-uri-query');
    const date = value('date');
    const time = value('time');
    const entry = LogLineParser.entry({
      ip: value('c-ip'),
      time: date && time ? parseDate(`${date}T${time}Z`) : null,
      method: value('cs-method'),
      target: value('cs-uri-stem') + (query ? `?${query}` : ''),
      status: Number(value('sc-status')),
      // IIS writes spaces in the agent as "+"; CloudFront percent-encodes it.
      userAgent: safeDecode(value('cs(user-agent)').replace(/\+/g, ' ')),
    });
    return entry && { entry, format: 'w3c' };
  }

  private static parseJson(line: string): ParsedLine | null {
    let record: unknown;
    try {
      record = JSON.parse(line);
    } catch {
      return null;
    }
    if (!record || typeof record !== 'object') return null;
    const pick = (names: readonly string[]) => {
      for (const name of names) {
        const found = lookup(record, name);
        if (found !== undefined && found !== null && found !== '') return found;
      }
      return undefined;
    };
    const request = String(pick(JSON_FIELDS.request) ?? '').split(' ');
    const entry = LogLineParser.entry({
      ip: String(pick(JSON_FIELDS.ip) ?? ''),
      time: parseJsonTime(pick(JSON_FIELDS.time)),
      method: String(pick(JSON_FIELDS.method) ?? request[0] ?? ''),
      target: String(pick(JSON_FIELDS.uri) ?? request[1] ?? ''),
      status: Number(pick(JSON_FIELDS.status)),
      userAgent: String(pick(JSON_FIELDS.userAgent) ?? ''),
    });
    return entry && { entry, format: 'json' };
  }

  private static entry(fields: { ip: string; time: Date | null; method: string; target: string; status: number; userAgent: string }): LogEntry | null {
    if (!Number.isInteger(fields.status) || fields.status < 100 || fields.status > 599) return null;
    const target = splitTarget(fields.target);
    if (!target) return null;
    return {
      ip: fields.ip,
      time: fields.time,
      method: fields.method.toUpperCase().slice(0, 10),
      path: target.path,
      hasQuery: target.hasQuery,
      status: fields.status,
      userAgent: fields.userAgent.slice(0, MAX_USER_AGENT_LENGTH),
    };
  }
}

/** "/a?b=1" or "https://host/a?b=1" → { path: "/a", hasQuery: true }. */
function splitTarget(target: string): { path: string; hasQuery: boolean } | null {
  let pathAndQuery = target;
  if (/^https?:\/\//i.test(target)) {
    try {
      const url = new URL(target);
      pathAndQuery = url.pathname + url.search;
    } catch {
      return null;
    }
  }
  if (!pathAndQuery.startsWith('/')) return null;
  const queryAt = pathAndQuery.search(/[?#]/);
  const path = queryAt === -1 ? pathAndQuery : pathAndQuery.slice(0, queryAt);
  return { path: path.slice(0, MAX_PATH_LENGTH) || '/', hasQuery: queryAt !== -1 && pathAndQuery[queryAt] === '?' };
}

/** "10/Oct/2026:13:55:36 +0200" → the instant it names. */
export function parseClfDate(text: string): Date | null {
  const match = CLF_DATE.exec(text);
  if (!match) return null;
  const [, day, month, year, hours, minutes, seconds, sign, offsetHours, offsetMinutes] = match;
  const monthIndex = MONTHS[month];
  if (monthIndex === undefined) return null;
  const offset = (sign === '-' ? -1 : 1) * (Number(offsetHours) * 60 + Number(offsetMinutes));
  const utc = Date.UTC(Number(year), monthIndex, Number(day), Number(hours), Number(minutes), Number(seconds)) - offset * 60_000;
  return new Date(utc);
}

function parseDate(text: string): Date | null {
  const time = Date.parse(text);
  return Number.isNaN(time) ? null : new Date(time);
}

/** Epoch numbers in seconds, milliseconds, microseconds or nanoseconds (Cloudflare), or date text. */
function parseJsonTime(value: unknown): Date | null {
  if (typeof value === 'number' || (typeof value === 'string' && /^\d+(\.\d+)?$/.test(value))) {
    const number = Number(value);
    const ms = number > 1e17 ? number / 1e6 : number > 1e14 ? number / 1e3 : number > 1e11 ? number : number * 1000;
    return Number.isFinite(ms) ? new Date(ms) : null;
  }
  if (typeof value !== 'string') return null;
  return parseClfDate(value) ?? parseDate(value);
}

/** Reads "a.b.c" through nested objects, or a flat key containing dots. */
function lookup(record: object, name: string): unknown {
  const flat = (record as Record<string, unknown>)[name];
  if (flat !== undefined) return flat;
  let current: unknown = record;
  for (const part of name.split('.')) {
    if (!current || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

function safeDecode(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
