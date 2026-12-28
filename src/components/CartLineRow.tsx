import { removeFromCart, type CartLine } from '../store/cartSlice';
import { useAppDispatch } from '../store/hooks';
import { formatPrice } from '../utils/formatPrice';
import { QuantityStepper } from './QuantityStepper';

interface CartLineRowProps {
  line: CartLine;
}

export const CartLineRow = ({ line }: CartLineRowProps) => {
  const dispatch = useAppDispatch();
  const fallbackTitle = `#${line.productId}`;

  return (
    <li className="cart-line">
      <span className="cart-line__title">{line.title ?? fallbackTitle}</span>
      <span className="cart-line__price">
        {line.price === null ? '—' : formatPrice(line.price)}
      </span>
      <QuantityStepper
        productId={line.productId}
        quantity={line.quantity}
        itemTitle={line.title ?? fallbackTitle}
      />
      <span className="cart-line__total">
        {line.lineTotal === null ? '—' : formatPrice(line.lineTotal)}
      </span>
      <button
        type="button"
        className="cart-line__remove"
        onClick={() => dispatch(removeFromCart(line.productId))}
        aria-label={`Remove ${line.title ?? fallbackTitle} from cart`}
      >
        Удалить
      </button>
    </li>
  );
};
