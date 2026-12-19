import { expect, test } from '@playwright/test';
import { openCatalog } from './helpers';

test('submitting a search resets to page 1, syncs the URL and refetches', async ({ page }) => {
  const calls = await openCatalog(page);

  await page.getByRole('searchbox', { name: 'Search characters' }).fill('rick');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/\/\?page=1&search=rick$/u);
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  expect(calls.urls.some((url) => url.includes('page=1') && url.includes('name=rick'))).toBe(true);
});

test('a search with no results surfaces the API error message', async ({ page }) => {
  await openCatalog(page);

  await page.getByRole('searchbox', { name: 'Search characters' }).fill('nothing');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/\/\?page=1&search=nothing$/u);
  await expect(page.getByRole('alert')).toContainText('There is nothing here');
  await expect(page.getByRole('link', { name: 'List hero 1-1' })).toHaveCount(0);
});
