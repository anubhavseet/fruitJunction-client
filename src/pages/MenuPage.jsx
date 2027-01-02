import { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { GET_PRODUCTS } from '../lib/graphql/queries';
import { useCart } from '../context/CartContext';
import { PRODUCTS_CATALOG, ALL_CATEGORIES } from '../data/productsCatalog';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductInfoSheet from '../components/ProductInfoSheet';
import SEO from '../components/SEO';
import { CORE_PAGES, CATEGORY_PAGES, LOCALITY_PAGES, SITE_URL } from '../data/seoPages';
import { resolveProductImage, handleProductImageError } from '../utils/imageUrl';
import { getDietaryBadge, getProductImageAlt, getShortSpec } from '../utils/productMeta';
import { getProductPath } from '../utils/slug';
import {
  Search,
  X,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
  Info,
} from 'lucide-react';
import './MenuPage.css';

function normalizeCategory(cat) {
  if (!cat) return 'Fresh Fruit Bowls';
  const c = cat.toLowerCase();
  if (c.includes('paneer') || (c.includes('salad') && !c.includes('sprout') && !c.includes('fruit'))) {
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
  const queryParam = searchParams.get('q') || '';
  const focusParam = searchParams.get('focus');
  const shouldFocusSearch = focusParam === 'search' || Boolean(location.state?.focusSearch);
  const searchInputRef = useRef(null);

  const { items: cartItems, addToCart, updateQuantity, removeFromCart, loading: cartLoading } = useCart();
  const [infoProduct, setInfoProduct] = useState(null);

  useEffect(() => {
    if (location.state?.justAdded) {
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    if (shouldFocusSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [shouldFocusSearch]);

  const { data } = useQuery(GET_PRODUCTS, {
    fetchPolicy: 'cache-and-network',
  });

  const rawProducts = useMemo(() => {
    if (data?.products && data.products.length > 0) {
      return data.products.map((p) => {
        const catalogMatch = PRODUCTS_CATALOG.find(
          (cat) => cat.id === Number(p.id) || cat.name === p.name,
        );
        const ingList =
          p.ingredients && p.ingredients.length > 0
            ? p.ingredients
            : catalogMatch?.ingredients || [];
        const benefitsList =
          p.keyBenefits && p.keyBenefits.length > 0
            ? p.keyBenefits
            : catalogMatch?.keyBenefits || [];

        return {
          ...catalogMatch,
          ...p,
          category: normalizeCategory(p.category),
          ingredients: ingList,
          mixedFruitsAndJuice:
            p.mixedFruitsAndJuice || catalogMatch?.mixedFruitsAndJuice || p.description,
          keyBenefits: benefitsList,
        };
      });
    }
    return PRODUCTS_CATALOG;
  }, [data]);

  const [searchQuery, setSearchQuery] = useState(queryParam);
  const routeCategory = categoryParam || location.state?.category || 'ALL';
  const [prevRouteCategory, setPrevRouteCategory] = useState(routeCategory);
  const [selectedCategory, setSelectedCategory] = useState(routeCategory);
  const [sortBy, setSortBy] = useState('FEATURED');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 24;

  if (routeCategory !== prevRouteCategory) {
    setPrevRouteCategory(routeCategory);
    setSelectedCategory(routeCategory);
    setCurrentPage(1);
  }

  const filteredAndSortedProducts = useMemo(() => {
    let list = [...rawProducts];
    if (selectedCategory !== 'ALL') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.mixedFruitsAndJuice && p.mixedFruitsAndJuice.toLowerCase().includes(q)),
      );
    }
    if (sortBy === 'PRICE_ASC') {
      list.sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
    } else if (sortBy === 'PRICE_DESC') {
      list.sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));
    } else if (sortBy === 'NAME_ASC') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [rawProducts, selectedCategory, searchQuery, sortBy]);

  const totalPages = Math.ceil(filteredAndSortedProducts.length / itemsPerPage) || 1;
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const currentProducts = filteredAndSortedProducts.slice(startIndex, startIndex + itemsPerPage);

  const getCartEntry = (productId) =>
    cartItems.find((it) => Number(it.product?.id || it.productId) === Number(productId));

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const menuSchema = useMemo(() => ({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Menu', item: `${SITE_URL}/menu` },
        ],
      },
      {
        '@type': 'ItemList',
        name: 'Fruit Junction Kolkata Menu',
        numberOfItems: rawProducts.length,
        itemListElement: rawProducts.slice(0, 20).map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${SITE_URL}${getProductPath(p)}`,
          name: p.name,
        })),
      },
    ],
  }), [rawProducts]);

  const isFilteredQueryUrl = Boolean(categoryParam || queryParam.trim() || focusParam);

  return (
    <div className="menu-page-wrapper">
      <SEO
        title={
          isFilteredQueryUrl && selectedCategory !== 'ALL'
            ? `${selectedCategory} Kolkata | Fruit Junction`
            : CORE_PAGES[1].title
        }
        description={CORE_PAGES[1].description}
        path="/menu"
        noindex={isFilteredQueryUrl}
        schema={menuSchema}
      />
      <Header />

      {/* Stitch Sticky Search + Espresso Category Pills */}
      <div className="stitch-menu-sticky-bar">
        <div className="stitch-menu-sticky-inner">
          <div className="stitch-menu-search-row">
            <label htmlFor="menu-search" className="sr-only">
              Search bowls, salads, or juices
            </label>
            <div className="stitch-search-pill">
              <Search size={18} className="stitch-search-ico" />
              <input
                ref={searchInputRef}
                id="menu-search"
                type="search"
                placeholder="Search mango bowl, paneer salad..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="stitch-search-clear"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <select
              className="stitch-sort-chip"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Sort menu"
            >
              <option value="FEATURED">Sort</option>
              <option value="PRICE_ASC">Low → High</option>
              <option value="PRICE_DESC">High → Low</option>
              <option value="NAME_ASC">A → Z</option>
            </select>
          </div>

          <div className="stitch-cat-pills" role="tablist" aria-label="Menu categories">
            {ALL_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              const label =
                cat === 'ALL'
                  ? 'All items'
                  : cat
                      .replace('Fresh & Healthy ', '')
                      .replace('Fresh ', '')
                      .replace('Healthy Dry Fruits & Nuts', 'Dry Fruits')
                      .replace('Detox & Wellness Drinks', 'Detox');
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`stitch-cat-pill ${active ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setCurrentPage(1);
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <main className="stitch-menu-main">
        <div className="stitch-menu-heading-row">
          <h1>Fresh morning menu</h1>
          <span className="price-num">{filteredAndSortedProducts.length} items</span>
        </div>

        {currentProducts.length === 0 ? (
          <div className="menu-empty-results">
            <div className="menu-empty-icon">🔍</div>
            <h3>No matches found</h3>
            <p>Nothing matched “{searchQuery}”. Try another fruit or reset filters.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
                setCurrentPage(1);
              }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="stitch-menu-grid">
            {currentProducts.map((prod) => {
              const effectivePrice = prod.salePrice ?? prod.price;
              const hasDiscount = prod.salePrice && prod.salePrice < prod.price;
              const imgSrc = resolveProductImage(prod.imageUrl, prod);
              const badge = getDietaryBadge(prod);
              const spec = getShortSpec(prod);
              const cartEntry = getCartEntry(prod.id);
              const inCartQty = cartEntry?.quantity || 0;

              return (
                <article key={prod.id} className="stitch-prod-card">
                  <Link to={getProductPath(prod)} className="stitch-prod-link">
                    <div className="stitch-prod-img-wrap">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={getProductImageAlt(prod)}
                          width="240"
                          height="240"
                          loading="lazy"
                          onError={(e) => handleProductImageError(e, prod.imageUrl)}
                        />
                      ) : (
                        <span className="img-fallback-glyph">🥗</span>
                      )}
                      <span className={`diet-chip diet-chip-${badge.tone}`}>
                        {badge.label}
                      </span>
                      <button
                        type="button"
                        className="stitch-info-dot"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setInfoProduct(prod);
                        }}
                        aria-label={`View ingredients for ${prod.name}`}
                      >
                        <Info size={14} />
                      </button>
                    </div>
                    <h2 className="stitch-prod-title">{prod.name}</h2>
                    <p className="stitch-prod-spec">{spec}</p>
                  </Link>

                  <div className="stitch-prod-footer">
                    <div className="deal-price-group">
                      <span className="deal-price price-num">₹{effectivePrice}</span>
                      {hasDiscount && (
                        <span className="deal-strike price-num">₹{prod.price}</span>
                      )}
                    </div>

                    {inCartQty > 0 ? (
                      <div className="morph-stepper" role="group" aria-label={`${prod.name} quantity`}>
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={cartLoading}
                          onClick={() =>
                            inCartQty <= 1
                              ? removeFromCart(cartEntry.id)
                              : updateQuantity(cartEntry.id, inCartQty - 1)
                          }
                        >
                          <Minus size={14} />
                        </button>
                        <span className="price-num">{inCartQty}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={cartLoading || inCartQty >= 20}
                          onClick={() => updateQuantity(cartEntry.id, Math.min(20, inCartQty + 1))}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="quick-add-pill"
                        disabled={cartLoading || !prod.inStock}
                        onClick={() => addToCart(prod.id, 1, prod)}
                      >
                        <Plus size={15} />
                        <span>{prod.inStock ? 'Add' : 'Out'}</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="menu-pagination-bar">
            <button
              type="button"
              className="pagination-btn"
              disabled={safePage === 1}
              onClick={() => handlePageChange(safePage - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                className={`pagination-btn ${safePage === pageNum ? 'active' : ''}`}
                onClick={() => handlePageChange(pageNum)}
              >
                {pageNum}
              </button>
            ))}
            <button
              type="button"
              className="pagination-btn"
              disabled={safePage === totalPages}
              onClick={() => handlePageChange(safePage + 1)}
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        <section
          aria-label="Explore Fruit Junction Kolkata categories and delivery areas"
          style={{
            marginTop: '2rem',
            padding: '1.25rem 1.4rem',
            background: '#fff',
            borderRadius: '18px',
            border: '1px solid var(--border-color)',
          }}
        >
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', margin: '0 0 0.45rem', color: 'var(--ink)' }}>
            Order by Category &amp; Kolkata Morning Zone
          </h2>
          <p style={{ margin: '0 0 0.85rem', fontSize: '0.88rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
            Prepared at 4:30 AM with zero added sugar and delivered 6:00–9:00 AM Mon–Sat. Free delivery above ₹299 and on all{' '}
            <Link to="/plans" style={{ color: 'var(--citrus-orange)', fontWeight: 700 }}>morning subscription plans (from ₹799)</Link>.
          </p>
          <div className="seo-chip-row">
            {CATEGORY_PAGES.map((cat) => (
              <Link key={cat.slug} to={cat.path} className="seo-chip">
                {cat.name}
              </Link>
            ))}
            <Link to="/delivery-areas" className="seo-chip">
              All Kolkata delivery zones
            </Link>
            {LOCALITY_PAGES.map((loc) => (
              <Link key={loc.slug} to={loc.path} className="seo-chip">
                {loc.name} ({loc.pincode})
              </Link>
            ))}
          </div>
        </section>
      </main>

      <ProductInfoSheet
        product={infoProduct}
        onClose={() => setInfoProduct(null)}
        onAddToCart={(prod) => addToCart(prod.id, 1, prod)}
        onViewDetails={(prod) => navigate(getProductPath(prod))}
      />

      <Footer />
    </div>
  );
}
