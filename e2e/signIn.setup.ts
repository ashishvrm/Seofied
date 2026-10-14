import { expect, test as setup } from '@playwright/test';
import { localSupabase, SIGNED_IN_STATE } from './support/localSupabase';
import { E2E_ADMIN, SEEDED_WORKSPACE_ID } from './support/testUsers';

/** Makes sure the local test admin exists and belongs to the seeded agency, then signs in through the real form. */
setup('sign in as the local test admin', async ({ page, request }) => {
  const supabase = localSupabase();
  const admin = { apikey: supabase.secretKey, authorization: `Bearer ${supabase.secretKey}`, 'content-type': 'application/json' };

  const created = await request.post(`${supabase.url}/auth/v1/admin/users`, {
    headers: admin,
    data: { email: E2E_ADMIN.email, password: E2E_ADMIN.password, email_confirm: true, user_metadata: { full_name: E2E_ADMIN.fullName } },
  });
  let userId: string;
  if (created.ok()) {
    userId = (await created.json()).id;
  } else {
    const listed = await request.get(`${supabase.url}/auth/v1/admin/users?per_page=200`, { headers: admin });
    const users: { id: string; email: string }[] = (await listed.json()).users;
    userId = users.find((user) => user.email === E2E_ADMIN.email)?.id ?? '';
  }
  expect(userId, 'the local test admin exists').not.toBe('');

  const rest = { ...admin, prefer: 'resolution=merge-duplicates' };
  const membership = await request.post(`${supabase.url}/rest/v1/workspace_members?on_conflict=workspace_id,user_id`, {
    headers: rest,
    data: { workspace_id: SEEDED_WORKSPACE_ID, user_id: userId, role: 'admin', client_scope: 'all' },
  });
  expect(membership.ok(), await membership.text()).toBe(true);

  await page.goto('/login');
  await page.getByLabel('Work email').fill(E2E_ADMIN.email);
  await page.getByRole('button', { name: /continue/i }).click();
  await page.getByLabel('Password').fill(E2E_ADMIN.password);
  await page.getByRole('button', { name: /sign in|continue/i }).click();
  await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 30_000 });
  await page.context().storageState({ path: SIGNED_IN_STATE });
});
