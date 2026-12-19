import { expect, test } from '@playwright/test';
import { installCharacterApi, openCatalog } from './helpers';

test('paginates forward and back with the URL always in sync', async ({ page }) => {
  await openCatalog(page);

  await expect(page).toHaveURL(/\/\?page=1$/u);
  await expect(page.getByRole('link', { name: 'Prev' })).toHaveCount(0);

  await page.getByRole('link', { name: 'Next' }).click();

  await expect(page).toHaveURL(/\/\?page=2$/u);
  await expect(page.getByText('Page 2 of 3')).toBeVisible();
  await expect(page.getByRole('link', { name: 'List hero 2-1' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'List hero 1-1' })).toHaveCount(0);

  await page.getByRole('link', { name: 'Prev' }).click();

  await expect(page).toHaveURL(/\/\?page=1$/u);
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
  await expect(page.getByRole('link', { name: 'List hero 1-1' })).toBeVisible();
});

test('a deep link straight to the last page renders it with Next disabled', async ({ page }) => {
  await installCharacterApi(page);
  await page.goto('/?page=3');

  await expect(page).toHaveURL(/\/\?page=3$/u);
  await expect(page.getByText('Page 3 of 3')).toBeVisible();
  await expect(page.getByRole('link', { name: 'List hero 3-2' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Next' })).toHaveCount(0);
});
