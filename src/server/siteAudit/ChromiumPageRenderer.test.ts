import { afterAll, describe, expect, it, vi } from 'vitest';
import type { Logger } from '@/server/logging';
import { ChromiumPageRenderer } from './ChromiumPageRenderer';
import { BlockedUrlError, SafeHttpClient, type HttpResponse } from './SafeHttpClient';

const log = { warn: vi.fn(), info: vi.fn() } as unknown as Logger;
const SCRIPT_URL = 'https://cdn.example.test/app.js';
const requested: string[] = [];

/** Serves one public script; everything else is refused the way SafeHttpClient refuses it. */
const http = {
  async request(url: string): Promise<HttpResponse> {
    requested.push(url);
    SafeHttpClient.assertFetchable(url);
    if (url === SCRIPT_URL) {
      return {
        url,
        statusCode: 200,
        headers: { 'content-type': 'application/javascript' },
        responseMs: 5,
        body: "document.getElementById('app').innerHTML = '<h2>Rendered by JavaScript</h2>' + '<p>word </p>'.repeat(50);",
        transferBytes: 100,
        decodedBytes: 100,
      };
    }
    throw new BlockedUrlError('not served in this test');
  },
} as unknown as SafeHttpClient;

const renderer = new ChromiumPageRenderer(http, log);

function isServable(url: string): boolean {
  try {
    SafeHttpClient.assertFetchable(url);
    return true;
  } catch {
    return false;
  }
}
afterAll(() => renderer.close());

const PAGE = `<!doctype html><html><head><title>SPA</title></head><body>
<div id="app">Loading…</div>
<img src="https://cdn.example.test/hero.jpg">
<script src="${SCRIPT_URL}"></script>
<script>
  fetch('http://169.254.169.254/latest/meta-data/').catch(() => console.error('metadata blocked'));
  fetch('http://localhost:5432/').catch(() => {});
  try { new WebSocket('ws://127.0.0.1:6379'); } catch (error) {}
</script>
</body></html>`;

describe('ChromiumPageRenderer', () => {
  it('runs the page’s JavaScript with scripts fetched through the safe client', async () => {
    const result = await renderer.render({ url: 'https://site.example.test/', html: PAGE, contentType: 'text/html', userAgent: 'SeofiedBot', isMobile: true });
    expect(result.html).toContain('Rendered by JavaScript');
    expect(result.html).not.toContain('Loading…');
    expect(result.renderMs).toBeGreaterThan(0);
    // The skipped image isn't reported as a script error.
    expect(result.consoleErrors.filter((message) => /Failed to load resource/.test(message))).toEqual([]);
  }, 30_000);

  it('never lets the browser reach private addresses or load images', async () => {
    requested.length = 0;
    const result = await renderer.render({ url: 'https://site.example.test/', html: PAGE, contentType: 'text/html', userAgent: 'SeofiedBot', isMobile: false });
    // Images are skipped before any fetch. Private addresses never get out: Chromium's own private-network
    // rules or the safe client refuse them, and anything else would hit the unreachable proxy.
    expect(requested).not.toContain('https://cdn.example.test/hero.jpg');
    for (const url of requested) expect(url === SCRIPT_URL || !isServable(url)).toBe(true);
    expect(result.failedRequests).toBeGreaterThanOrEqual(1);
    expect(result.consoleErrors.join(' ')).toContain('metadata blocked');
    expect(result.html).toContain('Rendered by JavaScript');
  }, 30_000);
});
