import { expect, test } from '@playwright/test';
import { installCharacterApi } from './helpers';

test('an unknown route renders the 404 page without any network calls', async ({ page }) => {
  await page.goto('/definitely/missing');

  await expect(page).toHaveURL(/\/definitely\/missing$/u);
  await expect(page.getByRole('heading', { name: /404/u })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back to catalog' })).toBeVisible();
});

test('from the 404 page the user can return to the catalog', async ({ page }) => {
  await installCharacterApi(page);
  await page.goto('/definitely/missing');

  await page.getByRole('link', { name: 'Back to catalog' }).click();

  await expect(page).toHaveURL(/\/\?page=1$/u);
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
});
