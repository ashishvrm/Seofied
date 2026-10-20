import { gzipSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import { findCrawler } from '@/domain/serverLogs/crawlers';
import { BotVerifier, type DnsResolver } from './BotVerifier';
import { LogFileError, LogFileReader } from './LogFileReader';

const googlebot = findCrawler('googlebot')!;
const gptbot = findCrawler('gptbot')!;

const errno = (code: string) => Object.assign(new Error(code), { code });

function resolver(reverse: Record<string, string[] | Error>, forward: Record<string, string[]>): DnsResolver & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    reverse: vi.fn(async (ip: string) => {
      calls.push(ip);
      const answer = reverse[ip];
      if (answer instanceof Error) throw answer;
      return answer ?? [];
    }),
    addresses: vi.fn(async (host: string) => forward[host] ?? []),
  };
}

describe('BotVerifier', () => {
  it('verifies a real Googlebot by reverse and forward DNS', async () => {
    const dns = resolver({ '66.249.66.1': ['crawl-66-249-66-1.googlebot.com'] }, { 'crawl-66-249-66-1.googlebot.com': ['66.249.66.1'] });
    expect(await new BotVerifier(dns).verify(googlebot, '66.249.66.1')).toBe('verified');
  });

  it('calls out impostors: wrong domain, no name, or a name that resolves elsewhere', async () => {
    const dns = resolver(
      { '1.2.3.4': ['host.evil.example'], '5.6.7.8': errno('ENOTFOUND'), '9.9.9.9': ['googlebot.com.evil.example', 'crawl.googlebot.com'] },
      { 'crawl.googlebot.com': ['66.249.66.1'] },
    );
    const verifier = new BotVerifier(dns);
    expect(await verifier.verify(googlebot, '1.2.3.4')).toBe('fake');
    expect(await verifier.verify(googlebot, '5.6.7.8')).toBe('fake');
    expect(await verifier.verify(googlebot, '9.9.9.9')).toBe('fake');
  });

  it('leaves addresses unchecked when DNS fails, the address is private, or the crawler has no DNS proof', async () => {
    const dns = resolver({ '8.8.4.4': errno('ESERVFAIL') }, {});
    const verifier = new BotVerifier(dns);
    expect(await verifier.verify(googlebot, '8.8.4.4')).toBe('unchecked');
    expect(await verifier.verify(googlebot, '10.0.0.1')).toBe('unchecked');
    expect(await verifier.verify(googlebot, 'not-an-ip')).toBe('unchecked');
    expect(await verifier.verify(gptbot, '20.15.240.1')).toBe('unchecked');
    expect(dns.calls).toEqual(['8.8.4.4']);
  });

  it('asks once per address and stops after its lookup budget', async () => {
    const dns = resolver({}, {});
    const verifier = new BotVerifier(dns, { maxLookups: 2, timeoutMs: 1_000, totalBudgetMs: 60_000 });
    await verifier.verify(googlebot, '1.1.1.1');
    await verifier.verify(googlebot, '1.1.1.1');
    await verifier.verify(googlebot, '1.1.1.2');
    expect(await verifier.verify(googlebot, '1.1.1.3')).toBe('unchecked');
    expect(dns.calls).toEqual(['1.1.1.1', '1.1.1.2']);
  });

  it('gives up on slow answers', async () => {
    const slow: DnsResolver = { reverse: () => new Promise(() => undefined), addresses: async () => [] };
    expect(await new BotVerifier(slow, { maxLookups: 10, timeoutMs: 10, totalBudgetMs: 60_000 }).verify(googlebot, '1.1.1.1')).toBe('unchecked');
  });
});

describe('LogFileReader', () => {
  const ORIGIN = 'https://project.supabase.co';
  const LINK = `${ORIGIN}/storage/v1/object/sign/server-logs/client/id/access.log?token=t`;
  const reader = (body: BodyInit | null, status = 200) => {
    const fetcher = vi.fn(async () => new Response(body, { status }));
    return { reader: new LogFileReader(ORIGIN, fetcher), fetcher };
  };
  const collect = async (lines: AsyncIterable<string>) => {
    const all: string[] = [];
    for await (const line of lines) all.push(line);
    return all;
  };

  it('reads plain and gzipped files line by line', async () => {
    const text = 'one\r\ntwo\nthree';
    expect(await collect(reader(text).reader.lines(LINK, new AbortController().signal))).toEqual(['one', 'two', 'three']);
    expect(await collect(reader(gzipSync(text)).reader.lines(LINK, new AbortController().signal))).toEqual(['one', 'two', 'three']);
  });

  it('reads multi-byte characters split across chunks', async () => {
    const bytes = Buffer.from('/café\n/naïve\n');
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const byte of bytes) controller.enqueue(new Uint8Array([byte]));
        controller.close();
      },
    });
    expect(await collect(reader(stream).reader.lines(LINK, new AbortController().signal))).toEqual(['/café', '/naïve']);
  });

  it('skips lines too long to be a log line', async () => {
    const text = `ok\n${'x'.repeat(70 * 1024)}\nnext\n`;
    expect(await collect(reader(text).reader.lines(LINK, new AbortController().signal))).toEqual(['ok', 'next']);
  });

  it('only follows signed links to our own log storage, without redirects', async () => {
    const { reader: own, fetcher } = reader('x');
    for (const link of [
      'https://evil.example/storage/v1/object/sign/server-logs/a',
      `${ORIGIN}/storage/v1/object/public/server-logs/a`,
      `${ORIGIN}/storage/v1/object/sign/other-bucket/a`,
      'not a url',
    ]) {
      await expect(collect(own.lines(link, new AbortController().signal))).rejects.toBeInstanceOf(LogFileError);
    }
    expect(fetcher).not.toHaveBeenCalled();
    await collect(own.lines(LINK, new AbortController().signal));
    expect(fetcher).toHaveBeenCalledWith(LINK, expect.objectContaining({ redirect: 'error' }));
  });

  it('explains expired links and damaged gzip files', async () => {
    await expect(collect(reader('{}', 400).reader.lines(LINK, new AbortController().signal))).rejects.toThrow(/no longer available/);
    const damaged = Buffer.concat([gzipSync('hello world, this is a log'), Buffer.alloc(0)]).subarray(0, 12);
    damaged[10] = 0xff;
    await expect(collect(reader(damaged).reader.lines(LINK, new AbortController().signal))).rejects.toBeInstanceOf(LogFileError);
  });

  it('reads an empty file as no lines', async () => {
    expect(await collect(reader('').reader.lines(LINK, new AbortController().signal))).toEqual([]);
  });
});
