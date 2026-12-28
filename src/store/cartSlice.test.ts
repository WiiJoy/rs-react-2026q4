import { describe, expect, it } from 'vitest';
import { type Product } from '../api/productsApi';
import { fetchProducts } from './productsSlice';
import type { RootState } from './store';
import cartReducer, {
  type CartItem,
  addToCart,
  changeQuantity,
  removeFromCart,
  selectCartCount,
  selectCartTotal,
  makeSelectCartQuantity,
  selectCartLines,
} from './cartSlice';

const makeProduct = (id: number, price: number): Product => ({
  id,
  title: `Product ${id}`,
  price,
  description: 'desc',
  category: 'cat',
  image: 'img',
  rating: { rate: 4, count: 10 },
});

const line = (productId: number, quantity: number): CartItem => ({ productId, quantity });

const makeState = (cart: CartItem[], products: Product[]): RootState =>
  ({
    cart: { items: cart },
    products: { items: products, status: 'success', error: null },
  }) satisfies RootState;

const productA = makeProduct(1, 10);
const productB = makeProduct(2, 100);

describe('cartReducer — addToCart', () => {
  it('appends a new line with quantity 1 at the end', () => {
    const state = { items: [line(2, 3)] };
    const next = cartReducer(state, addToCart(7));
    expect(next.items).toEqual([line(2, 3), line(7, 1)]);
  });

  it('increments an existing line in place, keeping the order', () => {
    const state = { items: [line(2, 3), line(7, 1)] };
    const next = cartReducer(state, addToCart(2));
    expect(next.items).toEqual([line(2, 4), line(7, 1)]);
  });
});

describe('cartReducer — changeQuantity', () => {
  it('applies the delta to the matching line only', () => {
    const state = { items: [line(2, 3), line(7, 1)] };
    const next = cartReducer(state, changeQuantity({ productId: 7, delta: 2 }));
    expect(next.items).toEqual([line(2, 3), line(7, 3)]);
  });

  it('is a same-reference no-op for an unknown productId', () => {
    const state = { items: [line(2, 1)] };
    const next = cartReducer(state, changeQuantity({ productId: 999, delta: 5 }));
    expect(next).toBe(state);
  });
});

describe('cartReducer — contract: quantity never goes below 1', () => {
  it('ignores a delta that would drive quantity to 0', () => {
    const state = { items: [line(2, 1)] };
    const next = cartReducer(state, changeQuantity({ productId: 2, delta: -1 }));
    expect(next).toBe(state);
  });

  it('ignores any delta that would drive quantity below 1', () => {
    const state = { items: [line(2, 3)] };
    const next = cartReducer(state, changeQuantity({ productId: 2, delta: -7 }));
    expect(next).toBe(state);
  });

  it('count and total stay untouched when the contract is violated from outside', () => {
    const state = makeState([line(2, 3)], [makeProduct(2, 100)]);
    const next = cartReducer(state.cart, changeQuantity({ productId: 2, delta: -7 }));
    const after = { ...state, cart: next };
    expect(selectCartCount(after)).toBe(3);
    expect(selectCartTotal(after)).toBe(300);
  });
});

describe('cartReducer — removeFromCart', () => {
  it('removes the matching line and keeps the rest', () => {
    const state = { items: [line(2, 3), line(7, 1)] };
    const next = cartReducer(state, removeFromCart(2));
    expect(next.items).toEqual([line(7, 1)]);
  });

  it('is a same-reference no-op for an unknown productId', () => {
    const state = { items: [line(2, 1)] };
    const next = cartReducer(state, removeFromCart(999));
    expect(next).toBe(state);
  });
});

describe('selectors', () => {
  it('selectCartCount sums quantities; an empty cart counts as 0', () => {
    expect(selectCartCount(makeState([], []))).toBe(0);
    expect(selectCartCount(makeState([line(2, 3), line(7, 1)], []))).toBe(4);
  });

  it('count is the sum of quantities, not the number of positions', () => {
    expect(selectCartCount(makeState([line(2, 3)], []))).toBe(3);
  });

  it('selectCartTotal returns 0 for an empty cart even without products', () => {
    expect(selectCartTotal(makeState([], []))).toBe(0);
  });

  it('selectCartTotal sums price * quantity over loaded products', () => {
    const state = makeState([line(1, 2), line(2, 1)], [productA, productB]);
    expect(selectCartTotal(state)).toBe(120);
  });

  it('selectCartTotal is null when the cart is non-empty but products are not loaded', () => {
    expect(selectCartTotal(makeState([line(1, 2)], []))).toBeNull();
  });

  it('selectCartTotal never multiplies by a missing price — quantity * undefined is NaN', () => {
    expect(selectCartTotal(makeState([line(999, 2)], [productA]))).toBeNull();
  });
});

describe('makeSelectCartQuantity', () => {
  it('returns the quantity of the given product id', () => {
    const state = makeState([line(2, 3), line(7, 1)], []);
    expect(makeSelectCartQuantity(2)(state)).toBe(3);
    expect(makeSelectCartQuantity(7)(state)).toBe(1);
  });

  it('returns 0 for a product that is not in the cart', () => {
    expect(makeSelectCartQuantity(999)(makeState([line(2, 3)], []))).toBe(0);
  });
});

describe('selectCartLines', () => {
  it('joins cart lines with product data and computes line totals', () => {
    const state = makeState([line(1, 2), line(2, 1)], [productA, productB]);
    expect(selectCartLines(state)).toEqual([
      { productId: 1, quantity: 2, title: 'Product 1', price: 10, lineTotal: 20 },
      { productId: 2, quantity: 1, title: 'Product 2', price: 100, lineTotal: 100 },
    ]);
  });

  it('returns an empty array for an empty cart', () => {
    expect(selectCartLines(makeState([], [productA]))).toEqual([]);
  });

  it('keeps lines with null product fields when products are not loaded', () => {
    expect(selectCartLines(makeState([line(1, 2)], []))).toEqual([
      { productId: 1, quantity: 2, title: null, price: null, lineTotal: null },
    ]);
  });

  it('includes a line with an unknown id as nulls instead of dropping it', () => {
    const lines = selectCartLines(makeState([line(1, 2), line(999, 1)], [productA]));
    expect(lines).toHaveLength(2);
    expect(lines[1]).toEqual({
      productId: 999,
      quantity: 1,
      title: null,
      price: null,
      lineTotal: null,
    });
  });

  it('returns the same array reference while inputs are unchanged (memoization)', () => {
    const state = makeState([line(1, 2)], [productA]);
    expect(selectCartLines(state)).toBe(selectCartLines(state));
  });
});

describe('cartReducer — cleanup when the catalog arrives', () => {
  it('drops lines with ids missing from the fetched catalog', () => {
    const state = { items: [line(999, 1), line(1, 2), line(2, 1)] };
    const next = cartReducer(state, fetchProducts.fulfilled([productA, productB], 'request'));
    expect(next.items).toEqual([line(1, 2), line(2, 1)]);
  });

  it('keeps the cart intact when every id exists in the catalog', () => {
    const state = { items: [line(1, 2)] };
    const next = cartReducer(state, fetchProducts.fulfilled([productA], 'request'));
    expect(next.items).toEqual([line(1, 2)]);
  });
});
