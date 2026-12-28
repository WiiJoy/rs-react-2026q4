import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchProductsApi, type Product } from '../api/productsApi';
import { fetchProducts } from './productsSlice';
import { makeStore } from './store';

vi.mock(import('../api/productsApi'), async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/productsApi')>()),
  fetchProductsApi: vi.fn(),
}));

const mockedFetchProducts = vi.mocked(fetchProductsApi);

const makeProduct = (id: number, price: number): Product => ({
  id,
  title: `Product ${id}`,
  price,
  description: 'desc',
  category: 'cat',
  image: 'img',
  rating: { rate: 4, count: 10 },
});

beforeEach(() => {
  mockedFetchProducts.mockReset();
});

describe('productsSlice — fetch outcomes through a real store', () => {
  it('a fulfilled fetch fills items and flips status to success', async () => {
    mockedFetchProducts.mockResolvedValue([makeProduct(1, 10)]);
    const store = makeStore();

    await store.dispatch(fetchProducts());

    expect(store.getState().products).toEqual({
      items: [makeProduct(1, 10)],
      status: 'success',
      error: null,
    });
  });

  it('a rejected fetch stores the API message and status error', async () => {
    mockedFetchProducts.mockRejectedValue(new Error('Network down'));
    const store = makeStore();

    await store.dispatch(fetchProducts());

    expect(store.getState().products).toEqual({
      items: [],
      status: 'error',
      error: 'Network down',
    });
  });

  it('a non-Error rejection falls back to the generic message', async () => {
    mockedFetchProducts.mockRejectedValue('boom');
    const store = makeStore();

    await store.dispatch(fetchProducts());

    expect(store.getState().products).toEqual({
      items: [],
      status: 'error',
      error: 'Something went wrong',
    });
  });
});

describe('productsSlice — condition guard', () => {
  it('a fetch is skipped while another one is in flight', async () => {
    mockedFetchProducts.mockReturnValue(new Promise<Product[]>(() => {}));
    const store = makeStore();

    store.dispatch(fetchProducts());
    const blocked = await store.dispatch(fetchProducts());

    expect(mockedFetchProducts).toHaveBeenCalledTimes(1);
    expect(blocked.meta.requestStatus).toBe('rejected');
    expect(store.getState().products.status).toBe('loading');
  });
});
