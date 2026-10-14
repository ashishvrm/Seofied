import { expect, test } from '@playwright/test';
import { SEEDED_CLIENT_SLUG } from './support/testUsers';

/** Approving freezes the report's numbers into a snapshot, which is what links and scheduled emails send. */
test('approving a report makes it shareable', async ({ page, isMobile }, testInfo) => {
  test.skip(isMobile || testInfo.project.name !== 'light', 'One desktop run is enough');
  await page.goto(`/clients/${SEEDED_CLIENT_SLUG}/reports`);
  await expect(page.locator('[data-print-area]')).toBeVisible();
  await page.waitForLoadState('networkidle');
  const approve = page.getByRole('button', { name: 'Approve', exact: true });
  if (await approve.isVisible()) {
    await expect(approve).toBeEnabled({ timeout: 20_000 });
    await approve.click();
  }
  await expect(page.getByRole('button', { name: 'Share link' })).toBeVisible({ timeout: 20_000 });
});
