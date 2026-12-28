import { changeQuantity } from '../store/cartSlice';
import { useAppDispatch } from '../store/hooks';

interface QuantityStepperProps {
  productId: number;
  quantity: number;
  itemTitle: string;
}

export const QuantityStepper = ({ productId, quantity, itemTitle }: QuantityStepperProps) => {
  const dispatch = useAppDispatch();

  return (
    <div className="stepper">
      <button
        type="button"
        className="stepper__button"
        onClick={() => dispatch(changeQuantity({ productId, delta: -1 }))}
        disabled={quantity === 1}
        aria-label={`Decrease quantity of ${itemTitle}`}
      >
        −
      </button>
      <span className="stepper__value">{quantity}</span>
      <button
        type="button"
        className="stepper__button"
        onClick={() => dispatch(changeQuantity({ productId, delta: 1 }))}
        aria-label={`Increase quantity of ${itemTitle}`}
      >
        +
      </button>
    </div>
  );
};
