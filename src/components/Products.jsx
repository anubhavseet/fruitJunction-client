import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { useCart } from '../context/CartContext';
import { PRODUCTS_CATALOG } from '../data/productsCatalog';
import { GET_PRODUCTS } from '../lib/graphql/queries';
import { Plus, Minus } from 'lucide-react';
import ProductInfoSheet from './ProductInfoSheet';
import { resolveProductImage, handleProductImageError } from '../utils/imageUrl';
import { getDietaryBadge, getProductImageAlt } from '../utils/productMeta';
import { getProductPath } from '../utils/slug';

const Products = () => {
  const navigate = useNavigate();
  const { items: cartItems, addToCart, updateQuantity, removeFromCart, loading } = useCart();

  const { data: productsData } = useQuery(GET_PRODUCTS, {
    fetchPolicy: 'cache-and-network',
  });

  const allProducts = useMemo(() => {
    if (productsData?.products && productsData.products.length > 0) {
      return productsData.products;
    }
    return PRODUCTS_CATALOG;
  }, [productsData]);

  const [infoProduct, setInfoProduct] = useState(null);

  const getCartEntry = (productId) =>
    cartItems.find((it) => Number(it.product?.id || it.productId) === Number(productId));

  const deals = useMemo(() => {
    const discounted = allProducts.filter(
      (p) => (p.salePrice && p.salePrice < p.price) || p.onSale,
    );
    const pool = [...discounted, ...allProducts.filter((p) => !discounted.includes(p))];
    return pool.slice(0, 8);
  }, [allProducts]);

  const renderCard = (product) => {
    const hasDiscount = product.salePrice && product.salePrice < product.price;
    const effectivePrice = product.salePrice ?? product.price;
    const rawImg = product.imageUrl || product.image;
    const imgSrc = resolveProductImage(rawImg, product);
    const badge = getDietaryBadge(product);
    const cartEntry = getCartEntry(product.id);
    const inCartQty = cartEntry?.quantity || 0;

    return (
      <article
        key={product.id}
        className="deal-rail-card"
      >
        <Link to={getProductPath(product)} className="deal-card-top" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="deal-img-wrap">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={getProductImageAlt(product)}
                width="240"
                height="240"
                loading="lazy"
                onError={(e) => handleProductImageError(e, rawImg)}
              />
            ) : (
              <span className="img-fallback-glyph">🍊</span>
            )}
            <span className={`diet-chip diet-chip-${badge.tone}`}>
              {badge.label}
            </span>
          </div>
          <h3 className="deal-card-title">{product.name}</h3>
        </Link>

        <div className="deal-card-bottom">
          <div className="deal-price-group">
            <span className="deal-price price-num">₹{effectivePrice}</span>
            {hasDiscount && (
              <span className="deal-strike price-num">₹{product.price}</span>
            )}
          </div>

          {inCartQty > 0 ? (
            <div className="morph-stepper" role="group" aria-label={`${product.name} quantity`}>
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={loading}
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
                disabled={loading || inCartQty >= 20}
                onClick={() => updateQuantity(cartEntry.id, Math.min(20, inCartQty + 1))}
              >
                <Plus size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="quick-add-pill"
              disabled={loading || product.inStock === false}
              onClick={() => addToCart(product.id, 1, product)}
            >
              <Plus size={15} />
              <span>Add</span>
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <section id="products" className="deals-section">
      <div className="container">
        <div className="stitch-sec-head">
          <h2>Today&apos;s deals</h2>
          <Link to="/menu" className="stitch-sec-meta">Fresh batch 6 AM →</Link>
        </div>

        <div className="deals-rail">
          {deals.map(renderCard)}
        </div>
      </div>

      <ProductInfoSheet
        product={infoProduct}
        onClose={() => setInfoProduct(null)}
        onAddToCart={(prod) => addToCart(prod.id, 1, prod)}
        onViewDetails={(prod) => navigate(getProductPath(prod))}
      />
    </section>
  );
};

export default Products;
