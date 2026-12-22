import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { resolveProductImage, handleProductImageError } from '../utils/imageUrl';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import './CartPage.css';

export default function CartPage() {
  const { items, cartCount, totalAmount, updateQuantity, removeFromCart, clearCart, loading } = useCart();
  const navigate = useNavigate();

  const deliveryFee = totalAmount > 299 || totalAmount === 0 ? 0 : 40;
  const finalTotal = totalAmount + deliveryFee;

  const subtotalBeforeDiscount = items.reduce(
    (sum, item) => sum + Number(item.product?.price || item.price || 0) * item.quantity,
    0,
  );
  const totalSavings = Math.max(0, subtotalBeforeDiscount - totalAmount);

  return (
    <div className="cart-page-wrapper">
      <Header />

      <main className="cart-main-content">
        <div className="cart-header-section">
          <h1 className="cart-title">
            <ShoppingBag size={28} color="#ea580c" /> Your cart
          </h1>
          <p className="cart-subtitle">
            {cartCount > 0
              ? `${cartCount} ${cartCount === 1 ? 'item' : 'items'} ready for fresh Kolkata delivery`
              : 'Your cart is currently empty'}
          </p>
        </div>

        {loading && items.length === 0 ? (
          <div className="cart-loading-state">
            <div className="cart-spinner" />
            <p>Loading your cart...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-cart-card">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>
              Add fresh fruit bowls, protein salads, or cold-pressed juices to start your order.
            </p>
            <Link to="/menu" className="btn-shop-now">
              <span>Browse fresh menu</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="cart-layout-grid">
            <div className="cart-items-column">
              <div className="cart-items-header-bar">
                <span className="cart-items-count-text">Items ({items.length})</span>
                <button
                  type="button"
                  className="btn-clear-cart-text"
                  onClick={clearCart}
                  disabled={loading}
                >
                  <Trash2 size={15} />
                  <span>Clear all</span>
                </button>
              </div>

              {items.map((item) => {
                const rawImg = item.product?.imageUrl;
                const imgSrc = resolveProductImage(rawImg);

                return (
                  <div key={item.id} className="cart-item-card">
                    <div className="cart-item-img-box">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={item.product.name}
                          className="cart-item-img"
                          onError={(e) => handleProductImageError(e, rawImg)}
                        />
                      ) : (
                        <span className="cart-item-fallback-icon">🥗</span>
                      )}
                    </div>

                    <div className="cart-item-details">
                      <p className="cart-item-category">{item.product?.category || 'Fresh'}</p>
                      <h3 className="cart-item-name">{item.product?.name || 'Product'}</h3>
                      <p className="cart-item-unit-price">₹{item.price} each</p>
                    </div>

                    <div className="cart-qty-control">
                      <button
                        type="button"
                        className="qty-btn"
                        disabled={loading || item.quantity <= 1}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={15} />
                      </button>
                      <span className="qty-val">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        disabled={loading || item.quantity >= 20}
                        onClick={() => updateQuantity(item.id, Math.min(20, item.quantity + 1))}
                        aria-label="Increase quantity"
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <div className="cart-item-subtotal-box">
                      <div className="cart-item-subtotal">
                        ₹{Number(item.subtotal ?? Number(item.price) * item.quantity ?? 0).toFixed(2)}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-remove-item"
                      onClick={() => removeFromCart(item.id)}
                      disabled={loading}
                      aria-label={`Remove ${item.product?.name || 'item'}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="cart-summary-column">
              <div className="cart-summary-card">
                <h2 className="summary-title">Order summary</h2>

                <div className="summary-row">
                  <span>Subtotal (MRP)</span>
                  <span>₹{subtotalBeforeDiscount.toFixed(2)}</span>
                </div>

                {totalSavings > 0 && (
                  <div className="summary-row">
                    <span style={{ color: 'var(--leaf-green)', fontWeight: 700 }}>Savings</span>
                    <span style={{ color: 'var(--leaf-green)' }}>-₹{totalSavings.toFixed(2)}</span>
                  </div>
                )}

                <div className="summary-row">
                  <span>Item total</span>
                  <span>₹{Number(totalAmount || 0).toFixed(2)}</span>
                </div>

                <div className="summary-row">
                  <span>Delivery fee</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="free-delivery-badge">FREE</span>
                    ) : (
                      `₹${deliveryFee}`
                    )}
                  </span>
                </div>

                {deliveryFee > 0 && (
                  <p className="free-delivery-tip">
                    Add ₹{(300 - Number(totalAmount || 0)).toFixed(0)} more for free delivery.
                  </p>
                )}

                <div className="summary-divider" />

                <div className="summary-total-row">
                  <span className="total-label">Total to pay</span>
                  <span className="total-amount-val">₹{Number(finalTotal || 0).toFixed(2)}</span>
                </div>

                <button
                  type="button"
                  className="btn-proceed-checkout"
                  onClick={() => navigate('/checkout')}
                >
                  <span>Proceed to checkout</span>
                  <ArrowRight size={18} />
                </button>

                <div className="cart-perks">
                  <div className="perk-item">
                    <Truck size={16} color="#ea580c" />
                    <span>Same-day delivery across Kolkata</span>
                  </div>
                  <div className="perk-item">
                    <ShieldCheck size={16} color="#15803d" />
                    <span>Secure UPI, cards, or cash on delivery</span>
                  </div>
                  <div className="perk-item">
                    <Sparkles size={16} color="#f59e0b" />
                    <span>100% natural, triple-washed fresh produce</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {items.length > 0 && (
        <div className="mobile-sticky-cta">
          <div className="mobile-sticky-total">
            <span>Total to pay</span>
            <strong>₹{Number(finalTotal || 0).toFixed(0)}</strong>
          </div>
          <button
            type="button"
            className="btn-proceed-checkout"
            onClick={() => navigate('/checkout')}
          >
            <span>Checkout</span>
            <ArrowRight size={17} />
          </button>
        </div>
      )}

      <Footer />
    </div>
  );
}
