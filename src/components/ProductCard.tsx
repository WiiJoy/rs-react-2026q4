import { useMemo } from 'react';
import { addToCart, makeSelectCartQuantity } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { formatPrice } from '../utils/formatPrice';
import { QuantityStepper } from './QuantityStepper';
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
        <QuantityStepper
          productId={product.id}
          quantity={quantityInCart}
          itemTitle={product.title}
        />
      )}
    </li>
  );
};
