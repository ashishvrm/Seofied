import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { SCREENS, type AppScreen } from '@/domain/navigation/screens';
import { SEEDED_CLIENT_SLUG } from './support/testUsers';

const WORKSPACE_SCREENS = new Set<AppScreen>(['portfolio', 'settings']);
const pathFor = (screen: AppScreen) => (WORKSPACE_SCREENS.has(screen) ? `/${screen}` : `/clients/${SEEDED_CLIENT_SLUG}/${screen}`);

/** Console noise that isn't an app error. */
const IGNORED_CONSOLE = [/Download the React DevTools/i, /\[Fast Refresh\]/i, /\[HMR\]/i];

test.beforeEach(async ({ context, baseURL }, testInfo) => {
  const theme = String(testInfo.project.metadata.theme ?? 'light');
  await context.addCookies([{ name: 'seofied-theme', value: theme, url: baseURL ?? 'http://localhost:3100' }]);
});

async function watchForErrors(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`Uncaught: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error' && !IGNORED_CONSOLE.some((pattern) => pattern.test(message.text()))) errors.push(message.text());
  });
  return errors;
}

for (const screen of SCREENS) {
  test(`${screen.title} renders cleanly and accessibly`, async ({ page }, testInfo) => {
    const errors = await watchForErrors(page);
    await page.goto(pathFor(screen.id));
    await expect(page.locator('main').first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expect(page.getByText(/Something went wrong|Unhandled Runtime Error|Application error/i)).toHaveCount(0);
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 20_000 });

    const theme = await page.locator('html').getAttribute('data-theme');
    expect(theme).toBe(String(testInfo.project.metadata.theme ?? 'light'));

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'no horizontal page scroll').toBeLessThanOrEqual(1);

    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const blocking = axe.violations.filter((violation) => violation.impact === 'serious' || violation.impact === 'critical');
    await testInfo.attach('screen', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
    expect(
      blocking.map(
        (violation) =>
          `${violation.id} (${violation.impact}): ${violation.help} → ${violation.nodes
            .slice(0, 3)
            .map((node) => node.target.join(' '))
            .join(' | ')}`,
      ),
      'serious or critical accessibility problems',
    ).toEqual([]);
    expect(errors, 'console errors').toEqual([]);
  });
}
