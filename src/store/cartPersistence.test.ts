import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '../api/productsApi';
import { CART_STORAGE_KEY } from './cartStorage';
import { addToCart, changeQuantity, removeFromCart } from './cartSlice';
import { fetchProducts } from './productsSlice';
import { makeStore } from './store';

const makeProduct = (id: number, price: number): Product => ({
  id,
  title: `Product ${id}`,
  price,
  description: 'desc',
  category: 'cat',
  image: 'img',
  rating: { rate: 4, count: 10 },
});

describe('cart persistence — write side (listener middleware)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('writes the cart to storage on addToCart', () => {
    const store = makeStore();
    store.dispatch(addToCart(2));
    expect(window.localStorage.getItem(CART_STORAGE_KEY)).toBe(
      JSON.stringify([{ productId: 2, quantity: 1 }]),
    );
  });

  it('keeps storage in sync on changeQuantity', () => {
    const store = makeStore();
    store.dispatch(addToCart(2));
    store.dispatch(changeQuantity({ productId: 2, delta: 4 }));
    expect(window.localStorage.getItem(CART_STORAGE_KEY)).toBe(
      JSON.stringify([{ productId: 2, quantity: 5 }]),
    );
  });

  it('no-op actions write nothing extra (same-reference contract)', () => {
    const store = makeStore();
    store.dispatch(addToCart(2));
    const setItem = vi.spyOn(window.localStorage, 'setItem');
    store.dispatch(changeQuantity({ productId: 2, delta: -1 }));
    store.dispatch(removeFromCart(999));
    expect(setItem).not.toHaveBeenCalled();
    setItem.mockRestore();
  });

  it('does not write on unrelated actions', () => {
    const store = makeStore();
    const setItem = vi.spyOn(window.localStorage, 'setItem');
    store.dispatch(fetchProducts.pending('test-request'));
    expect(setItem).not.toHaveBeenCalled();
    setItem.mockRestore();
  });
});

describe('cart persistence — read side (preloadedState + self-healing)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('rehydrates a seeded storage on store creation', () => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([{ productId: 7, quantity: 2 }]));
    const store = makeStore();
    expect(store.getState().cart.items).toEqual([{ productId: 7, quantity: 2 }]);
  });

  it('drops stale ids when the catalog arrives', () => {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([
        { productId: 999, quantity: 1 },
        { productId: 1, quantity: 2 },
      ]),
    );
    const store = makeStore();
    store.dispatch(fetchProducts.fulfilled([makeProduct(1, 10)], 'test-request'));
    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 2 }]);
  });
});
