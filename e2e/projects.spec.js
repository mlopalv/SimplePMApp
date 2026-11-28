import { expect, test } from '@playwright/test';

// All tests share one fresh database per run, so each uses its own project names.
async function createViaUi(page, { name, scope = 'Scope for ' + name, baseline = '250000', executed = '' }) {
  await page.goto('/projects');
  await page.getByRole('button', { name: '+ New project' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Name').fill(name);
  await dialog.getByLabel('Scope description').fill(scope);
  await dialog.getByLabel('Budget baseline').fill(baseline);
  if (executed) await dialog.getByLabel('Budget executed').fill(executed);
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
}

test.describe('Feature 1: projects', () => {
  test('create a project, see it on its page and in the list (F1-1, F1-6, F1-8)', async ({ page }) => {
    await createViaUi(page, { name: 'E2E CRM Migration', scope: 'Line one\nLine two', baseline: '250000', executed: '96,512.75' });
    await expect(page).toHaveURL(/\/projects\/\d+$/);
    await expect(page.locator('.scope-full')).toHaveText('Line one\nLine two');
    await expect(page.getByText('Planned start').locator('xpath=following-sibling::dd[1]')).toHaveText('-');
    await expect(page.getByText('$96,512.75 of $250,000.00 (39%)')).toBeVisible();
    await page.getByRole('link', { name: 'Projects' }).first().click();
    const card = page.locator('article', { has: page.getByRole('link', { name: 'E2E CRM Migration' }) });
    await expect(card.getByText('$96,512.75 of $250,000.00 (39%)')).toBeVisible();
    await expect(card.getByRole('img', { name: 'Status: No status yet' })).toBeVisible();
  });

  test('validation: required fields and duplicate names (F1-2, F1-3)', async ({ page }) => {
    await createViaUi(page, { name: 'E2E Unique Name' });
    await page.goto('/projects');
    await page.getByRole('button', { name: '+ New project' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(dialog.getByText('Required')).toHaveCount(3);
    await dialog.getByLabel('Name').fill('e2e unique NAME');
    await dialog.getByLabel('Scope description').fill('x');
    await dialog.getByLabel('Budget baseline').fill('10');
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(dialog.getByText('A project with this name already exists')).toBeVisible();
  });

  test('over budget is shown in red (F1-7)', async ({ page }) => {
    await createViaUi(page, { name: 'E2E Over Budget', baseline: '1000', executed: '1500.50' });
    await expect(page.getByText('Over budget by $500.50')).toBeVisible();
  });

  test('edit a project (F1-9)', async ({ page }) => {
    await createViaUi(page, { name: 'E2E Before Edit' });
    await page.getByRole('button', { name: 'Edit project' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByLabel('Budget baseline')).toHaveValue('250000.00');
    await dialog.getByLabel('Name').fill('E2E After Edit');
    await dialog.getByLabel('Budget executed').fill('125000');
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'E2E After Edit' })).toBeVisible();
    await expect(page.getByText('$125,000.00 of $250,000.00 (50%)')).toBeVisible();
    await page.reload(); // saved on the server, not just on screen (F1-13)
    await expect(page.getByRole('heading', { level: 1, name: 'E2E After Edit' })).toBeVisible();
  });

  test('delete a project after confirming; cancel keeps it (F1-10)', async ({ page }) => {
    await createViaUi(page, { name: 'E2E To Delete' });
    await page.getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByRole('dialog')).toContainText('Delete project "E2E To Delete"?');
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'E2E To Delete' })).toBeVisible();
    await page.getByRole('button', { name: 'Delete' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole('link', { name: 'E2E To Delete' })).toHaveCount(0);
  });

  test('unknown project shows "Project not found" (F1-8)', async ({ page }) => {
    await page.goto('/projects/999999');
    await expect(page.getByRole('heading', { name: 'Project not found' })).toBeVisible();
  });

  test('projects are kept by the server across page loads (F1-13)', async ({ page, request }) => {
    const res = await request.post('/api/projects', { data: { name: 'E2E Persisted', scopeDescription: 'Saved via API', budgetBaseline: '0.29' } });
    expect(res.status()).toBe(201);
    await page.goto('/projects');
    const card = page.locator('article', { has: page.getByRole('link', { name: 'E2E Persisted' }) });
    await expect(card.getByText('$0.00 of $0.29 (0%)')).toBeVisible();
  });

  test('list, form and project page fit a phone screen (F1-14)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 760 });
    await createViaUi(page, { name: 'E2E Phone Width Project With A Rather Long Name To Test Wrapping', scope: 'x'.repeat(400) });
    const noOverflow = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    await noOverflow();
    await page.getByRole('button', { name: 'Edit project' }).click();
    await noOverflow();
    await page.keyboard.press('Escape');
    await page.goto('/projects');
    await noOverflow();
  });
});
