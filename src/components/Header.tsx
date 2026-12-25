import { NavLink } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import { selectCartCount, selectCartTotal } from '../store/cartSlice';
import { formatPrice } from '../utils/formatPrice';

const navLinkClass = ({ isActive }: { isActive: boolean }): string =>
  isActive ? 'nav-link nav-link--active' : 'nav-link';

export const Header = () => {
  const count = useAppSelector(selectCartCount);
  const total = useAppSelector(selectCartTotal);
  const totalText = total === null ? '—' : formatPrice(total);

  return (
    <header className="app-header">
      <h1 className="app-title">Mini-shop</h1>
      <nav className="app-nav">
        <NavLink to="/" end className={navLinkClass}>
          Товары
        </NavLink>
        <NavLink to="/cart" className={navLinkClass}>
          Корзина{' '}
          <span className="cart-badge">
            {count} · {totalText}
          </span>
        </NavLink>
      </nav>
    </header>
  );
};
