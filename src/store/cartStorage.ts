import type { CartItem, CartState } from './cartSlice';

export const CART_STORAGE_KEY = 'cart';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isCartItem = (value: unknown): value is CartItem =>
  isRecord(value) &&
  typeof value.productId === 'number' &&
  Number.isInteger(value.productId) &&
  typeof value.quantity === 'number' &&
  Number.isInteger(value.quantity) &&
  value.quantity >= 1;

export const loadCartState = (): CartState => {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === null) return { items: [] };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { items: [] };
    const items = parsed.filter((item): item is CartItem => isCartItem(item));
    return { items };
  } catch {
    return { items: [] };
  }
};

export const saveCartState = (cart: CartState): void => {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart.items));
  } catch {
    // unavailable storage — the cart just won't survive a reload
  }
};
