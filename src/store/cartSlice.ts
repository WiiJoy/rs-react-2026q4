import { createSlice, createSelector, type PayloadAction } from '@reduxjs/toolkit';
import { fetchProducts, selectProducts } from './productsSlice';
import type { RootState } from './store';

export interface CartItem {
  productId: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<number>) {
      const line = state.items.find((item) => item.productId === action.payload);
      if (line) {
        line.quantity += 1;
        return;
      }
      state.items.push({ productId: action.payload, quantity: 1 });
    },
    changeQuantity(state, action: PayloadAction<{ productId: number; delta: number }>) {
      const line = state.items.find((item) => item.productId === action.payload.productId);
      if (!line) return;
      const next = line.quantity + action.payload.delta;
      if (next < 1) return;
      line.quantity = next;
    },
    removeFromCart(state, action: PayloadAction<number>) {
      const index = state.items.findIndex((item) => item.productId === action.payload);
      if (index === -1) return;
      state.items.splice(index, 1);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchProducts.fulfilled, (state, action) => {
      const knownIds = new Set(action.payload.map((product) => product.id));
      state.items = state.items.filter((item) => knownIds.has(item.productId));
    });
  },
});

export const { addToCart, changeQuantity, removeFromCart } = cartSlice.actions;

export const selectCartItems = (state: RootState): CartItem[] => state.cart.items;

export const selectCartCount = (state: RootState): number =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectCartTotal = (state: RootState): number | null => {
  const { items } = state.cart;
  if (items.length === 0) return 0;
  let total = 0;
  for (const item of items) {
    const product = state.products.items.find((entry) => entry.id === item.productId);
    if (!product) return null;
    total += product.price * item.quantity;
  }
  return total;
};

export interface CartLine {
  productId: number;
  quantity: number;
  title: string | null;
  price: number | null;
  lineTotal: number | null;
}

export const selectCartLines = createSelector(
  [selectCartItems, selectProducts],
  (cartItems, products): CartLine[] =>
    cartItems.map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      return {
        productId: item.productId,
        quantity: item.quantity,
        title: product?.title ?? null,
        price: product?.price ?? null,
        lineTotal: product === undefined ? null : product.price * item.quantity,
      };
    }),
);

export const makeSelectCartQuantity =
  (productId: number) =>
  (state: RootState): number =>
    state.cart.items.find((item) => item.productId === productId)?.quantity ?? 0;

export default cartSlice.reducer;
