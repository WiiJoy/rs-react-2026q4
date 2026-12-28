import { expect, test } from '@playwright/test';
import { stubCatalogApi } from './api-stub';

test('add to cart updates the header badge', async ({ page }) => {
  await stubCatalogApi(page);
  await page.goto('/');

  const card = page.getByRole('listitem').filter({ hasText: 'Product 1' });
  await card.getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByRole('link', { name: /корзина/iu })).toHaveText(/1 · \$10\.00/iu);
});

test('cart survives navigation: the line lands on /cart with quantity and total', async ({
  page,
}) => {
  await stubCatalogApi(page);
  await page.goto('/');

  const card = page.getByRole('listitem').filter({ hasText: 'Product 1' });
  await card.getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('link', { name: /корзина/iu }).click();
  await page.waitForURL('**/cart');

  const line = page.getByRole('listitem').filter({ hasText: 'Product 1' });
  await expect(line).toHaveCount(1);
  await expect(line).toContainText('Product 1');
  await expect(page.getByText(/итого/iu)).toHaveText(/Итого: \$10\.00/iu);
});

test('+ in the cart updates the line total, the grand total and the badge', async ({ page }) => {
  await stubCatalogApi(page);
  await page.goto('/');

  const card = page.getByRole('listitem').filter({ hasText: 'Product 1' });
  await card.getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('link', { name: /корзина/iu }).click();
  await page.waitForURL('**/cart');

  await page.getByRole('button', { name: 'Increase quantity of Product 1' }).click();

  const line = page.getByRole('listitem').filter({ hasText: 'Product 1' });
  await expect(line).toContainText('$20.00');
  await expect(page.getByText(/итого/iu)).toHaveText(/Итого: \$20\.00/iu);
  await expect(page.getByRole('link', { name: /корзина/iu })).toHaveText(/2 · \$20\.00/iu);
});

test('cart survives reload', async ({ page }) => {
  await stubCatalogApi(page);
  await page.goto('/');

  const card = page.getByRole('listitem').filter({ hasText: 'Product 1' });
  await card.getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('link', { name: /корзина/iu }).click();
  await page.waitForURL('**/cart');
  await expect(page.getByRole('listitem').filter({ hasText: 'Product 1' })).toHaveCount(1);

  await page.reload();

  await expect(page.getByRole('listitem').filter({ hasText: 'Product 1' })).toHaveCount(1);
  await expect(page.getByText(/итого/iu)).toHaveText(/Итого: \$10\.00/iu);
  await expect(page.getByRole('link', { name: /корзина/iu })).toHaveText(/1 · \$10\.00/iu);
});

test('theme toggle persists across reload', async ({ page }) => {
  await stubCatalogApi(page);
  await page.goto('/');

  const backgroundColor = (): Promise<string> =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  expect(await backgroundColor()).toBe('rgb(255, 255, 255)');

  await page.getByRole('button', { name: /switch to dark/iu }).click();
  await expect.poll(backgroundColor).toBe('rgb(28, 28, 33)');

  await page.reload();
  await expect.poll(backgroundColor).toBe('rgb(28, 28, 33)');
});
