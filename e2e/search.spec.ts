import { expect, test } from '@playwright/test';
import { SEARCH_HIT_QUERY, SEARCH_MISS_QUERY, openCatalog } from './helpers';

test('submitting a search resets to page 1, syncs the URL and refetches', async ({ page }) => {
  const calls = await openCatalog(page);

  await page.getByRole('searchbox', { name: 'Search characters' }).fill(SEARCH_HIT_QUERY);
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(new RegExp(`\\/\\?page=1&search=${SEARCH_HIT_QUERY}$`, 'u'));
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  expect(calls.urls.some((url) => url.includes(`name=${SEARCH_HIT_QUERY}`))).toBe(true);
});

test('a search with no results surfaces the API error message', async ({ page }) => {
  await openCatalog(page);

  await page.getByRole('searchbox', { name: 'Search characters' }).fill(SEARCH_MISS_QUERY);
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(new RegExp(`\\/\\?page=1&search=${SEARCH_MISS_QUERY}$`, 'u'));
  await expect(page.getByRole('alert')).toContainText('There is nothing here');
  await expect(page.getByRole('link', { name: 'List hero 1-1' })).toHaveCount(0);
});
