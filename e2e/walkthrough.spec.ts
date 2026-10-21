import { createHmac } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ensureWalkthroughFixtures, removeOutreachProspectsSince, removeSocialPostsSince, UNLINKED_MENTION_DOMAIN } from './support/fixtures';
import { sampleServerLog } from './support/sampleServerLog';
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
  const tracked = page.getByRole('table', { name: 'Tracked keywords' });
  await expect(tracked.getByRole('columnheader', { name: 'Search Console average position over the last 7 days' })).toBeVisible();
  await expect(tracked.getByRole('row', { name: /halcyon health login/ })).toContainText(/1\.\d/);
  await expect(tracked.getByRole('row', { name: /sick note online/ })).toContainText('Not shown');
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

test('site health: server log analysis from upload to report', async ({ page }, testInfo) => {
  test.skip(!process.env.E2E_WITH_WORKER, 'Needs the worker running (npm run worker) against the local stack');
  test.setTimeout(180_000);
  const theme = String(testInfo.project.metadata.theme);
  const fileName = `e2e-${theme}-access.log.gz`;
  const history = page.getByRole('table', { name: 'Uploaded logs' });
  const deleteButtons = history.getByRole('button', { name: `Delete ${fileName}` });
  const deleteOne = async () => {
    await deleteButtons.first().click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  };

  await page.goto(`${client}/audit?tab=logs`);
  await expect(page.getByRole('button', { name: 'Upload a log file' }).first()).toBeVisible();
  // Leftovers from an interrupted run.
  for (let left = await deleteButtons.count(); left > 0; left -= 1) await deleteOne();

  await page.getByLabel('Server log file').setInputFiles({ name: fileName, mimeType: 'application/gzip', buffer: sampleServerLog() });
  await expect(history.getByRole('row', { name: new RegExp(`^${fileName} Done`) })).toBeVisible({ timeout: 120_000 });
  // Light and dark run side by side: show this run's upload when both are listed.
  const picker = page.getByRole('combobox', { name: 'Log analysis to show' });
  if (await picker.isVisible()) await picker.selectOption({ label: `${fileName} · Oct 1 – Oct 7` });
  await expect(page.getByRole('paragraph').filter({ hasText: `${fileName} · Oct 1 – Oct 7 (UTC)` })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Errors Googlebot hit' })).toContainText('/page-7');
  await expect(page.getByRole('list', { name: 'Pages Googlebot requests that the site doesn’t link to' })).toContainText('/spring-campaign-2024');
  await shot(page, 'server-logs', theme);
  await history.scrollIntoViewIfNeeded();
  await shot(page, 'server-logs-coverage', theme);
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations.filter((violation) => violation.impact === 'serious' || violation.impact === 'critical').map((violation) => violation.id)).toEqual([]);
  await page.setViewportSize({ width: 390, height: 2400 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    'no sideways scroll on a phone',
  ).toBeLessThanOrEqual(1);
  await shot(page, 'server-logs-phone', theme);
  await page.setViewportSize({ width: 1360, height: 2400 });

  await deleteOne();
  await expect(deleteButtons).toHaveCount(0);
});

test('mentions: feed, link request to outreach, triage and queries', async ({ page, request }, testInfo) => {
  const theme = String(testInfo.project.metadata.theme);
  const startedAt = new Date().toISOString();
  await page.goto(`${client}/mentions`);
  await expect(page.getByRole('heading', { name: /new mentions? to review/i })).toBeVisible();
  const feed = page.getByRole('list', { name: 'Mentions' });
  await expect(feed.getByText('Show HN: How Halcyon Health built its booking flow')).toBeVisible();
  await shot(page, 'mentions', theme);

  // Light and dark run side by side against the same rows: only one of them acts on the feed.
  if (theme === 'light') {
    const unlinked = feed.getByRole('listitem').filter({ hasText: 'Five clinics changing mental health care' });
    await unlinked.getByRole('button', { name: 'Request a link' }).click();
    await expect(page.getByText(/added to the outreach board|already on the outreach board/)).toBeVisible();
    await expect(feed.getByText('Five clinics changing mental health care')).toHaveCount(0);
    await page.getByRole('radio', { name: /^Handled/ }).click();
    await expect(feed.getByText('Five clinics changing mental health care')).toBeVisible();
    await removeOutreachProspectsSince(request, UNLINKED_MENTION_DOMAIN, startedAt);
  }

  await page.getByRole('button', { name: 'Manage queries' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('list', { name: 'Watched queries' })).toContainText('“Halcyon Health”');
  await dialog.getByRole('button', { name: 'Edit Halcyon Health' }).click();
  await expect(dialog.getByRole('checkbox', { name: 'Your feeds' })).toBeChecked();
  // Clicking a tag field's label must not press the first tag's remove button.
  await dialog.getByText('Exclude (optional)', { exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Remove halcyon days' })).toBeVisible();
  await shot(page, 'mentions-query', theme);
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await page.keyboard.press('Escape');
});

test('settings: plan, seats and billing', async ({ page }, testInfo) => {
  const theme = String(testInfo.project.metadata.theme);
  await page.goto('/settings?tab=plan');
  await expect(page.getByText('Your Enterprise plan is invoiced by Seofied.')).toBeVisible();
  await expect(page.getByText('Seats (client viewers are free)')).toBeVisible();
  await shot(page, 'settings-plan', theme);
});

test('billing webhook: only correctly signed Stripe events are accepted', async ({ request }) => {
  const body = JSON.stringify({ id: 'evt_e2e1', type: 'invoice.paid', created: Math.floor(Date.now() / 1000), data: { object: {} } });
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac('sha256', 'whsec_e2e_only').update(`${timestamp}.${body}`).digest('hex');
  const forged = await request.post('/api/billing/stripe-webhook', {
    data: body,
    headers: { 'content-type': 'application/json', 'stripe-signature': `t=${timestamp},v1=${'0'.repeat(64)}` },
  });
  expect(forged.status()).toBe(400);
  const signed = await request.post('/api/billing/stripe-webhook', {
    data: body,
    headers: { 'content-type': 'application/json', 'stripe-signature': `t=${timestamp},v1=${signature}` },
  });
  expect(signed.status()).toBe(200);
  expect(await signed.json()).toMatchObject({ data: { received: true, outcome: 'ignored invoice.paid' } });
});

test('security.txt is public', async ({ playwright, baseURL }) => {
  const anonymous = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
  const response = await anonymous.get('/.well-known/security.txt', { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('Contact: mailto:security@seofied.com');
  await anonymous.dispose();
});

test('social: calendar, composer, client approval by link, results', async ({ page, browser, baseURL, request }, testInfo) => {
  const theme = String(testInfo.project.metadata.theme);
  const startedAt = new Date().toISOString();
  await page.goto(`${client}/social?tab=calendar`);
  await expect(page.getByRole('grid', { name: 'Posts by day' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Free consultation week/ })).toBeVisible();
  await shot(page, 'social-calendar', theme);

  // A partly failed post shows each account's result.
  await page.getByRole('radio', { name: 'Posts' }).click();
  await page.getByRole('radio', { name: /^Needs attention/ }).click();
  await page.getByRole('row', { name: /Therapy waiting times explainer/ }).click();
  await expect(page.getByRole('list', { name: 'Publishing results' })).toContainText('The page has restricted posting.');
  await shot(page, 'social-results', theme);
  await page.keyboard.press('Escape');

  // Unique per run: themes and repeats work side by side.
  const title = `E2E ${theme} launch ${testInfo.repeatEachIndex}-${Date.now()}`;
  try {
    // Write a post for LinkedIn and Instagram (which needs an image, so it's flagged), then for LinkedIn only.
    await page.getByRole('button', { name: 'New post' }).click();
    const composer = page.getByRole('dialog');
    await composer.getByLabel('Internal name (optional)').fill(title);
    await composer.getByRole('checkbox', { name: 'Halcyon Health (LinkedIn)' }).check();
    await composer.getByRole('checkbox', { name: '@halcyonhealth (Instagram)' }).check();
    await composer.getByLabel('Text', { exact: true }).fill('Our Leeds clinic is open. Book a free consultation this week.');
    await composer.getByRole('button', { name: 'Send to client for approval' }).click();
    await expect(composer.getByText('Instagram posts need an image.')).toBeVisible();
    await expect(composer.getByRole('article', { name: /LinkedIn preview/ })).toContainText('Our Leeds clinic is open');
    await shot(page, 'social-composer', theme);
    await composer.getByRole('checkbox', { name: '@halcyonhealth (Instagram)' }).uncheck();
    await composer.getByRole('button', { name: 'Send to client for approval' }).click();
    const reviewLink = (await composer.getByText(/\/review\/[0-9a-f]{48}$/).textContent())?.trim() ?? '';
    expect(reviewLink).toMatch(/\/review\/[0-9a-f]{48}$/);
    await page.keyboard.press('Escape');

    // The client opens the link without signing in and approves.
    const signedOut = await browser.newContext({ baseURL, storageState: { cookies: [], origins: [] }, colorScheme: theme === 'dark' ? 'dark' : 'light' });
    try {
      const clientPage = await signedOut.newPage();
      await clientPage.goto(new URL(reviewLink).pathname);
      await expect(clientPage.getByRole('heading', { name: /A post for Halcyon Health/ })).toBeVisible();
      await clientPage.screenshot({ path: `${SHOTS}/${theme}-social-review.png`, fullPage: true, animations: 'disabled' });
      await clientPage.getByRole('button', { name: 'Approve' }).click();
      await expect(clientPage.getByText('Add your name so the team knows who reviewed it.')).toBeVisible();
      await clientPage.getByLabel('Your name').fill('Dana (client)');
      await clientPage.getByRole('button', { name: 'Approve' }).click();
      await expect(clientPage.getByRole('heading', { name: 'Thanks — approved' })).toBeVisible();
    } finally {
      await signedOut.close();
    }

    // The team sees the approval.
    await page.reload();
    await page.getByRole('radio', { name: 'Posts' }).click();
    await page.getByRole('radio', { name: /^Upcoming/ }).click();
    await expect(page.getByRole('row', { name: new RegExp(title) })).toContainText('Approved');
  } finally {
    await removeSocialPostsSince(request, startedAt, title);
  }
});
