import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { SEEDED_CLIENT_SLUG } from './support/testUsers';

/**
 * Renders the open report to PDF the way the worker will (headless Chromium, print media) and
 * checks only the report prints: no app chrome, no builder controls.
 */
test('a report prints as a clean, paginated PDF', async ({ page, isMobile }, testInfo) => {
  test.skip(isMobile || testInfo.project.name !== 'light', 'Rendered once, on desktop Chromium');
  await page.goto(`/clients/${SEEDED_CLIENT_SLUG}/reports`);
  const printArea = page.locator('[data-print-area]');
  await expect(printArea).toBeVisible();
  await page.waitForLoadState('networkidle');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('nav').first()).toBeHidden();
  mkdirSync('e2e/.results/pdf', { recursive: true });
  const pdf = await page.pdf({ path: 'e2e/.results/pdf/report.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
  expect(pdf.byteLength).toBeGreaterThan(10_000);
  // The same print layout at A4 width, as an image to review.
  await page.setViewportSize({ width: 794, height: 1123 });
  await page.screenshot({ path: 'e2e/.results/pdf/report-print.png', fullPage: true });
});

test('printing from dark mode still gives white pages', async ({ page, context, baseURL, isMobile }, testInfo) => {
  test.skip(isMobile || testInfo.project.name !== 'light', 'Rendered once, on desktop Chromium');
  await context.addCookies([{ name: 'seofied-theme', value: 'dark', url: baseURL! }]);
  await page.goto(`/clients/${SEEDED_CLIENT_SLUG}/reports`);
  await expect(page.locator('[data-print-area]')).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  const background = await page
    .locator('[data-print-area] article')
    .first()
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(background).toBe('rgb(255, 255, 255)');
});
