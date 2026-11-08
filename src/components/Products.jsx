import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { useBackground } from '../context/BackgroundContext';
import { useCart } from '../context/CartContext';
import { PRODUCTS_CATALOG } from '../data/productsCatalog';
import { Info, X, ShoppingBag, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

const Products = () => {
  const navigate = useNavigate();
  const [offersRef, offersVisible] = useScrollAnimation({ threshold: 0.1, once: true });
  const [popularRef, popularVisible] = useScrollAnimation({ threshold: 0.1, once: true });
  const { currentBackground } = useBackground();
  const { addToCart, loading } = useCart();

  // More Info modal state
  const [infoProduct, setInfoProduct] = useState(null);

  const handleAddToCart = async (e, product) => {
    e.stopPropagation();
    await addToCart(product.id, 1, product);
  };

  const handleOpenMoreInfo = (e, product) => {
    e.stopPropagation();
    // Lookup full details from catalog
    const full = PRODUCTS_CATALOG.find((p) => p.id === product.id) || product;
    setInfoProduct(full);
  };

  // Special offers mapped with full catalog details
  const specialOffers = [
    PRODUCTS_CATALOG.find((p) => p.id === 1) || {
      id: 1,
      name: 'Cream Chia Paneer Salad',
      price: 249,
      salePrice: 199,
      category: 'Healthy Salads',
      imageUrl: '/images/products/paneer_salad.png',
      onSale: true,
      mixedFruitsAndJuice: 'Fresh Paneer cubes, organic Chia seeds, crisp diced Bell Peppers & Cucumbers with zesty Lemon juice dressing.',
    },
    PRODUCTS_CATALOG.find((p) => p.id === 2) || {
      id: 2,
      name: 'High Protein Rajma Salad (250 Gms)',
      price: 349,
      salePrice: 289,
      category: 'Healthy Salads',
      imageUrl: '/images/products/paneer_salad.png',
      onSale: true,
      mixedFruitsAndJuice: 'Slow-cooked Red Kidney Beans, steamed Sweet Corn, diced Onions & Capsicum infused with fresh Lemon dressing.',
    },
    PRODUCTS_CATALOG.find((p) => p.id === 3) || {
      id: 3,
      name: 'Lettuce Paprika Paneer Salad',
      price: 499,
      salePrice: 349,
      category: 'Healthy Salads',
      imageUrl: '/images/products/paneer_salad.png',
      onSale: true,
      mixedFruitsAndJuice: 'Marinated Paprika Paneer, Iceberg Lettuce, Black Olives, Cucumber slices with Lemon Vinaigrette.',
    },
    PRODUCTS_CATALOG.find((p) => p.id === 4) || {
      id: 4,
      name: 'Paneer Protein Salad Classic',
      price: 239,
      salePrice: 189,
      category: 'Healthy Salads',
      imageUrl: '/images/products/paneer_salad.png',
      onSale: true,
      mixedFruitsAndJuice: 'Fresh Malai Paneer cubes, juicy Tomatoes, crisp Cucumbers tossed with fresh Mint & Lemon juice.',
    },
  ];

  // Popular products mapped with full catalog details
  const popularProducts = [
    PRODUCTS_CATALOG.find((p) => p.id === 5) || {
      id: 5,
      name: 'Creamy Fruit Bowl Deluxe',
      price: 299,
      salePrice: 249,
      category: 'Fresh Fruit Bowls',
      imageUrl: '/images/products/creamy_fruit_bowl.png',
      mixedFruitsAndJuice: 'Mixed Fresh Fruits: Apple, Mango, Kiwi, Pomegranate, Banana blended with light Honey-Yogurt.',
    },
    PRODUCTS_CATALOG.find((p) => p.id === 9) || {
      id: 9,
      name: 'Loki Mint Detox Juice – 300 ML',
      price: 129,
      salePrice: 99,
      category: 'Detox & Wellness Drinks',
      imageUrl: '/images/products/green_detox_juice.png',
      mixedFruitsAndJuice: 'Cold-Pressed Juices: Bottle Gourd (Lauki), Fresh Mint extract, Ginger root juice & Lemon juice.',
    },
    PRODUCTS_CATALOG.find((p) => p.id === 13) || {
      id: 13,
      name: 'Pure Cold Pressed Orange Juice',
      price: 149,
      salePrice: 129,
      category: 'Fresh & Healthy Juices',
      imageUrl: '/images/products/orange_juice.png',
      mixedFruitsAndJuice: '100% Pure Nagpur Orange juice cold-pressed with natural citrus pulp.',
    },
    PRODUCTS_CATALOG.find((p) => p.id === 10) || {
      id: 10,
      name: 'Amla Anar Detox Juice – 300 ML',
      price: 149,
      salePrice: 129,
      category: 'Detox & Wellness Drinks',
      imageUrl: '/images/products/green_detox_juice.png',
      mixedFruitsAndJuice: 'Fresh Cold-Pressed Juices: Pure Indian Amla (Gooseberry) and Ruby Pomegranate (Anar) with Ginger hint.',
    },
  ];

  const ProductCard = ({ product, isSpecialOffer = false, index = 0, isVisible = false }) => {
    const hasDiscount = product.salePrice && product.salePrice < product.price;

    return (
      <div
        className={`product-card ${isSpecialOffer ? 'special-offer' : ''}`}
        onClick={() => navigate(`/product/${product.id}`)}
        style={{ cursor: 'pointer' }}
        title={`Click to view ${product.name} details`}
      >
        {hasDiscount && (
          <span className="sale-badge">SALE</span>
        )}

        <div className="product-image">
          <img
            src={product.imageUrl || product.image}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <div className="product-image-overlay">
            <button
              className="quick-view-btn"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/product/${product.id}`);
              }}
            >
              View Details
            </button>
          </div>
        </div>

        <div className="product-info">
          <h3 className="product-name">
            <span style={{ color: 'inherit', textDecoration: 'none' }}>
              {product.name}
            </span>
          </h3>
          <p className="product-category">{product.category}</p>

          <div className="product-price">
            {hasDiscount ? (
              <>
                <span className="original-price">₹{product.price}</span>
                <span className="sale-price">₹{product.salePrice}</span>
              </>
            ) : (
              <span className="current-price">₹{product.price}</span>
            )}
          </div>

          {/* More Info button */}
          <div style={{ margin: '0.6rem 0' }}>
            <button
              type="button"
              className="btn-more-info"
              onClick={(e) => handleOpenMoreInfo(e, product)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                background: 'rgba(234, 88, 12, 0.08)',
                color: '#ea580c',
                border: '1px solid rgba(234, 88, 12, 0.25)',
                padding: '0.35rem 0.75rem',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                width: '100%',
                justifyContent: 'center'
              }}
            >
              <Info size={14} />
              <span>More Info (Mixed Ingredients)</span>
            </button>
          </div>

          <button
            type="button"
            className="add-to-cart-btn"
            onClick={(e) => handleAddToCart(e, product)}
            disabled={loading}
          >
            <span className="add-to-cart-label">Add to Cart</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="products-section">
      {/* Special Offers */}
      <section
        className="special-offers"
        ref={offersRef}
        style={{
          background: `linear-gradient(135deg, ${currentBackground.colors[0]}dd, ${currentBackground.colors[1]}dd)`,
          transition: 'background 1.5s ease-in-out'
        }}
      >
        <div className="container">
          <div className={`section-header fade-in-up ${offersVisible ? 'animate-on-scroll' : ''}`}>
            <div className="section-title-wrapper">
              <span className="section-label">Limited Time Offers</span>
              <h2 className="section-title animated-title">
                <span className="title-line">Taste the Savings,</span>
                <span className="title-line highlight">Feel the Freshness!</span>
              </h2>
            </div>
            <p className="section-subtitle">
              Click any item to view detailed nutrition, ingredients, and benefits — Add to cart anytime without restriction!
            </p>
          </div>

          <div className="products-grid">
            {specialOffers.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                isSpecialOffer
                index={index}
                isVisible={offersVisible}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Popular Products */}
      <section
        className="popular-products"
        ref={popularRef}
        style={{
          background: `linear-gradient(135deg, ${currentBackground.colors[1]}dd, ${currentBackground.colors[2]}dd)`,
          transition: 'background 1.5s ease-in-out'
        }}
      >
        <div className="container">
          <div className={`section-header fade-in-up ${popularVisible ? 'animate-on-scroll' : ''}`}>
            <div className="section-title-wrapper">
              <span className="section-label">Customer Favorites</span>
              <h2 className="section-title animated-title">
                <span className="title-line">Loved by Many,</span>
                <span className="title-line highlight">Chosen by You!</span>
              </h2>
            </div>
            <p className="section-subtitle">
              Top picks for every day — from fruit bowls to refreshing sips,
              enjoy our best-selling flavors full of freshness and goodness.
            </p>
          </div>

          <div className="products-grid">
            {popularProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                isVisible={popularVisible}
              />
            ))}
          </div>
        </div>
      </section>

      {/* More Info Modal */}
      {infoProduct && (
        <div
          className="more-info-modal-backdrop"
          onClick={() => setInfoProduct(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '1rem'
          }}
        >
          <div
            className="more-info-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '24px',
              maxWidth: '520px',
              width: '100%',
              padding: '2rem',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.25)',
              position: 'relative',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
          >
            {/* Close Button */}
            <button
              onClick={() => setInfoProduct(null)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: '#f1f5f9',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748b'
              }}
              title="Close"
            >
              <X size={20} />
            </button>

            {/* Header info */}
            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginBottom: '1.5rem' }}>
              <img
                src={infoProduct.imageUrl || infoProduct.image}
                alt={infoProduct.name}
                style={{
                  width: '84px',
                  height: '84px',
                  objectFit: 'cover',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0'
                }}
              />
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    background: '#fff7ed',
                    color: '#ea580c',
                    fontSize: '0.75rem',
                    fontWeight: '800',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '6px',
                    textTransform: 'uppercase',
                    marginBottom: '0.35rem'
                  }}
                >
                  {infoProduct.category}
                </span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                  {infoProduct.name}
                </h3>
                <p style={{ margin: '0.25rem 0 0 0', fontWeight: '700', color: '#ea580c', fontSize: '1.1rem' }}>
                  ₹{infoProduct.salePrice || infoProduct.price}
                </p>
              </div>
            </div>

            {/* Mixed Fruits & Ingredients Box */}
            <div
              style={{
                background: '#f8fafc',
                border: '1.5px solid #e2e8f0',
                borderRadius: '16px',
                padding: '1.25rem',
                marginBottom: '1.25rem'
              }}
            >
              <h4
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.95rem',
                  fontWeight: '800',
                  color: '#0f172a',
                  margin: '0 0 0.6rem 0'
                }}
              >
                <Sparkles size={16} color="#ea580c" />
                <span>What's Mixed Inside (Fruits, Juices & Greens)</span>
              </h4>
              <p style={{ fontSize: '0.92rem', color: '#334155', lineHeight: '1.6', margin: 0, fontWeight: '500' }}>
                {infoProduct.mixedFruitsAndJuice ||
                  (Array.isArray(infoProduct.ingredients) ? infoProduct.ingredients.join(', ') : infoProduct.description)}
              </p>
            </div>

            {/* Detailed ingredients list if available */}
            {infoProduct.ingredients && Array.isArray(infoProduct.ingredients) && (
              <div style={{ marginBottom: '1.25rem' }}>
                <h5 style={{ fontSize: '0.88rem', fontWeight: '700', color: '#475569', marginBottom: '0.5rem' }}>
                  Fresh Ingredients Breakdown:
                </h5>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {infoProduct.ingredients.map((ing, i) => (
                    <span
                      key={i}
                      style={{
                        background: '#ffffff',
                        border: '1px solid #cbd5e1',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '20px',
                        fontSize: '0.8rem',
                        color: '#334155',
                        fontWeight: '600'
                      }}
                    >
                      ✓ {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Health Perks */}
            {infoProduct.keyBenefits && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h5 style={{ fontSize: '0.88rem', fontWeight: '700', color: '#475569', marginBottom: '0.5rem' }}>
                  Key Health Benefits:
                </h5>
                <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.86rem', color: '#475569', lineHeight: '1.6' }}>
                  {infoProduct.keyBenefits.slice(0, 3).map((ben, bIdx) => (
                    <li key={bIdx}>{ben}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action buttons in modal */}
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button
                type="button"
                onClick={() => {
                  addToCart(infoProduct.id, 1, infoProduct);
                  setInfoProduct(null);
                }}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  padding: '0.85rem',
                  background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  fontWeight: '700',
                  fontSize: '0.92rem',
                  cursor: 'pointer'
                }}
              >
                <ShoppingBag size={16} />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigate(`/product/${infoProduct.id}`);
                  setInfoProduct(null);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.4rem',
                  padding: '0.85rem 1.25rem',
                  background: '#f8fafc',
                  color: '#0f172a',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: '12px',
                  fontWeight: '700',
                  fontSize: '0.92rem',
                  cursor: 'pointer'
                }}
              >
                <span>Full Details</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
