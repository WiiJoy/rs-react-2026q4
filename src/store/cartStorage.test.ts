import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CART_STORAGE_KEY, loadCartState, saveCartState } from './cartStorage';

describe('loadCartState', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns an empty cart when nothing is stored', () => {
    expect(loadCartState()).toEqual({ items: [] });
  });

  it('reads back what saveCartState wrote', () => {
    saveCartState({ items: [{ productId: 2, quantity: 3 }] });
    expect(loadCartState()).toEqual({ items: [{ productId: 2, quantity: 3 }] });
  });

  it('returns an empty cart on broken JSON', () => {
    window.localStorage.setItem(CART_STORAGE_KEY, '{not json');
    expect(loadCartState()).toEqual({ items: [] });
  });

  it('returns an empty cart when the stored value is not an array', () => {
    window.localStorage.setItem(CART_STORAGE_KEY, '42');
    expect(loadCartState()).toEqual({ items: [] });
  });
});

describe('per-item validation policy (same as initSavedLocations, task 1)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('keeps valid items and drops broken ones', () => {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([{ productId: 2, quantity: 3 }, 'banana']),
    );
    expect(loadCartState()).toEqual({ items: [{ productId: 2, quantity: 3 }] });
  });

  it('drops items with non-integer or below-1 quantity', () => {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([
        { productId: 1, quantity: 1 },
        { productId: 2, quantity: 0 },
        { productId: 3, quantity: 1.5 },
        { productId: 4, quantity: '2' },
      ]),
    );
    expect(loadCartState()).toEqual({ items: [{ productId: 1, quantity: 1 }] });
  });

  it('drops items with a missing or non-numeric productId', () => {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([{ productId: '1', quantity: 2 }, { quantity: 2 }]),
    );
    expect(loadCartState()).toEqual({ items: [] });
  });
});

describe('storage failures', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts empty when getItem throws (blocked storage)', () => {
    const getItem = vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
      throw new Error('storage is blocked');
    });
    expect(loadCartState()).toEqual({ items: [] });
    getItem.mockRestore();
  });

  it('save does not crash when setItem throws', () => {
    const setItem = vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('storage is blocked');
    });
    expect(() => saveCartState({ items: [{ productId: 1, quantity: 1 }] })).not.toThrow();
    setItem.mockRestore();
  });
});
