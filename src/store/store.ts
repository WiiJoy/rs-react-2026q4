import { configureStore, type StateFromReducersMapObject } from '@reduxjs/toolkit';
import { createCartPersistenceMiddleware } from './cartPersistence';
import { loadCartState } from './cartStorage';
import cartReducer from './cartSlice';
import productsReducer from './productsSlice';

const reducers = {
  products: productsReducer,
  cart: cartReducer,
};

export type RootState = StateFromReducersMapObject<typeof reducers>;

export const makeStore = () => {
  const cartPersistenceMiddleware = createCartPersistenceMiddleware();
  return configureStore({
    reducer: reducers,
    preloadedState: { cart: loadCartState() },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(cartPersistenceMiddleware.middleware),
  });
};

export const store = makeStore();

export type AppDispatch = typeof store.dispatch;
