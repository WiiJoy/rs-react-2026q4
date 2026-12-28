import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { addToCart, changeQuantity, removeFromCart } from './cartSlice';
import { saveCartState } from './cartStorage';
import type { RootState } from './store';

export const createCartPersistenceMiddleware = () => {
  const middleware = createListenerMiddleware<RootState>();

  middleware.startListening({
    matcher: isAnyOf(addToCart, changeQuantity, removeFromCart),
    effect: (_, listenerApi) => {
      const { cart } = listenerApi.getState();
      if (cart.items === listenerApi.getOriginalState().cart.items) return;
      saveCartState(cart);
    },
  });

  return middleware;
};
