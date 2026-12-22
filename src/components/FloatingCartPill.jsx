import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function FloatingCartPill() {
  const { cartCount, totalAmount } = useCart();
  const { pathname } = useLocation();

  // Only show floating quick-commerce cart pill on browse screens
  const visibleRoute = pathname === '/' || pathname === '/menu';
  if (!visibleRoute || cartCount <= 0) return null;

  return (
    <div className="fj-floating-cart-wrap">
      <Link to="/cart" className="fj-floating-cart-pill" aria-label={`View cart: ${cartCount} items, ₹${Number(totalAmount || 0).toFixed(0)}`}>
        <div className="fj-fcp-left">
          <span className="fj-fcp-badge">{cartCount > 99 ? '99+' : cartCount}</span>
          <span className="fj-fcp-meta">
            {cartCount} {cartCount === 1 ? 'item' : 'items'} · ₹{Number(totalAmount || 0).toFixed(0)}
          </span>
        </div>
        <span className="fj-fcp-cta">
          <span>Checkout</span>
          <ArrowRight size={16} />
        </span>
      </Link>
    </div>
  );
}
