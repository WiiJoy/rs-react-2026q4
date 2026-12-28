import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchProductsApi, toErrorMessage, type Product } from './productsApi';

const stubFetch = (body: unknown, ok = true, status = 200): void => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({ ok, status, json: () => Promise.resolve(body) })),
  );
};

const makeProduct = (id: number, price: number): Product => ({
  id,
  title: `Product ${id}`,
  price,
  description: 'desc',
  category: 'cat',
  image: 'img',
  rating: { rate: 4, count: 10 },
});

describe('fetchProductsApi', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the parsed list for a healthy response', async () => {
    const product = makeProduct(1, 10);
    stubFetch([product]);
    await expect(fetchProductsApi()).resolves.toEqual([product]);
  });

  it('throws with the HTTP status when the response is not ok', async () => {
    stubFetch(null, false, 503);
    await expect(fetchProductsApi()).rejects.toThrow('HTTP 503');
  });

  it('throws when an element of the payload is not a product', async () => {
    stubFetch([{ id: 'nope' }]);
    await expect(fetchProductsApi()).rejects.toThrow('unexpected response');
  });

  it('throws when the payload is not an array at all', async () => {
    stubFetch({ message: 'rate limited' });
    await expect(fetchProductsApi()).rejects.toThrow('unexpected response');
  });
});

describe('toErrorMessage', () => {
  it('passes through an Error message', () => {
    expect(toErrorMessage(new Error('Network down'))).toBe('Network down');
  });

  it('falls back for values that are not Errors', () => {
    expect(toErrorMessage('boom')).toBe('Something went wrong');
    expect(toErrorMessage(null)).toBe('Something went wrong');
  });

  it('falls back when the Error carries an empty message', () => {
    expect(toErrorMessage(new Error(''))).toBe('Something went wrong');
  });
});
