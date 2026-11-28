import { expect, test } from '@playwright/test';

test.describe('Feature 0: foundation', () => {
  test('home redirects to Projects and shows the app shell (F0-1, F0-5)', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole('link', { name: 'Simple PM' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();
    await expect(page.getByText('No projects yet.')).toBeVisible();
    await expect(page.getByText(/Server connected · database schema v\d+/)).toBeVisible();
  });

  test('shows today in dd-Mmm, yyyy format (F0-7)', async ({ page }) => {
    await page.goto('/projects');
    await expect(page.locator('.page-head .today')).toHaveText(/^\d{2}-[A-Z][a-z]{2}, \d{4}$/);
  });

  test('client-side routes work on reload and unknown pages show "Page not found"', async ({ page }) => {
    await page.goto('/projects');
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();
    await page.goto('/some/unknown/page');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await page.getByRole('link', { name: 'Go to Projects' }).click();
    await expect(page).toHaveURL(/\/projects$/);
  });

  test('health API and unknown API routes answer with JSON (F0-3, F0-4)', async ({ request }) => {
    const health = await request.get('/api/health');
    expect(health.status()).toBe(200);
    expect(await health.json()).toMatchObject({ status: 'ok', version: '0.1.0', database: { ok: true } });
    const missing = await request.get('/api/nope');
    expect(missing.status()).toBe(404);
    expect((await missing.json()).error.code).toBe('NOT_FOUND');
  });

  test('footer shows "Server not reachable" when the API is down (F0-6)', async ({ page }) => {
    await page.route('**/api/health', (route) => route.abort('connectionrefused'));
    await page.goto('/projects');
    await expect(page.getByRole('alert')).toHaveText(/Server not reachable/);
  });

  test('layout fits a phone screen without horizontal scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto('/projects');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
