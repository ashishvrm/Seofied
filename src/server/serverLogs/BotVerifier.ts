import 'server-only';
import dns from 'node:dns/promises';
import net from 'node:net';
import { hostBelongsTo, type Crawler } from '@/domain/serverLogs/crawlers';
import type { Verification } from '@/domain/serverLogs/LogSummaryBuilder';
import { isPrivateAddress } from '@/server/siteAudit/SafeHttpClient';

/** The two DNS questions a crawler check asks. */
export interface DnsResolver {
  reverse(ip: string): Promise<string[]>;
  addresses(host: string): Promise<string[]>;
}

const nodeResolver: DnsResolver = {
  reverse: (ip) => dns.reverse(ip),
  addresses: async (host) => (await dns.lookup(host, { all: true, verbatim: true })).map((entry) => entry.address),
};

/** The answer that proves a name doesn't exist (as opposed to a resolver that didn't answer). */
const NO_SUCH_NAME = new Set(['ENOTFOUND', 'ENODATA', 'NXDOMAIN']);

type Limits = { maxLookups: number; timeoutMs: number; totalBudgetMs: number };
const DEFAULT_LIMITS: Limits = { maxLookups: 2_000, timeoutMs: 3_000, totalBudgetMs: 3 * 60_000 };

/**
 * Checks that a request claiming to be a search crawler came from it, the way Google and Bing
 * document: the address's reverse-DNS name must be in the operator's domain, and that name must
 * resolve back to the same address. Answers are cached per address; after a set number of distinct
 * addresses, or once the time budget is spent, the rest are left "unchecked" (never called fake).
 */
export class BotVerifier {
  private readonly cache = new Map<string, Promise<Verification>>();
  private spentMs = 0;

  constructor(
    private readonly resolver: DnsResolver = nodeResolver,
    private readonly limits: Limits = DEFAULT_LIMITS,
  ) {}

  verify(crawler: Crawler, ip: string): Promise<Verification> {
    if (crawler.verifiedBy.length === 0 || !net.isIP(ip) || isPrivateAddress(ip)) return Promise.resolve('unchecked');
    const key = `${crawler.key}|${ip.toLowerCase()}`;
    const cached = this.cache.get(key);
    if (cached) return cached;
    if (this.cache.size >= this.limits.maxLookups || this.spentMs >= this.limits.totalBudgetMs) return Promise.resolve('unchecked');
    const result = this.check(crawler, ip);
    this.cache.set(key, result);
    return result;
  }

  /** How many distinct addresses were looked up. */
  get lookups(): number {
    return this.cache.size;
  }

  private async check(crawler: Crawler, ip: string): Promise<Verification> {
    const startedAt = Date.now();
    try {
      const names = await this.withTimeout(this.resolver.reverse(ip));
      const candidates = names.filter((name) => hostBelongsTo(crawler, name));
      if (candidates.length === 0) return 'fake';
      for (const name of candidates) {
        const addresses = await this.withTimeout(this.resolver.addresses(name.replace(/\.$/, '')));
        if (addresses.some((address) => sameAddress(address, ip))) return 'verified';
      }
      return 'fake';
    } catch (error) {
      return NO_SUCH_NAME.has((error as NodeJS.ErrnoException)?.code ?? '') ? 'fake' : 'unchecked';
    } finally {
      this.spentMs += Date.now() - startedAt;
    }
  }

  private withTimeout<T>(promise: Promise<T>): Promise<T> {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(Object.assign(new Error('DNS lookup timed out'), { code: 'ETIMEOUT' })), this.limits.timeoutMs);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
  }
}

function sameAddress(a: string, b: string): boolean {
  const strip = (address: string) => address.toLowerCase().replace(/^::ffff:/, '');
  return strip(a) === strip(b);
}
