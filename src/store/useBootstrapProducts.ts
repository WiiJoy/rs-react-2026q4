import { useEffect } from 'react';
import { fetchProducts, selectProductsStatus } from './productsSlice';
import { useAppDispatch, useAppSelector } from './hooks';

export const useBootstrapProducts = (): void => {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectProductsStatus);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts());
    }
  }, [dispatch, status]);
};
