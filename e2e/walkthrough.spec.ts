import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ensureWalkthroughFixtures } from './support/fixtures';
import { SEEDED_CLIENT_SLUG } from './support/testUsers';

/**
 * Walks the newer features end to end and saves a screenshot of each state, per theme
 * (e2e/.results/walkthrough), so layout changes can be reviewed by eye.
 */
const client = `/clients/${SEEDED_CLIENT_SLUG}`;
const SHOTS = 'e2e/.results/walkthrough';

test.describe.configure({ mode: 'serial' });
// The app scrolls inside its own main panel, so a tall window captures whole screens.
test.use({ viewport: { width: 1360, height: 2400 } });
test.skip(({ isMobile }) => isMobile, 'Desktop walkthrough');

test.beforeAll(async ({ request }) => {
  await ensureWalkthroughFixtures(request);
  mkdirSync(SHOTS, { recursive: true });
});

test.beforeEach(async ({ context, baseURL }, testInfo) => {
  await context.addCookies([{ name: 'seofied-theme', value: String(testInfo.project.metadata.theme), url: baseURL! }]);
});

async function shot(page: Page, name: string, theme: string) {
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: `${SHOTS}/${theme}-${name}.png`, animations: 'disabled' });
}

test('funnels: vertical and horizontal layouts', async ({ page }, testInfo) => {
  const theme = String(testInfo.project.metadata.theme);
  await page.goto(`${client}/reports?tab=funnels`);
  await expect(page.getByText('Search to booking').first()).toBeVisible();
  await page.getByRole('radio', { name: 'Vertical' }).first().click();
  await shot(page, 'funnel-vertical', theme);
  await page.getByRole('radio', { name: 'Horizontal' }).first().click();
  await shot(page, 'funnel-horizontal', theme);
});

test('dashboard: customise, add-widget picker and funnel step', async ({ page }, testInfo) => {
  const theme = String(testInfo.project.metadata.theme);
  await page.goto(`${client}/dashboard`);
  await shot(page, 'dashboard', theme);
  await page.getByRole('button', { name: /customi[sz]e/i }).click();
  await shot(page, 'dashboard-customize', theme);
  await page
    .getByRole('button', { name: /add a widget|add widget/i })
    .first()
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await shot(page, 'dashboard-add-widget', theme);
  await dialog
    .getByRole('button', { name: /funnel/i })
    .first()
    .click();
  await expect(dialog.getByText('Search to booking')).toBeVisible();
  await shot(page, 'dashboard-pick-funnel', theme);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /done/i }).click();
});

test('rankings: tracked keywords and cannibalization', async ({ page }, testInfo) => {
  const theme = String(testInfo.project.metadata.theme);
  await page.goto(`${client}/rankings?tab=tracked`);
  await expect(page.getByRole('table').first()).toBeVisible();
  await shot(page, 'rankings-tracked', theme);
  await page.getByRole('button', { name: 'Track keywords +' }).click();
  await expect(page.getByRole('dialog', { name: 'Add keywords to track' })).toBeVisible();
  await shot(page, 'rankings-add-keywords', theme);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.goto(`${client}/rankings?tab=cannibalization`);
  await shot(page, 'rankings-cannibalization', theme);
});

test('site health: insights and exports', async ({ page }, testInfo) => {
  const theme = String(testInfo.project.metadata.theme);
  await page.goto(`${client}/audit?tab=insights`);
  await expect(page.getByText('Since the last audit')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Export issues (CSV)' })).toBeVisible();
  await shot(page, 'site-health-insights', theme);
});

test('local: one location and all locations', async ({ page }, testInfo) => {
  const theme = String(testInfo.project.metadata.theme);
  await page.goto(`${client}/local`);
  await shot(page, 'local-location', theme);
  await page.getByRole('combobox', { name: 'Location' }).selectOption('all');
  await expect(page).toHaveURL(/location=all/);
  await expect(page.getByText(/on average across/).first()).toBeVisible();
  await shot(page, 'local-all-locations', theme);
  const second = page.getByRole('combobox', { name: 'Location' }).locator('option').nth(2);
  await page.getByRole('combobox', { name: 'Location' }).selectOption((await second.getAttribute('value'))!);
  await expect(page.getByText(/^Tracking · /)).toContainText((await second.textContent())!);
  await shot(page, 'local-second-location', theme);
});

test('business profiles and pages provenance', async ({ page }, testInfo) => {
  const theme = String(testInfo.project.metadata.theme);
  await page.goto(`${client}/gbp`);
  await shot(page, 'business-profiles', theme);
  await page.goto(`${client}/pages`);
  await shot(page, 'pages', theme);
});

test('reports: delivery schedule with history', async ({ page }, testInfo) => {
  const theme = String(testInfo.project.metadata.theme);
  await page.goto(`${client}/reports`);
  await page.getByRole('button', { name: 'Schedule', exact: true }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Report schedule' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('switch', { name: 'Pause emails' })).toBeVisible();
  await shot(page, 'report-schedule', theme);
  await page.keyboard.press('Escape');
});

test('site health: crawl settings with JavaScript rendering and large limits', async ({ page }, testInfo) => {
  const theme = String(testInfo.project.metadata.theme);
  await page.goto(`${client}/audit`);
  await page
    .getByRole('button', { name: /settings/i })
    .first()
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('switch', { name: 'Render JavaScript, as Google does' })).toBeVisible();
  await expect(dialog.getByRole('combobox').first().locator('option', { hasText: '50,000 pages' })).toHaveCount(1);
  await shot(page, 'audit-settings', theme);
  await page.keyboard.press('Escape');
});
