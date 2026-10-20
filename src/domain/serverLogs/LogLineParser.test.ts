import { describe, expect, it } from 'vitest';
import { LogLineParser, parseClfDate } from './LogLineParser';

const GOOGLEBOT =
  'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';

describe('LogLineParser', () => {
  it('reads Apache/Nginx combined lines', () => {
    const parsed = new LogLineParser().parse(`66.249.66.1 - - [10/Oct/2026:13:55:36 +0200] "GET /blog/post?utm=x HTTP/1.1" 200 5120 "-" "${GOOGLEBOT}"`);
    expect(parsed).toEqual({
      format: 'combined',
      entry: {
        ip: '66.249.66.1',
        time: new Date('2026-10-10T11:55:36Z'),
        method: 'GET',
        path: '/blog/post',
        hasQuery: true,
        status: 200,
        userAgent: GOOGLEBOT,
      },
    });
  });

  it('reads common-format lines without an agent, and lines with a virtual host first', () => {
    const parser = new LogLineParser();
    expect(parser.parse('1.2.3.4 - frank [10/Oct/2026:13:55:36 -0700] "GET /a.gif HTTP/1.0" 404 -')?.entry).toMatchObject({
      path: '/a.gif',
      status: 404,
      userAgent: '',
    });
    expect(parser.parse('example.com:443 1.2.3.4 - - [10/Oct/2026:13:55:36 +0000] "HEAD / HTTP/2" 301 0 "-" "curl/8.0"')?.entry).toMatchObject({
      ip: '1.2.3.4',
      method: 'HEAD',
      status: 301,
    });
  });

  it('keeps escaped quotes in agents and accepts absolute request targets', () => {
    const parsed = new LogLineParser().parse('1.2.3.4 - - [10/Oct/2026:13:55:36 +0000] "GET https://example.com/x?y HTTP/1.1" 200 1 "-" "Agent \\"quoted\\""');
    expect(parsed?.entry).toMatchObject({ path: '/x', hasQuery: true, userAgent: 'Agent "quoted"' });
  });

  it('reads W3C extended logs (IIS, CloudFront) using their #Fields header', () => {
    const parser = new LogLineParser();
    expect(parser.parse('#Software: Microsoft Internet Information Services 10.0')).toBeNull();
    expect(parser.parse('#Fields: date time s-ip cs-method cs-uri-stem cs-uri-query s-port cs-username c-ip cs(User-Agent) cs(Referer) sc-status')).toBeNull();
    expect(parser.parse('2026-10-10 08:00:01 10.0.0.1 GET /products/shoes id=4 443 - 157.55.39.1 Mozilla/5.0+(compatible;+bingbot/2.0) - 200')).toEqual({
      format: 'w3c',
      entry: {
        ip: '157.55.39.1',
        time: new Date('2026-10-10T08:00:01Z'),
        method: 'GET',
        path: '/products/shoes',
        hasQuery: true,
        status: 200,
        userAgent: 'Mozilla/5.0 (compatible; bingbot/2.0)',
      },
    });
  });

  it('reads Cloudflare JSON with nanosecond timestamps', () => {
    const line = JSON.stringify({
      ClientIP: '66.249.66.1',
      ClientRequestMethod: 'GET',
      ClientRequestURI: '/pricing',
      EdgeResponseStatus: 200,
      ClientRequestUserAgent: GOOGLEBOT,
      EdgeStartTimestamp: 1_791_460_800_000_000_000,
    });
    expect(new LogLineParser().parse(line)?.entry).toMatchObject({ ip: '66.249.66.1', path: '/pricing', status: 200, time: new Date(1_791_460_800_000) });
  });

  it('reads Google Cloud and generic JSON logs', () => {
    const parser = new LogLineParser();
    const cloud = JSON.stringify({
      timestamp: '2026-10-10T08:00:00Z',
      httpRequest: { remoteIp: '1.2.3.4', requestMethod: 'GET', requestUrl: 'https://example.com/a?b=1', status: 503, userAgent: 'GPTBot/1.2' },
    });
    expect(parser.parse(cloud)?.entry).toMatchObject({ ip: '1.2.3.4', path: '/a', hasQuery: true, status: 503, userAgent: 'GPTBot/1.2' });
    const nginx = JSON.stringify({
      remote_addr: '1.2.3.4',
      request: 'GET /b HTTP/1.1',
      status: '301',
      http_user_agent: 'x',
      time_local: '10/Oct/2026:13:55:36 +0000',
    });
    expect(parser.parse(nginx)?.entry).toMatchObject({ method: 'GET', path: '/b', status: 301, time: new Date('2026-10-10T13:55:36Z') });
  });

  it('skips blank, malformed and impossible lines', () => {
    const parser = new LogLineParser();
    for (const line of ['', '   ', 'not a log line', '{"broken json', '{"status": 999, "path": "/x"}', '1.2.3.4 - - [x] "GET nopath HTTP/1.1" 200 1']) {
      expect(parser.parse(line)).toBeNull();
    }
  });
});

describe('parseClfDate', () => {
  it('applies the offset and rejects unknown months', () => {
    expect(parseClfDate('01/Jan/2026:00:30:00 +0100')).toEqual(new Date('2025-12-31T23:30:00Z'));
    expect(parseClfDate('01/Foo/2026:00:30:00 +0100')).toBeNull();
  });
});
