import 'server-only';
import { escapeHtml } from '@/lib/html/escapeHtml';
import { HeadlessBrowser } from '@/server/browser/HeadlessBrowser';
import type { Logger } from '@/server/logging';

const NAVIGATION_TIMEOUT_MS = 60_000;

/** Turns a shared report into a PDF. */
export interface ReportPdfRendering {
  render(shareToken: string, brand: string): Promise<Buffer>;
  close(): Promise<void>;
}

/**
 * Renders the shared report page (/r/<token>) in headless Chromium with print styles, as A4 with a
 * footer carrying the brand and page numbers. One browser is shared across jobs and closed with the worker.
 */
export class ReportPdfRenderer implements ReportPdfRendering {
  private readonly browser: HeadlessBrowser;

  constructor(
    private readonly appUrl: string,
    log: Logger,
  ) {
    this.browser = new HeadlessBrowser(log);
  }

  async render(shareToken: string, brand: string): Promise<Buffer> {
    const browser = await this.browser.get();
    const context = await browser.newContext({ viewport: { width: 1100, height: 1400 } });
    try {
      const page = await context.newPage();
      await page.goto(`${this.appUrl}/r/${encodeURIComponent(shareToken)}`, { waitUntil: 'networkidle', timeout: NAVIGATION_TIMEOUT_MS });
      await page.locator('[data-print-area]').waitFor({ timeout: NAVIGATION_TIMEOUT_MS });
      await page.emulateMedia({ media: 'print' });
      return await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '14mm', right: '12mm', bottom: '18mm', left: '12mm' },
        displayHeaderFooter: true,
        headerTemplate: '<span></span>',
        footerTemplate: `<div style="width:100%;padding:0 12mm;font-family:Helvetica,Arial,sans-serif;font-size:8px;color:#5d6986;display:flex;justify-content:space-between"><span>${escapeHtml(brand)}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
      });
    } finally {
      // Never let cleanup hide the error that actually stopped the render.
      await context.close().catch(() => undefined);
    }
  }

  close(): Promise<void> {
    return this.browser.close();
  }
}
