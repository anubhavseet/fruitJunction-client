import { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { GET_PRODUCTS } from '../lib/graphql/queries';
import { useCart } from '../context/CartContext';
import { PRODUCTS_CATALOG, ALL_CATEGORIES } from '../data/productsCatalog';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
  Search,
  X,
  SlidersHorizontal,
  ArrowRight,
  ShoppingBag,
  Plus,
  Minus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Sparkles,
} from 'lucide-react';
import './MenuPage.css';

// Normalize any legacy categories from backend
function normalizeCategory(cat) {
  if (!cat) return 'Fresh Fruit Bowls';
  const c = cat.toLowerCase();
  if (c.includes('paneer') || c.includes('salad') && !c.includes('sprout') && !c.includes('fruit')) {
    return 'Healthy Salads';
  }
  if (c.includes('fruit salad') || c.includes('bowl') || c.includes('fruit')) {
    if (c.includes('juice')) return 'Fresh & Healthy Juices';
    return 'Fresh Fruit Bowls';
  }
  if (c.includes('detox')) return 'Detox & Wellness Drinks';
  if (c.includes('juice') || c.includes('smoothie') || c.includes('beverage')) return 'Fresh & Healthy Juices';
  if (c.includes('sprout')) return 'Healthy Sprouts';
  if (c.includes('nut') || c.includes('dry fruit')) return 'Healthy Dry Fruits & Nuts';
  if (c.includes('seed')) return 'Healthy Seeds';
  return cat;
}

export default function MenuPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');

  const { addToCart, loading: cartLoading } = useCart();

  // Notification if user was redirected after adding an item from landing page
  const [justAddedItem, setJustAddedItem] = useState(location.state?.justAdded || null);

  // More Info modal product
  const [infoProduct, setInfoProduct] = useState(null);

  // Clear just-added state from history so page refresh doesn't keep showing it
  useEffect(() => {
    if (location.state?.justAdded) {
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const { data, loading: productsLoading } = useQuery(GET_PRODUCTS, {
    fetchPolicy: 'cache-and-network',
  });

  // Merge GraphQL products or fallback to comprehensive PRODUCTS_CATALOG
  const rawProducts = useMemo(() => {
    if (data?.products && data.products.length > 0) {
      return data.products.map((p) => {
        const catalogMatch = PRODUCTS_CATALOG.find((cat) => cat.id === Number(p.id) || cat.name === p.name);
        return {
          ...p,
          category: normalizeCategory(p.category),
          ingredients: catalogMatch?.ingredients || [],
          mixedFruitsAndJuice: catalogMatch?.mixedFruitsAndJuice || p.description,
          keyBenefits: catalogMatch?.keyBenefits || [],
          details: catalogMatch?.details || null,
        };
      });
    }
    return PRODUCTS_CATALOG;
  }, [data]);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(categoryParam || 'ALL');
  const [sortBy, setSortBy] = useState('FEATURED');
  const [currentPage, setCurrentPage] = useState(1);

  // Requirement: maximum 16 items per page, then use pagination
  const itemsPerPage = 16;

  // Sync categoryParam from URL if it changes
  useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  // Local card quantities state (capped at max 20)
  const [quantities, setQuantities] = useState({});

  const handleQuantityChange = (productId, delta) => {
    setQuantities((prev) => {
      const current = prev[productId] || 1;
      const next = Math.min(20, Math.max(1, current + delta));
      return { ...prev, [productId]: next };
    });
  };

  // Filter and Sort logic
  const filteredAndSortedProducts = useMemo(() => {
    let list = [...rawProducts];

    // Category filter
    if (selectedCategory !== 'ALL') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          (p.description && p.description.toLowerCase().includes(query)) ||
          (p.mixedFruitsAndJuice && p.mixedFruitsAndJuice.toLowerCase().includes(query)),
      );
    }

    // Sorting
    if (sortBy === 'PRICE_ASC') {
      list.sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
    } else if (sortBy === 'PRICE_DESC') {
      list.sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));
    } else if (sortBy === 'NAME_ASC') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [rawProducts, selectedCategory, searchQuery, sortBy]);

  // Reset page to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, sortBy]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredAndSortedProducts.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredAndSortedProducts.length);
  const currentProducts = filteredAndSortedProducts.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 220, behavior: 'smooth' });
    }
  };

  const handleAddToCart = async (product) => {
    const qty = quantities[product.id] || 1;
    await addToCart(product.id, qty, product);
    setJustAddedItem(product.name);
  };

  return (
    <div className="menu-page-wrapper">
      <Header />

      <main className="menu-main-content">
        {/* Banner when user adds an item */}
        {justAddedItem && (
          <div className="just-added-banner">
            <div className="just-added-info">
              <CheckCircle2 size={24} color="#059669" />
              <div>
                <strong>"{justAddedItem}"</strong> was added to your cart! Explore more items below or proceed to checkout.
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Link to="/cart" className="btn-view-cart-banner">
                <span>View Cart & Checkout</span>
                <ArrowRight size={16} />
              </Link>
              <button
                onClick={() => setJustAddedItem(null)}
                style={{ background: 'none', border: 'none', color: '#065f46', cursor: 'pointer', padding: '4px' }}
                title="Dismiss"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Hero Header */}
        <div className="menu-hero-header">
          <h1 className="menu-hero-title">
            Our Fresh & Healthy <span className="highlight">Menu</span>
          </h1>
          <p className="menu-hero-subtitle">
            Hand-crafted fruit bowls, paneer protein salads, and raw cold-pressed juices – Fast delivered in kolkata.
          </p>
        </div>

        {/* Toolbar: Search, Categories & Sorting */}
        <div className="menu-toolbar">
          {/* Search Bar */}
          <div className="menu-search-wrapper">
            <Search className="search-icon-pos" size={20} />
            <input
              type="text"
              className="search-input-field"
              placeholder="Search by fruit, salad name, or ingredient (e.g. Avocado, Mango, Paneer)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="btn-clear-search" onClick={() => setSearchQuery('')}>
                <X size={18} />
              </button>
            )}
          </div>

          {/* Categories Pills */}
          <div className="menu-categories-pills">
            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`category-pill-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === 'ALL' ? '🍎 All Items' : cat}
              </button>
            ))}
          </div>

          {/* Sub Toolbar */}
          <div className="menu-sub-toolbar">
            <span className="results-count-badge">
              Showing {filteredAndSortedProducts.length > 0 ? `${startIndex + 1} - ${endIndex}` : '0'} of{' '}
              {filteredAndSortedProducts.length} items (Max 16 per page)
            </span>

            <div className="menu-sort-controls">
              <SlidersHorizontal size={16} color="#64748b" />
              <select
                className="sort-select-dropdown"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="FEATURED">Featured / Default</option>
                <option value="PRICE_ASC">Price: Low to High</option>
                <option value="PRICE_DESC">Price: High to Low</option>
                <option value="NAME_ASC">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Cards Grid */}
        {currentProducts.length === 0 ? (
          <div className="menu-empty-results">
            <div className="menu-empty-icon">🔍</div>
            <h3>No Products Found</h3>
            <p>We couldn't find any fresh items matching "{searchQuery}". Try searching for another ingredient or reset your filters.</p>
            <button
              className="btn-shop-now"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
              }}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="menu-products-grid">
            {currentProducts.map((prod) => {
              const effectivePrice = prod.salePrice ?? prod.price;
              const hasDiscount = prod.salePrice && prod.salePrice < prod.price;
              const discountPercent = hasDiscount
                ? Math.round(((prod.price - prod.salePrice) / prod.price) * 100)
                : 0;
              const qty = quantities[prod.id] || 1;

              return (
                <div key={prod.id} className="menu-card">
                  {/* Image & Badges */}
                  <div className="menu-card-image-box">
                    {hasDiscount && (
                      <span className="menu-card-badge-sale">{discountPercent}% OFF</span>
                    )}
                    <span className="menu-card-badge-category">{prod.category}</span>

                    <Link to={`/product/${prod.id}`} style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {prod.imageUrl ? (
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="menu-card-img"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = '<span class="menu-card-fallback-icon">🍊</span>';
                          }}
                        />
                      ) : (
                        <span className="menu-card-fallback-icon">🥗</span>
                      )}
                    </Link>
                  </div>

                  {/* Body */}
                  <div className="menu-card-body">
                    <h3 className="menu-card-title">
                      <Link to={`/product/${prod.id}`}>{prod.name}</Link>
                    </h3>
                    <p className="menu-card-desc">{prod.description}</p>

                    <div className="menu-card-price-row">
                      <span className="menu-card-sale-price">₹{effectivePrice}</span>
                      {hasDiscount && (
                        <span className="menu-card-regular-price">₹{prod.price}</span>
                      )}
                      {hasDiscount && (
                        <span className="menu-card-discount-tag">Save ₹{prod.price - prod.salePrice}</span>
                      )}
                    </div>

                    {/* More Info button */}
                    <button
                      type="button"
                      className="btn-menu-more-info"
                      onClick={() => setInfoProduct(prod)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.35rem',
                        background: '#fff7ed',
                        color: '#ea580c',
                        border: '1px solid rgba(234, 88, 12, 0.25)',
                        padding: '0.4rem 0.65rem',
                        borderRadius: '8px',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        marginBottom: '0.65rem',
                        width: '100%',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <Info size={13} />
                      <span>More Info (Mixed Ingredients)</span>
                    </button>

                    {/* Quantity & Add to Cart */}
                    <div className="menu-card-actions-row">
                      <div className="menu-card-qty-box">
                        <button
                          className="menu-qty-btn"
                          onClick={() => handleQuantityChange(prod.id, -1)}
                          disabled={qty <= 1}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="menu-qty-val">{qty}</span>
                        <button
                          className="menu-qty-btn"
                          onClick={() => handleQuantityChange(prod.id, 1)}
                          disabled={qty >= 20}
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <button
                        className="btn-menu-add-cart"
                        onClick={() => handleAddToCart(prod)}
                        disabled={cartLoading || !prod.inStock}
                      >
                        <ShoppingBag size={16} />
                        <span>{prod.inStock ? 'Add to Cart' : 'Out of Stock'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="menu-pagination-bar">
            <button
              className="pagination-btn"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
              aria-label="Previous Page"
            >
              <ChevronLeft size={18} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                className={`pagination-btn ${currentPage === pageNum ? 'active' : ''}`}
                onClick={() => handlePageChange(pageNum)}
              >
                {pageNum}
              </button>
            ))}

            <button
              className="pagination-btn"
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              aria-label="Next Page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </main>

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

            {/* Detailed ingredients breakdown if available */}
            {infoProduct.ingredients && Array.isArray(infoProduct.ingredients) && infoProduct.ingredients.length > 0 && (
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

            {/* Key Benefits */}
            {infoProduct.keyBenefits && infoProduct.keyBenefits.length > 0 && (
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

      <Footer />
    </div>
  );
}
