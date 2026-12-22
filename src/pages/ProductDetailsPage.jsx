import { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { GET_PRODUCT, GET_PRODUCTS } from '../lib/graphql/queries';
import { useCart } from '../context/CartContext';
import { PRODUCTS_CATALOG } from '../data/productsCatalog';
import { resolveProductImage, handleProductImageError } from '../utils/imageUrl';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Share2,
  Star,
  CheckCircle2,
  Leaf,
  Droplets,
  Sunrise,
  Plus,
  Minus,
} from 'lucide-react';
import './ProductDetailsPage.css';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, loading: cartLoading } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState('weekly');

  const { data } = useQuery(GET_PRODUCT, {
    variables: { id: id ? id.toString() : '1' },
    fetchPolicy: 'cache-and-network',
  });

  const { data: allProductsData } = useQuery(GET_PRODUCTS);

  const catalogProduct =
    PRODUCTS_CATALOG.find((p) => p.id.toString() === id?.toString()) || PRODUCTS_CATALOG[0];

  const product = useMemo(() => {
    if (data?.product) {
      const p = data.product;
      const ingList =
        p.ingredients && p.ingredients.length > 0
          ? p.ingredients
          : catalogProduct?.ingredients || [];
      const benefitsList =
        p.keyBenefits && p.keyBenefits.length > 0
          ? p.keyBenefits
          : catalogProduct?.keyBenefits || [];

      return {
        ...catalogProduct,
        ...p,
        imageUrl: p.imageUrl || catalogProduct?.imageUrl,
        category: p.category || catalogProduct?.category,
        quantity:
          p.quantity ||
          catalogProduct?.details?.quantity ||
          (/juice|drink|smoothie/i.test(p.category || '') ? '300ml' : '250g'),
        description: p.description || catalogProduct?.description,
        detailedDescription:
          p.detailedDescription || catalogProduct?.detailedDescription || p.description,
        ingredients: ingList,
        keyBenefits: benefitsList,
      };
    }
    return {
      ...catalogProduct,
      quantity:
        catalogProduct?.details?.quantity ||
        (/juice|drink|smoothie/i.test(catalogProduct?.category || '') ? '300ml' : '250g'),
    };
  }, [data, catalogProduct]);

  const allProducts =
    allProductsData?.products && allProductsData.products.length > 0
      ? allProductsData.products
      : PRODUCTS_CATALOG;

  const relatedProducts = allProducts
    .filter((p) => p.category === product.category && p.id.toString() !== product.id.toString())
    .slice(0, 4);

  const effectivePrice = product.salePrice ?? product.price;
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const savings = hasDiscount ? product.price - product.salePrice : 0;
  const weeklyPerUnit = Math.round(effectivePrice * 0.9);
  const monthlyPerUnit = Math.round(effectivePrice * 0.8);
  const imgSrc = resolveProductImage(product.imageUrl);

  const ingredients =
    Array.isArray(product.ingredients) && product.ingredients.length > 0
      ? product.ingredients
      : ['Seasonal Fruits', 'Zero Added Sugar', 'Cold-Washed'];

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

  return (
    <div className="pdp-page-wrapper">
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
        <div className="pdp-grid">
          <div className="pdp-image-card">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={product.name}
                className="pdp-image"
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
              <span className="pdp-rating-pill price-num">
                <Star size={14} fill="#F59E0B" color="#F59E0B" />
                <span>4.9 (140+)</span>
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

        {relatedProducts.length > 0 && (
          <section className="pdp-related">
            <h2>You might also like</h2>
            <div className="pdp-related-grid">
              {relatedProducts.map((item) => {
                const relImg = resolveProductImage(item.imageUrl);
                return (
                  <Link
                    key={item.id}
                    to={`/product/${item.id}`}
                    className="stitch-prod-card pdp-rel-card"
                  >
                    <div className="stitch-prod-img-wrap">
                      {relImg ? (
                        <img
                          src={relImg}
                          alt={item.name}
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
