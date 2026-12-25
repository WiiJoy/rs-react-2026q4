import { ProductCard } from '../components/ProductCard';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchProducts,
  selectProducts,
  selectProductsError,
  selectProductsStatus,
} from '../store/productsSlice';
import { useBootstrapProducts } from '../store/useBootstrapProducts';

export const ProductsPage = () => {
  useBootstrapProducts();
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectProducts);
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);

  if (status === 'error') {
    return (
      <section className="products-zone">
        <p role="alert">{error ?? 'Something went wrong'}</p>
        <button type="button" onClick={() => dispatch(fetchProducts())}>
          Retry
        </button>
      </section>
    );
  }

  if (status !== 'success') {
    return (
      <section className="products-zone">
        <output>Loading…</output>
      </section>
    );
  }

  return (
    <section className="products-zone">
      {products.length === 0 ? (
        <p>Catalog is empty.</p>
      ) : (
        <ul className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}
    </section>
  );
};
