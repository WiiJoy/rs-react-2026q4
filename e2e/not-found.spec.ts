import { expect, test } from '@playwright/test';
import { installCharacterApi } from './helpers';

test('renders the 404 page for an unknown route without touching the API', async ({ page }) => {
  const apiCalls: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('rickandmortyapi.com')) {
      apiCalls.push(request.url());
    }
  });

  await page.goto('/definitely/missing');

  await expect(page).toHaveURL(/\/definitely\/missing$/u);
  await expect(page.getByRole('heading', { name: /404/u })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back to catalog' })).toBeVisible();
  expect(apiCalls).toHaveLength(0);
});

test('from the 404 page the user can return to the catalog', async ({ page }) => {
  await installCharacterApi(page);
  await page.goto('/definitely/missing');

  await page.getByRole('link', { name: 'Back to catalog' }).click();

  await expect(page).toHaveURL(/\/\?page=1$/u);
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
});
