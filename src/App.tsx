import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './store/store';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { fetchProducts, selectProducts, selectProductsStatus } from './store/productsSlice';

function ProductsProbe() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectProductsStatus);
  const items = useAppSelector(selectProducts);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  return (
    <main>
      <h1>Mini-shop</h1>
      <p>products status: {status}</p>
      <p>items loaded: {items.length}</p>
    </main>
  );
}

export function App() {
  return (
    <Provider store={store}>
      <ProductsProbe />
    </Provider>
  );
}
