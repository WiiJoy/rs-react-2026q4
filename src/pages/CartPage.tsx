import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CartLineRow } from '../components/CartLineRow';
import { selectCartLines, selectCartTotal } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchProducts, selectProductsError, selectProductsStatus } from '../store/productsSlice';
import { useBootstrapProducts } from '../store/useBootstrapProducts';
import { formatPrice } from '../utils/formatPrice';

export const CartPage = () => {
  useBootstrapProducts();
  const dispatch = useAppDispatch();
  const lines = useAppSelector(selectCartLines);
  const total = useAppSelector(selectCartTotal);
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);

  let content: ReactNode;
  if (lines.length === 0) {
    content = (
      <>
        <p>Корзина пуста.</p>
        <Link to="/">К товарам</Link>
      </>
    );
  } else if (status === 'error') {
    content = (
      <>
        <p role="alert">{error ?? 'Something went wrong'}</p>
        <button type="button" onClick={() => dispatch(fetchProducts())}>
          Retry
        </button>
      </>
    );
  } else if (status === 'success') {
    content = (
      <>
        <ul className="cart-lines">
          {lines.map((line) => (
            <CartLineRow key={line.productId} line={line} />
          ))}
        </ul>
        <p className="cart-total">Итого: {total === null ? '—' : formatPrice(total)}</p>
      </>
    );
  } else {
    content = <output>Loading…</output>;
  }

  return (
    <section className="cart-page">
      <h2>Корзина</h2>
      {content}
    </section>
  );
};
