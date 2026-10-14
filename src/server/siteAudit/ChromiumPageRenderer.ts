import 'server-only';
import type { Route } from 'playwright-core';
import { HeadlessBrowser } from '@/server/browser/HeadlessBrowser';
import type { Logger } from '@/server/logging';
import { BlockedUrlError, type SafeHttpClient } from './SafeHttpClient';

/** What a browser made of a page after running its JavaScript. */
export type RenderedPage = {
  html: string;
  consoleErrors: string[];
  /** Scripts, styles and data requests that couldn't be loaded (or weren't allowed). */
  failedRequests: number;
  renderMs: number;
};

export type PageToRender = { url: string; html: string; contentType: string; userAgent: string; isMobile: boolean };

/** Renders a fetched page in a browser, the way Google's renderer does. */
export interface PageRenderer {
  render(page: PageToRender): Promise<RenderedPage>;
  close(): Promise<void>;
}

const RENDER_TIMEOUT_MS = 20_000;
const SETTLE_TIMEOUT_MS = 5_000;
const MAX_SUBREQUESTS = 150;
const MAX_CONSOLE_ERRORS = 20;
/** Not needed to see the content Google indexes, and the bulk of the bytes. */
const SKIPPED_RESOURCES = new Set(['image', 'media', 'font']);
/**
 * Chromium logs every resource that didn't load — including the images and fonts skipped here on
 * purpose. Those aren't the site's JavaScript errors (broken resources have their own checks).
 */
const RESOURCE_LOAD_MESSAGE = /^Failed to load resource/i;
/** Every request is either answered by the interceptor or fails here: nothing reaches the network directly. */
const UNREACHABLE_PROXY = 'http://127.0.0.1:9';

/**
 * Renders client pages in headless Chromium for JavaScript-dependent sites, without letting the
 * browser reach the network itself: the page's own HTML is served from what the crawler already
 * fetched, and every script, stylesheet or data request is fetched through SafeHttpClient (public
 * addresses only, pinned DNS, GET only). The browser runs behind an unreachable proxy, so anything
 * the interceptor doesn't answer — WebSockets, prefetches — simply fails. Images, media and fonts
 * are skipped. A few pages render at once.
 */
export class ChromiumPageRenderer implements PageRenderer {
  private readonly browser: HeadlessBrowser;
  private active = 0;
  private readonly waiting: (() => void)[] = [];

  constructor(
    private readonly http: SafeHttpClient,
    log: Logger,
    private readonly maxConcurrent = 2,
  ) {
    this.browser = new HeadlessBrowser(log, { proxy: { server: UNREACHABLE_PROXY } });
  }

  async render(target: PageToRender): Promise<RenderedPage> {
    await this.acquire();
    try {
      return await this.renderNow(target);
    } finally {
      this.release();
    }
  }

  private async renderNow(target: PageToRender): Promise<RenderedPage> {
    const startedAt = Date.now();
    const browser = await this.browser.get();
    const context = await browser.newContext({
      userAgent: target.userAgent,
      isMobile: target.isMobile,
      viewport: target.isMobile ? { width: 390, height: 844 } : { width: 1366, height: 900 },
      serviceWorkers: 'block',
      acceptDownloads: false,
    });
    const consoleErrors: string[] = [];
    let failedRequests = 0;
    let subrequests = 0;
    let servedDocument = false;
    try {
      await context.route('**/*', async (route: Route) => {
        const request = route.request();
        if (!servedDocument && request.isNavigationRequest() && request.url() === target.url) {
          servedDocument = true;
          return route.fulfill({ status: 200, contentType: target.contentType || 'text/html', body: target.html });
        }
        if (SKIPPED_RESOURCES.has(request.resourceType())) return route.abort('blockedbyclient');
        if (request.isNavigationRequest() || request.method() !== 'GET' || subrequests >= MAX_SUBREQUESTS) {
          failedRequests += 1;
          return route.abort('blockedbyclient');
        }
        subrequests += 1;
        try {
          const response = await this.http.request(request.url(), { method: 'GET', userAgent: target.userAgent, readBody: true, timeoutMs: 10_000 });
          if (response.body === null) {
            failedRequests += 1;
            return route.abort('blockedbyclient');
          }
          return route.fulfill({ status: response.statusCode, contentType: String(response.headers['content-type'] ?? ''), body: response.body });
        } catch (error) {
          failedRequests += 1;
          return route.abort(error instanceof BlockedUrlError ? 'blockedbyclient' : 'failed');
        }
      });
      const page = await context.newPage();
      page.on('console', (message) => {
        if (message.type() === 'error' && !RESOURCE_LOAD_MESSAGE.test(message.text()) && consoleErrors.length < MAX_CONSOLE_ERRORS)
          consoleErrors.push(message.text().slice(0, 300));
      });
      page.on('pageerror', (error) => {
        if (consoleErrors.length < MAX_CONSOLE_ERRORS) consoleErrors.push(error.message.slice(0, 300));
      });
      await page.goto(target.url, { waitUntil: 'load', timeout: RENDER_TIMEOUT_MS });
      await page.waitForLoadState('networkidle', { timeout: SETTLE_TIMEOUT_MS }).catch(() => undefined);
      return { html: await page.content(), consoleErrors, failedRequests, renderMs: Date.now() - startedAt };
    } finally {
      await context.close().catch(() => undefined);
    }
  }

  close(): Promise<void> {
    return this.browser.close();
  }

  private acquire(): Promise<void> {
    if (this.active < this.maxConcurrent) {
      this.active += 1;
      return Promise.resolve();
    }
    return new Promise((resolve) => this.waiting.push(resolve));
  }

  private release(): void {
    const next = this.waiting.shift();
    if (next) next();
    else this.active -= 1;
  }
}
