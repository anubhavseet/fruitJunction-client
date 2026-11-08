import { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { GET_PRODUCT, GET_PRODUCTS } from '../lib/graphql/queries';
import { useCart } from '../context/CartContext';
import { PRODUCTS_CATALOG } from '../data/productsCatalog';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
  ShoppingBag,
  Zap,
  Star,
  ChevronRight,
  ShieldCheck,
  Truck,
  Leaf,
  Sparkles,
  Plus,
  Minus,
  Check,
  Calendar,
  Heart,
  CheckCircle2,
} from 'lucide-react';
import './ProductDetailsPage.css';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, loading: cartLoading } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('one-time'); // 'one-time', 'weekly', 'monthly'

  // Fetch product from GraphQL
  const { data, loading: productLoading } = useQuery(GET_PRODUCT, {
    variables: { id: id ? id.toString() : '1' },
    fetchPolicy: 'cache-and-network',
  });

  // Fetch all products for related items
  const { data: allProductsData } = useQuery(GET_PRODUCTS);

  // Match with rich PRODUCTS_CATALOG
  const catalogProduct = PRODUCTS_CATALOG.find(
    (p) => p.id.toString() === id?.toString()
  ) || PRODUCTS_CATALOG[0];

  const product = useMemo(() => {
    if (data?.product) {
      return {
        ...catalogProduct,
        ...data.product,
        imageUrl: data.product.imageUrl || catalogProduct.imageUrl,
        category: catalogProduct.category || data.product.category,
      };
    }
    return catalogProduct;
  }, [data, catalogProduct]);

  const allProducts = allProductsData?.products && allProductsData.products.length > 0
    ? allProductsData.products
    : PRODUCTS_CATALOG;

  // Filter related products (same category, excluding current product)
  const relatedProducts = allProducts
    .filter((p) => p.category === product.category && p.id.toString() !== product.id.toString())
    .slice(0, 4);

  const effectivePrice = product.salePrice ?? product.price;
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;

  const handleAddToCart = async () => {
    const success = await addToCart(product.id, quantity, product);
    if (success) {
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 2500);
    }
  };

  const handleBuyNow = async () => {
    // Add to cart without restriction and redirect to checkout (filling user details & payment)
    const success = await addToCart(product.id, quantity, product);
    if (success) {
      navigate('/checkout');
    }
  };

  return (
    <div className="product-details-page-wrapper">
      <Header />

      <main className="product-details-main">
        {/* Breadcrumb matching Document Spec: HOME > CATEGORY > PRODUCT NAME */}
        <nav className="details-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">HOME</Link>
          <ChevronRight size={14} />
          <Link to={`/menu?category=${encodeURIComponent(product.category)}`}>
            {product.category.toUpperCase()}
          </Link>
          <ChevronRight size={14} />
          <span className="breadcrumb-active">{product.name.toUpperCase()}</span>
        </nav>

        {/* 2-Column Product Layout */}
        <div className="product-details-grid">
          {/* Left: Product Image Box */}
          <div className="details-image-card">
            <div className="details-badges-row">
              <span className="badge-instock">
                {product.inStock ? '● IN STOCK' : '○ OUT OF STOCK'}
              </span>
              {hasDiscount && (
                <span className="badge-discount-lg">{discountPercent}% OFF</span>
              )}
            </div>

            <div className="details-image-display">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="details-main-img"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = '<span style="font-size: 6rem">🍊</span>';
                  }}
                />
              ) : (
                <span style={{ fontSize: '6rem' }}>🥗</span>
              )}
            </div>

            {/* Freshness & Trust Badges (Updated: Fast delivered in Kolkata) */}
            <div className="freshness-perks-row">
              <div className="freshness-perk-box">
                <Leaf size={20} color="#16a34a" />
                <strong>100% Organic</strong>
                <span>Direct from farms</span>
              </div>
              <div className="freshness-perk-box">
                <Truck size={20} color="#ea580c" />
                <strong>Fast Delivery</strong>
                <span>Fast delivered in kolkata</span>
              </div>
              <div className="freshness-perk-box">
                <ShieldCheck size={20} color="#3b82f6" />
                <strong>Hygienic</strong>
                <span>Triple ozonated wash</span>
              </div>
            </div>
          </div>

          {/* Right: Information & Actions */}
          <div className="details-info-col">
            <span className="details-category-pill">{product.category}</span>
            <h1 className="details-title">{product.name}</h1>

            <div className="details-rating-row">
              <span className="star-rating">
                <Star size={16} fill="#f59e0b" /> 4.9
              </span>
              <span className="review-count-text">• 140+ verified customer reviews</span>
            </div>

            {/* Pricing Box */}
            <div className="details-price-box">
              <span className="details-current-price">₹{effectivePrice}</span>
              {hasDiscount && (
                <>
                  <span className="details-original-price">₹{product.price}</span>
                  <span className="details-savings-badge">
                    Save ₹{product.price - product.salePrice}
                  </span>
                </>
              )}
            </div>

            {/* Short Tagline / Health Highlight */}
            <p className="details-tagline">
              A powerful handcrafted blend for natural vitality and wellness.
              <br />
              <strong>No sugar • No preservatives • Weekly & Monthly Subscriptions Available</strong>
            </p>

            {/* Description */}
            <p className="details-desc-text">
              {product.detailedDescription || product.description}
            </p>

            {/* Nutrition & Health Highlights */}
            <div className="nutrition-tags-grid">
              <span className="nutrition-tag">
                <Sparkles size={14} color="#f59e0b" /> High Fiber
              </span>
              <span className="nutrition-tag">
                <Leaf size={14} color="#16a34a" /> Zero Added Sugar
              </span>
              <span className="nutrition-tag">
                <ShieldCheck size={14} color="#3b82f6" /> Immunity Booster
              </span>
              <span className="nutrition-tag">
                <Zap size={14} color="#dc2626" /> Rich Antioxidants
              </span>
            </div>

            {/* Quantity Selector & Actions (Capped at 20 max) */}
            <div className="details-action-section">
              <div className="details-qty-row">
                <span style={{ fontWeight: '700', fontSize: '0.95rem', color: '#1e293b' }}>
                  Quantity:
                </span>
                <div className="details-qty-picker">
                  <button
                    type="button"
                    className="details-qty-btn"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="details-qty-num">{quantity}</span>
                  <button
                    type="button"
                    className="details-qty-btn"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    disabled={quantity >= 20}
                    aria-label="Increase"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <span style={{ fontSize: '0.9rem', color: '#64748b' }}>
                  Subtotal: <strong>₹{(effectivePrice * quantity).toFixed(2)}</strong>
                </span>
              </div>

              <div className="details-buttons-stack">
                <button
                  type="button"
                  className="btn-details-add-cart"
                  onClick={handleAddToCart}
                  disabled={cartLoading || !product.inStock}
                >
                  {addedSuccess ? (
                    <>
                      <Check size={18} />
                      <span>Added to Cart!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={18} />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn-details-buy-now"
                  onClick={handleBuyNow}
                  disabled={cartLoading || !product.inStock}
                >
                  <Zap size={18} />
                  <span>Buy Now (Instant Checkout)</span>
                </button>
              </div>

              <div style={{ marginTop: '1.25rem', fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>
                CATEGORY: <span style={{ color: '#0f172a', fontWeight: '700' }}>{product.category.toUpperCase()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Info Sections matching Document Image 15 */}
        <div className="spec-info-card">
          <p className="spec-lead-text">
            It contains no added sugar, no salt, no preservatives, and no artificial flavours. Rich in antioxidants, Vitamin C, and essential nutrients, this product helps strengthen immunity, boost natural energy, improve digestion, and keep the body refreshed throughout the day.
          </p>
          <p className="spec-sub-text">
            Ideal for daily wellness, morning detox, or immunity support.
          </p>
          <div className="spec-tags-pills">
            <span>Immunity Boosting</span> • <span>Antioxidant-Rich</span> • <span>Made Fresh Daily</span>
          </div>

          <div className="spec-divider"></div>

          {/* Key Benefits */}
          <div className="spec-section">
            <h2 className="spec-heading">Key Benefits</h2>
            <ul className="spec-bullets">
              {(product.keyBenefits || [
                'Strengthens immunity naturally',
                'Rich in antioxidants & Vitamin C',
                'Boosts energy & overall vitality',
                'Helps detoxify & refresh the body',
                'No sugar, no salt, no preservatives'
              ]).map((benefit, idx) => (
                <li key={idx}>{benefit}</li>
              ))}
            </ul>
          </div>

          <div className="spec-divider"></div>

          {/* Product Details Table / List */}
          <div className="spec-section">
            <h2 className="spec-heading">Product Details</h2>
            <ul className="spec-bullets spec-details-list">
              <li>
                <strong>Quantity:</strong> {product.details?.quantity || (product.category.includes('Juice') || product.category.includes('Drink') ? '300 ML' : '250 Gms')}
              </li>
              <li>
                <strong>Ingredients:</strong> {product.details?.ingredients || (Array.isArray(product.ingredients) ? product.ingredients.join(', ') : product.name)}
              </li>
              <li>
                <strong>Preparation:</strong> {product.details?.preparation || 'Cold-pressed, freshly made upon order'}
              </li>
              <li>
                <strong>Shelf Life:</strong> {product.details?.shelfLife || 'Best consumed on the same day'}
              </li>
              <li>
                <strong>Storage:</strong> {product.details?.storage || 'Keep refrigerated at 4°C - 8°C'}
              </li>
              <li>
                <strong>Delivery:</strong> Fast delivered in kolkata
              </li>
            </ul>
          </div>

          <div className="spec-divider"></div>

          {/* Subscription Options Box */}
          <div className="spec-section spec-subscription-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
              <Calendar size={22} color="#ea580c" />
              <h2 className="spec-heading" style={{ margin: 0 }}>Subscription Options</h2>
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a', margin: '0.5rem 0' }}>
              Weekly & Monthly Subscriptions Available
            </h3>
            <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.6', margin: '0 0 1.25rem 0' }}>
              Enjoy fresh {product.name} delivered regularly to your door to support your daily immunity and wellness routine.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <button
                type="button"
                className={`plan-pill-btn ${selectedPlan === 'weekly' ? 'active' : ''}`}
                onClick={() => setSelectedPlan('weekly')}
              >
                <strong>Weekly Subscription (7 Days)</strong>
                <span>Daily morning delivery • 10% Savings</span>
              </button>

              <button
                type="button"
                className={`plan-pill-btn ${selectedPlan === 'monthly' ? 'active' : ''}`}
                onClick={() => setSelectedPlan('monthly')}
              >
                <strong>Monthly Subscription (30 Days)</strong>
                <span>Free doorstep delivery • 20% Savings</span>
              </button>
            </div>

            <div style={{ marginTop: '1.25rem' }}>
              <button
                type="button"
                className="btn-subscribe-now"
                onClick={handleAddToCart}
              >
                <span>Subscribe {product.name} ({selectedPlan.toUpperCase()})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="related-products-section">
            <h2 className="related-section-title">You Might Also Love</h2>
            <div className="menu-products-grid">
              {relatedProducts.map((item) => (
                <div key={item.id} className="menu-card">
                  <div className="menu-card-image-box">
                    <span className="menu-card-badge-category">{item.category}</span>
                    <Link to={`/product/${item.id}`} style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="menu-card-img"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = '<span class="menu-card-fallback-icon">🥗</span>';
                          }}
                        />
                      ) : (
                        <span className="menu-card-fallback-icon">🍊</span>
                      )}
                    </Link>
                  </div>
                  <div className="menu-card-body">
                    <h3 className="menu-card-title">
                      <Link to={`/product/${item.id}`}>{item.name}</Link>
                    </h3>
                    <p className="menu-card-desc">{item.description}</p>
                    <div className="menu-card-price-row">
                      <span className="menu-card-sale-price">₹{item.salePrice || item.price}</span>
                      {item.salePrice && item.salePrice < item.price && (
                        <span className="menu-card-regular-price">₹{item.price}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
