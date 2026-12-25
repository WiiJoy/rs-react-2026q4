import { useMemo } from 'react';
import { addToCart, changeQuantity, makeSelectCartQuantity } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { formatPrice } from '../utils/formatPrice';
import type { Product } from '../api/productsApi';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  const dispatch = useAppDispatch();
  const selectQuantity = useMemo(() => makeSelectCartQuantity(product.id), [product.id]);
  const quantityInCart = useAppSelector(selectQuantity);

  return (
    <li className="product-card">
      <img className="product-card__image" src={product.image} alt={product.title} loading="lazy" />
      <h3 className="product-card__title">{product.title}</h3>
      <p className="product-card__price">{formatPrice(product.price)}</p>
      {quantityInCart === 0 ? (
        <button
          type="button"
          className="product-card__add"
          onClick={() => dispatch(addToCart(product.id))}
        >
          Add to cart
        </button>
      ) : (
        <div className="stepper">
          <button
            type="button"
            className="stepper__button"
            onClick={() => dispatch(changeQuantity({ productId: product.id, delta: -1 }))}
            disabled={quantityInCart === 1}
            aria-label={`Decrease quantity of ${product.title}`}
          >
            −
          </button>
          <span className="stepper__value">{quantityInCart}</span>
          <button
            type="button"
            className="stepper__button"
            onClick={() => dispatch(changeQuantity({ productId: product.id, delta: 1 }))}
            aria-label={`Increase quantity of ${product.title}`}
          >
            +
          </button>
        </div>
      )}
    </li>
  );
};
