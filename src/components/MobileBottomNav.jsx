import { Link, useLocation } from 'react-router-dom';
import { Home, UtensilsCrossed, Calendar, ShoppingBag, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './MobileBottomNav.css';

export default function MobileBottomNav() {
  const location = useLocation();
  const { cartCount } = useCart();
  const { isAuthenticated } = useAuth();

  // Hide on focused workflows so their own sticky bottom bar owns the bottom edge
  const path = location.pathname;
  if (
    path.startsWith('/admin') ||
    path === '/checkout' ||
    path === '/login' ||
    path === '/register' ||
    path.startsWith('/product/') ||
    path.startsWith('/subscribe/')
  ) {
    return null;
  }

  const isHome = path === '/';
  const isMenu = path.startsWith('/menu');
  const isPlans = path.startsWith('/plans');
  const isCart = path === '/cart';
  const isAccount = path.startsWith('/dashboard');

  return (
    <nav className="mobile-bottom-nav" aria-label="Primary mobile navigation">
      <Link
        to="/"
        aria-current={isHome ? 'page' : undefined}
        className={`mbn-item ${isHome ? 'active' : ''}`}
        onClick={() => {
          if (isHome) window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <span className="mbn-icon-wrap">
          <Home size={20} strokeWidth={isHome ? 2.5 : 2} />
        </span>
        <span className="mbn-label">Home</span>
      </Link>

      <Link
        to="/menu"
        aria-current={isMenu ? 'page' : undefined}
        className={`mbn-item ${isMenu ? 'active' : ''}`}
      >
        <span className="mbn-icon-wrap">
          <UtensilsCrossed size={20} strokeWidth={isMenu ? 2.5 : 2} />
        </span>
        <span className="mbn-label">Menu</span>
      </Link>

      <Link
        to="/plans"
        aria-current={isPlans ? 'page' : undefined}
        className={`mbn-item ${isPlans ? 'active' : ''}`}
      >
        <span className="mbn-icon-wrap">
          <Calendar size={20} strokeWidth={isPlans ? 2.5 : 2} />
        </span>
        <span className="mbn-label">Plans</span>
      </Link>

      <Link
        to="/cart"
        aria-current={isCart ? 'page' : undefined}
        className={`mbn-item ${isCart ? 'active' : ''}`}
      >
        <span className="mbn-icon-wrap">
          <ShoppingBag size={20} strokeWidth={isCart ? 2.5 : 2} />
          {cartCount > 0 && (
            <span className="mbn-badge" key={cartCount}>
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          )}
        </span>
        <span className="mbn-label">Cart</span>
      </Link>

      <Link
        to={isAuthenticated ? '/dashboard' : '/login'}
        aria-current={isAccount ? 'page' : undefined}
        className={`mbn-item ${isAccount ? 'active' : ''}`}
      >
        <span className="mbn-icon-wrap">
          <User size={20} strokeWidth={isAccount ? 2.5 : 2} />
        </span>
        <span className="mbn-label">{isAuthenticated ? 'Account' : 'Account'}</span>
      </Link>
    </nav>
  );
}
