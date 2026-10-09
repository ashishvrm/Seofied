import 'server-only';
import { lookup as dnsLookup, type LookupAddress } from 'node:dns';
import http, { type IncomingHttpHeaders, type IncomingMessage } from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { performance } from 'node:perf_hooks';
import type { LookupFunction } from 'node:net';
import zlib from 'node:zlib';

const ALLOWED_PORTS = new Set(['', '80', '443', '8080', '8443']);
const DEFAULT_TIMEOUT_MS = 20_000;
const DEFAULT_MAX_BYTES = 5 * 1024 * 1024;

export type HttpResponse = {
  url: string;
  statusCode: number;
  headers: IncomingHttpHeaders;
  /** Time until the response headers arrived. */
  responseMs: number;
  /** Decoded body (only when asked for and textual), capped at maxBytes. */
  body: string | null;
  /** Bytes on the wire (compressed when the server compressed). */
  transferBytes: number;
  /** Size after decompression. */
  decodedBytes: number;
};

export type HttpRequestOptions = {
  method: 'GET' | 'HEAD';
  userAgent: string;
  readBody: boolean;
  timeoutMs?: number;
  maxBytes?: number;
};

/** Thrown for URLs the crawler refuses to visit (private networks, odd ports, other schemes). */
export class BlockedUrlError extends Error {}

/**
 * Fetches pages for the site audit without letting a client-supplied URL reach private networks:
 * only http(s) on standard ports, and every address DNS returns — checked at connect time, so a
 * rebinding answer can't slip through — must be public. Redirects are returned, never followed.
 */
export class SafeHttpClient {
  async request(rawUrl: string, options: HttpRequestOptions): Promise<HttpResponse> {
    const url = SafeHttpClient.assertFetchable(rawUrl);
    const transport = url.protocol === 'https:' ? https : http;
    const startedAt = performance.now();
    return new Promise<HttpResponse>((resolve, reject) => {
      const request = transport.request(
        url,
        {
          method: options.method,
          lookup: publicOnlyLookup,
          timeout: options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
          headers: {
            'user-agent': options.userAgent,
            accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'accept-encoding': 'gzip, deflate, br',
            'accept-language': 'en',
          },
        },
        (response) => {
          const responseMs = Math.round(performance.now() - startedAt);
          void this.readResponse(url.toString(), response, responseMs, options).then(resolve, reject);
        },
      );
      request.on('timeout', () => request.destroy(new Error('The server took too long to respond.')));
      request.on('error', reject);
      request.end();
    });
  }

  /** Throws unless the URL is http(s) on an allowed port with a hostname that isn't an IP in a private range. */
  static assertFetchable(rawUrl: string): URL {
    let url: URL;
    try {
      url = new URL(rawUrl);
    } catch {
      throw new BlockedUrlError('Not a valid URL.');
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new BlockedUrlError('Only http and https addresses can be crawled.');
    if (!ALLOWED_PORTS.has(url.port)) throw new BlockedUrlError('Only standard web ports can be crawled.');
    if (url.username || url.password) throw new BlockedUrlError('Addresses with credentials can’t be crawled.');
    const host = url.hostname.replace(/^\[|\]$/g, '');
    if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.internal') || host.endsWith('.local')) {
      throw new BlockedUrlError('Private addresses can’t be crawled.');
    }
    if (net.isIP(host) && isPrivateAddress(host)) throw new BlockedUrlError('Private addresses can’t be crawled.');
    return url;
  }

  private async readResponse(url: string, response: IncomingMessage, responseMs: number, options: HttpRequestOptions): Promise<HttpResponse> {
    const base = { url, statusCode: response.statusCode ?? 0, headers: response.headers, responseMs };
    const contentType = String(response.headers['content-type'] ?? '');
    const isTextual = /text\/|xml|json|javascript/i.test(contentType);
    if (!options.readBody || !isTextual || options.method === 'HEAD') {
      response.resume();
      const transferBytes = Number(response.headers['content-length'] ?? 0);
      return { ...base, body: null, transferBytes, decodedBytes: transferBytes };
    }
    const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
    const decoder = decoderFor(String(response.headers['content-encoding'] ?? ''));
    let compressedBytes = 0;
    if (decoder) {
      // The pipe already reads the response; this listener only counts what came over the wire.
      response.on('data', (chunk: Buffer) => {
        compressedBytes += chunk.length;
      });
    }
    const chunks: Buffer[] = [];
    let decodedBytes = 0;
    for await (const chunk of (decoder ? response.pipe(decoder) : response) as AsyncIterable<Buffer>) {
      decodedBytes += chunk.length;
      if (decodedBytes > maxBytes) break; // Leaving the loop destroys the stream; the page is flagged as oversized.
      chunks.push(chunk);
    }
    return { ...base, body: Buffer.concat(chunks).toString('utf8'), transferBytes: decoder ? compressedBytes : decodedBytes, decodedBytes };
  }
}

function decoderFor(encoding: string): zlib.Gunzip | zlib.BrotliDecompress | zlib.Inflate | null {
  if (/\bbr\b/i.test(encoding)) return zlib.createBrotliDecompress();
  if (/gzip/i.test(encoding)) return zlib.createGunzip();
  if (/deflate/i.test(encoding)) return zlib.createInflate();
  return null;
}

/** A DNS lookup that refuses to hand back any private, loopback, link-local or reserved address. */
const publicOnlyLookup: LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { ...options, all: true }, (error, addresses: LookupAddress[]) => {
    if (error) return callback(error, '', 0);
    const blocked = addresses.find((entry) => isPrivateAddress(entry.address));
    if (blocked || !addresses.length) return callback(new BlockedUrlError('That site resolves to a private address.'), '', 0);
    if (options.all) return (callback as unknown as (error: null, addresses: LookupAddress[]) => void)(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

const PRIVATE_IPV4_RANGES: readonly [string, number][] = [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4],
];

function ipv4ToNumber(address: string): number {
  return address.split('.').reduce((total, part) => total * 256 + Number(part), 0);
}

export function isPrivateAddress(address: string): boolean {
  if (net.isIPv4(address)) {
    const value = ipv4ToNumber(address);
    return PRIVATE_IPV4_RANGES.some(([base, bits]) => {
      const size = 2 ** (32 - bits);
      const start = ipv4ToNumber(base);
      return value >= start && value < start + size;
    });
  }
  const lower = address.toLowerCase();
  const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isPrivateAddress(mapped[1]);
  return lower === '::' || lower === '::1' || /^f[cd]/.test(lower) || /^fe[89ab]/.test(lower) || lower.startsWith('ff') || lower.startsWith('2001:db8');
}
