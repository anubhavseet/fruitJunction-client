import { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { GET_PRODUCT, GET_PRODUCTS } from '../lib/graphql/queries';
import { useCart } from '../context/CartContext';
import { PRODUCTS_CATALOG } from '../data/productsCatalog';
import { resolveProductImage, handleProductImageError } from '../utils/imageUrl';
import { getProductImageAlt } from '../utils/productMeta';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import NotFoundPage from './NotFoundPage';
import { trackViewItem } from '../utils/analytics';
import { findProductByIdOrSlug, getProductPath, getProductSlug } from '../utils/slug';
import { LOCALITY_PAGES } from '../data/seoPages';
import {
  buildProductFaqs,
  buildProductSchema,
  buildProductSeoDescription,
  buildProductSeoTitle,
  getCategoryLandingForProduct,
  getProductEditorialInsights,
} from '../utils/productSchema';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Share2,
  CheckCircle2,
  Leaf,
  Droplets,
  Sunrise,
  Plus,
  Minus,
} from 'lucide-react';
import './ProductDetailsPage.css';

export default function ProductDetailsPage() {
  const { idOrSlug, id: legacyId } = useParams();
  const routeParam = idOrSlug || legacyId || '';
  const navigate = useNavigate();
  const { addToCart, loading: cartLoading } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState('weekly');

  const { data: allProductsData, loading: productsLoading } = useQuery(GET_PRODUCTS, {
    fetchPolicy: 'cache-and-network',
  });

  const allProducts = useMemo(() => {
    if (allProductsData?.products && allProductsData.products.length > 0) {
      return allProductsData.products;
    }
    return PRODUCTS_CATALOG;
  }, [allProductsData]);

  const catalogProduct = useMemo(
    () => findProductByIdOrSlug(PRODUCTS_CATALOG, routeParam),
    [routeParam],
  );
  const matchedListProduct = useMemo(
    () => findProductByIdOrSlug(allProducts, routeParam),
    [allProducts, routeParam],
  );
  const resolvedQueryId = matchedListProduct?.id ?? catalogProduct?.id ?? (/^\d+$/.test(routeParam) ? routeParam : null);

  const { data, loading: singleLoading } = useQuery(GET_PRODUCT, {
    variables: { id: resolvedQueryId ? resolvedQueryId.toString() : '0' },
    skip: !resolvedQueryId,
    fetchPolicy: 'cache-and-network',
  });

  const product = useMemo(() => {
    const base = matchedListProduct || catalogProduct;
    if (data?.product) {
      const p = data.product;
      const ingList =
        p.ingredients && p.ingredients.length > 0
          ? p.ingredients
          : base?.ingredients || [];
      const benefitsList =
        p.keyBenefits && p.keyBenefits.length > 0
          ? p.keyBenefits
          : base?.keyBenefits || [];

      return {
        ...base,
        ...p,
        imageUrl: p.imageUrl || base?.imageUrl,
        category: p.category || base?.category,
        quantity:
          p.quantity ||
          base?.details?.quantity ||
          (/juice|drink|smoothie/i.test(p.category || '') ? '300ml' : '250g'),
        description: p.description || base?.description,
        detailedDescription:
          p.detailedDescription || base?.detailedDescription || p.description,
        ingredients: ingList,
        keyBenefits: benefitsList,
      };
    }
    if (!base) return null;
    return {
      ...base,
      quantity:
        base?.details?.quantity ||
        (/juice|drink|smoothie/i.test(base?.category || '') ? '300ml' : '250g'),
    };
  }, [data, matchedListProduct, catalogProduct]);

  // Redirect numeric /product/:id URLs to the canonical keyword slug URL
  useEffect(() => {
    if (!product) return;
    const canonicalSlug = getProductSlug(product);
    if (canonicalSlug && routeParam !== canonicalSlug && routeParam === String(product.id)) {
      navigate(`/product/${canonicalSlug}`, { replace: true });
    }
  }, [product, routeParam, navigate]);

  const relatedProducts = allProducts
    .filter((p) => product && p.category === product.category && p.id.toString() !== product.id.toString())
    .slice(0, 4);

  const effectivePrice = product ? (product.salePrice ?? product.price) : 0;
  const hasDiscount = product && product.salePrice && product.salePrice < product.price;
  const savings = hasDiscount ? product.price - product.salePrice : 0;
  const weeklyPerUnit = Math.round(effectivePrice * 0.9);
  const monthlyPerUnit = Math.round(effectivePrice * 0.8);
  const imgSrc = product ? resolveProductImage(product.imageUrl, product) : '';

  const ingredients =
    product && Array.isArray(product.ingredients) && product.ingredients.length > 0
      ? product.ingredients
      : ['Seasonal Fruits', 'Zero Added Sugar', 'Cold-Washed'];

  const productIdForTracking = product?.id;
  const productNameForTracking = product?.name;
  const productCategoryForTracking = product?.category;

  useEffect(() => {
    if (!productIdForTracking) return;
    trackViewItem({
      id: productIdForTracking,
      name: productNameForTracking,
      category: productCategoryForTracking,
      price: effectivePrice,
    });
  }, [productIdForTracking, productNameForTracking, productCategoryForTracking, effectivePrice]);

  const productPath = product ? getProductPath(product) : '/menu';
  const productSchema = useMemo(
    () => buildProductSchema(product, { imageUrl: imgSrc }),
    [product, imgSrc],
  );
  const categoryLanding = useMemo(
    () => getCategoryLandingForProduct(product),
    [product],
  );
  const productFaqs = useMemo(
    () => buildProductFaqs(product),
    [product],
  );
  const editorialInsights = useMemo(
    () => getProductEditorialInsights(product),
    [product],
  );

  const handleShare = async () => {
    const shareData = {
      title: `${product.name} — Fruit Junction`,
      text: `Check out ${product.name} (₹${effectivePrice}) on Fruit Junction Kolkata!`,
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Product link copied');
      }
    } catch {
      // User canceled share dialog
    }
  };

  const handleAddToCart = async () => {
    await addToCart(product.id, quantity, product);
  };

  const handleBuyNow = async () => {
    const ok = await addToCart(product.id, quantity, product);
    if (ok) navigate('/checkout');
  };

  if (!product) {
    if (productsLoading || singleLoading) {
      return (
        <div className="info-page-wrapper">
          <Header />
          <main className="info-page-main" style={{ textAlign: 'center', paddingTop: '6rem' }}>
            <p role="status">Loading product...</p>
          </main>
          <Footer />
        </div>
      );
    }
    return <NotFoundPage />;
  }

  return (
    <div className="pdp-page-wrapper">
      <SEO
        title={buildProductSeoTitle(product)}
        description={buildProductSeoDescription(product)}
        path={productPath}
        image={imgSrc || undefined}
        type="product"
        schema={productSchema}
      />
      {/* Desktop global header */}
      <div className="pdp-desktop-header">
        <Header />
      </div>

      {/* Stitch Contextual Mobile Back/Share Header */}
      <header className="pdp-mobile-header">
        <button
          type="button"
          className="pdp-circle-btn"
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>
        <span className="pdp-mobile-cat">{product.category}</span>
        <button
          type="button"
          className="pdp-circle-btn"
          onClick={handleShare}
          aria-label="Share product"
        >
          <Share2 size={18} />
        </button>
      </header>

      <main className="pdp-main">
        <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/menu">Menu</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>
        <div className="pdp-grid">
          <div className="pdp-image-card">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={getProductImageAlt(product)}
                className="pdp-image"
                width="520"
                height="520"
                loading="eager"
                fetchPriority="high"
                onError={(e) => handleProductImageError(e, product.imageUrl)}
              />
            ) : (
              <span className="img-fallback-glyph">🥗</span>
            )}
            <div className="pdp-image-badges">
              <span className="pdp-stock-pill">
                <CheckCircle2 size={14} />
                <span className="price-num">
                  {product.inStock ? 'In stock' : 'Out of stock'} · {product.quantity}
                </span>
              </span>
            </div>
          </div>

          <div className="pdp-details-col">
            <section className="pdp-title-block">
              <h1>{product.name}</h1>
              <div className="pdp-price-row">
                <span className="pdp-price price-num">₹{effectivePrice}</span>
                {hasDiscount && (
                  <>
                    <span className="pdp-strike price-num">₹{product.price}</span>
                    <span className="pdp-save-pill price-num">Save ₹{savings}</span>
                  </>
                )}
              </div>
              <p className="pdp-desc">
                {product.detailedDescription || product.description}
              </p>
            </section>

            {/* 3-col Freshness Highlights */}
            <section className="pdp-freshness-row" aria-label="Freshness highlights">
              <div className="pdp-fresh-tile">
                <Leaf size={20} color="#15803D" />
                <span>Zero Added Sugar</span>
              </div>
              <div className="pdp-fresh-tile">
                <Droplets size={20} color="#EA580C" />
                <span>Triple-Ozonated</span>
              </div>
              <div className="pdp-fresh-tile">
                <Sunrise size={20} color="#F59E0B" />
                <span>Same-Day Kolkata</span>
              </div>
            </section>

            {/* Inside this blend */}
            <section className="pdp-blend-box" aria-labelledby="blend-heading">
              <div className="pdp-blend-head">
                <h2 id="blend-heading">Inside this blend</h2>
                <span className="price-num">{ingredients.length} ingredients</span>
              </div>
              <div className="pdp-blend-chips">
                {ingredients.map((ing, i) => (
                  <span key={i} className="pdp-ing-chip">{ing}</span>
                ))}
              </div>
            </section>

            {/* Weekly vs Monthly Toggle */}
            <section className="pdp-sub-toggle">
              <h2>Subscribe &amp; save on morning drops</h2>
              <div className="pdp-sub-grid">
                <button
                  type="button"
                  aria-pressed={selectedPlan === 'weekly'}
                  className={`pdp-sub-option ${selectedPlan === 'weekly' ? 'active' : ''}`}
                  onClick={() => setSelectedPlan('weekly')}
                >
                  <strong>Weekly · 7 days</strong>
                  <span className="price-num">10% off · ₹{weeklyPerUnit}/pack</span>
                </button>
                <button
                  type="button"
                  aria-pressed={selectedPlan === 'monthly'}
                  className={`pdp-sub-option ${selectedPlan === 'monthly' ? 'active' : ''}`}
                  onClick={() => setSelectedPlan('monthly')}
                >
                  <strong>Monthly · 30 days</strong>
                  <span className="price-num">20% off · ₹{monthlyPerUnit}/pack</span>
                </button>
              </div>
              <Link to="/plans" className="pdp-explore-plans-link">
                Compare all morning plans →
              </Link>
            </section>

            {/* Desktop Action Bar */}
            <div className="pdp-desktop-actions">
              <div className="pdp-stepper" role="group" aria-label="Quantity">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <Minus size={16} />
                </button>
                <span className="price-num">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= 20}
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                >
                  <Plus size={16} />
                </button>
              </div>
              <button
                type="button"
                className="pdp-btn-add price-num"
                disabled={cartLoading || !product.inStock}
                onClick={handleAddToCart}
              >
                Add · ₹{effectivePrice * quantity}
              </button>
              <button
                type="button"
                className="pdp-btn-buy"
                disabled={cartLoading || !product.inStock}
                onClick={handleBuyNow}
              >
                Buy now
              </button>
            </div>
          </div>
        </div>

        <section className="pdp-info-grid" aria-label="Product nutrition, preparation and Kolkata delivery details">
          {editorialInsights && (
            <article className="pdp-info-card">
              <h2>{editorialInsights.bestForTitle}</h2>
              <p style={{ margin: '0 0 0.75rem', fontSize: '0.92rem', lineHeight: 1.55, color: 'var(--ink-secondary)' }}>
                {editorialInsights.bestForCopy}
              </p>
              <p className="pdp-info-links" style={{ margin: 0 }}>
                {editorialInsights.pairingCopy}{' '}
                <Link to={editorialInsights.pairingPath}>{editorialInsights.pairingLabel} →</Link>
              </p>
            </article>
          )}

          {Array.isArray(product.keyBenefits) && product.keyBenefits.length > 0 && (
            <article className="pdp-info-card">
              <h2>Key Nutrition &amp; Health Benefits</h2>
              <ul className="pdp-benefits-list">
                {product.keyBenefits.map((benefit) => (
                  <li key={benefit}>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </article>
          )}

          <article className="pdp-info-card">
            <h2>Portion, Prep &amp; Storage</h2>
            <ul className="pdp-spec-list">
              <li><strong>Serving weight:</strong> {product.details?.quantity || product.quantity}</li>
              <li><strong>Preparation:</strong> {product.details?.preparation || 'Prepared fresh before sunrise with triple-ozonated wash'}</li>
              <li><strong>Best consumed:</strong> {product.details?.shelfLife || 'Best consumed the same day'}</li>
              <li><strong>Storage:</strong> {product.details?.storage || 'Keep refrigerated between 4°C and 8°C'}</li>
              <li><strong>Kolkata delivery:</strong> 6:00–8:00 AM &amp; 8:00–9:00 AM (Mon–Sat) · Free above ₹299</li>
            </ul>
            <p className="pdp-info-links">
              Explore more in{' '}
              <Link to={categoryLanding.path}>{categoryLanding.name}</Link>, compare{' '}
              <Link to="/plans">Morning Subscriptions (from ₹799)</Link>, or check our{' '}
              <Link to="/refund-policy">4-hour freshness guarantee</Link>.
            </p>
            <div className="pdp-zone-chips" aria-label="Kolkata delivery zones">
              {LOCALITY_PAGES.map((loc) => (
                <Link key={loc.slug} to={loc.path} className="pdp-zone-chip">
                  {loc.name} ({loc.pincode})
                </Link>
              ))}
            </div>
          </article>
        </section>

        {productFaqs.length > 0 && (
          <section className="pdp-faq-section" aria-labelledby="pdp-faq-heading">
            <h2 id="pdp-faq-heading">Frequently asked questions</h2>
            <div className="faq-list" style={{ maxWidth: '100%' }}>
              {productFaqs.map((faq) => (
                <details key={faq.q} className="faq-item">
                  <summary>
                    <span>{faq.q}</span>
                    <span className="faq-chevron" aria-hidden="true">+</span>
                  </summary>
                  <div className="faq-answer">{faq.a}</div>
                </details>
              ))}
            </div>
          </section>
        )}

        {relatedProducts.length > 0 && (
          <section className="pdp-related">
            <h2>You might also like</h2>
            <div className="pdp-related-grid">
              {relatedProducts.map((item) => {
                const relImg = resolveProductImage(item.imageUrl, item);
                return (
                  <Link
                    key={item.id}
                    to={getProductPath(item)}
                    className="stitch-prod-card pdp-rel-card"
                  >
                    <div className="stitch-prod-img-wrap">
                      {relImg ? (
                        <img
                          src={relImg}
                          alt={getProductImageAlt(item)}
                          loading="lazy"
                          onError={(e) => handleProductImageError(e, item.imageUrl)}
                        />
                      ) : (
                        <span className="img-fallback-glyph">🍊</span>
                      )}
                    </div>
                    <h3 className="stitch-prod-title">{item.name}</h3>
                    <span className="deal-price price-num">₹{item.salePrice ?? item.price}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Stitch Fixed Sticky Bottom Action Bar (Mobile) */}
      <footer className="pdp-sticky-bar">
        <div className="pdp-stepper" role="group" aria-label="Quantity">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            <Minus size={15} />
          </button>
          <span className="price-num">{quantity}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={quantity >= 20}
            onClick={() => setQuantity((q) => Math.min(20, q + 1))}
          >
            <Plus size={15} />
          </button>
        </div>
        <button
          type="button"
          className="pdp-btn-add price-num"
          disabled={cartLoading || !product.inStock}
          onClick={handleAddToCart}
        >
          Add · ₹{effectivePrice * quantity}
        </button>
        <button
          type="button"
          className="pdp-btn-buy"
          disabled={cartLoading || !product.inStock}
          onClick={handleBuyNow}
        >
          Buy now
        </button>
      </footer>

      <div className="pdp-desktop-footer">
        <Footer />
      </div>
    </div>
  );
}
