import 'server-only';
import { chromium, type Browser, type LaunchOptions } from 'playwright-core';
import type { Logger } from '@/server/logging';

/**
 * One lazily started headless Chromium, shared by every job that needs it and restarted if it
 * crashes. Containers give /dev/shm only 64 MB, which crashes Chromium on long pages, so it uses /tmp.
 */
export class HeadlessBrowser {
  private browser: Promise<Browser> | null = null;
  private isClosing = false;

  constructor(
    private readonly log: Logger,
    private readonly options: LaunchOptions = {},
  ) {}

  get(): Promise<Browser> {
    this.browser ??= chromium.launch({ headless: true, ...this.options, args: ['--disable-dev-shm-usage', ...(this.options.args ?? [])] }).then((browser) => {
      browser.on('disconnected', () => {
        this.browser = null;
        if (!this.isClosing) this.log.warn('The headless browser closed unexpectedly; it will start again when next needed');
      });
      return browser;
    });
    return this.browser;
  }

  async close(): Promise<void> {
    this.isClosing = true;
    const browser = await this.browser?.catch(() => null);
    this.browser = null;
    await browser?.close();
  }
}
