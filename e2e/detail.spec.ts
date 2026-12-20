import { expect, test } from '@playwright/test';
import { installCharacterApi, openCatalog } from './helpers';

test('opens the detail beside the list and closes it keeping the query', async ({ page }) => {
  const calls = await openCatalog(page);

  await page.getByRole('link', { name: 'List hero 1-1' }).click();

  await expect(page).toHaveURL(/\/character\/1\?page=1$/u);
  await expect(page.getByRole('heading', { name: 'Detail 1' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'List hero 1-1' })).toBeVisible();
  expect(calls.urls.some((url) => url.endsWith('/api/character/1'))).toBe(true);

  await page.getByRole('button', { name: 'Close' }).click();

  await expect(page).toHaveURL(/\/\?page=1$/u);
  await expect(page.getByRole('heading', { name: 'Detail 1' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'List hero 1-1' })).toBeVisible();
});

test('a bare deep link without query canonicalizes through the guard', async ({ page }) => {
  await installCharacterApi(page);
  await page.goto('/character/5');

  await expect(page).toHaveURL(/\/character\/5\?page=1$/u);
  await expect(page.getByRole('heading', { name: 'Detail 5' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'List hero 1-1' })).toBeVisible();
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
});
