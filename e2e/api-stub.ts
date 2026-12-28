import type { Page } from '@playwright/test';
import type { Product } from '../src/api/productsApi';

export const CATALOG: Product[] = [
  {
    id: 1,
    title: 'Product 1',
    price: 10,
    description: 'A cheap thing for tests',
    category: 'tests',
    image: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    rating: { rate: 4.5, count: 12 },
  },
  {
    id: 2,
    title: 'Product 2',
    price: 100,
    description: 'A pricier thing for tests',
    category: 'tests',
    image: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    rating: { rate: 3.9, count: 7 },
  },
];

export const stubCatalogApi = async (page: Page): Promise<void> => {
  await page.route('https://fakestoreapi.com/products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(CATALOG),
    });
  });
};
