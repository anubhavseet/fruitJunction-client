import { ShoppingBag, ArrowRight, Sparkles, Check } from 'lucide-react';
import BottomSheet from './BottomSheet';
import { resolveProductImage, handleProductImageError } from '../utils/imageUrl';
import { getProductImageAlt } from '../utils/productMeta';

export default function ProductInfoSheet({ product, onClose, onAddToCart, onViewDetails }) {
  if (!product) return null;

  const rawImg = product.imageUrl || product.image;
  const imgSrc = resolveProductImage(rawImg, product);
  const price = product.salePrice ?? product.price;
  const hasDiscount = product.salePrice && product.salePrice < product.price;

  return (
    <BottomSheet
      isOpen={!!product}
      onClose={onClose}
      title="Inside this blend"
      footer={
        <>
          <button
            type="button"
            className="pis-btn-primary"
            onClick={() => {
              onAddToCart(product);
              onClose();
            }}
          >
            <ShoppingBag size={18} />
            <span>Add · ₹{price}</span>
          </button>
          <button
            type="button"
            className="pis-btn-secondary"
            onClick={() => {
              onViewDetails(product);
              onClose();
            }}
          >
            <span>Full details</span>
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <div className="pis-top">
        <div className="pis-thumb">
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={getProductImageAlt(product)}
              onError={(e) => handleProductImageError(e, rawImg)}
            />
          ) : (
            <span className="img-fallback-glyph">🥗</span>
          )}
        </div>
        <div className="pis-meta">
          <span className="pis-cat">{product.category}</span>
          <h4 className="pis-name">{product.name}</h4>
          <div className="pis-price-row">
            <span className="pis-price price-num">₹{price}</span>
            {hasDiscount && (
              <span className="pis-strike price-num">₹{product.price}</span>
            )}
          </div>
        </div>
      </div>

      <div className="pis-mix-box">
        <h5>
          <Sparkles size={16} />
          <span>Mixed fruits, juices & greens</span>
        </h5>
        <p>
          {product.mixedFruitsAndJuice ||
            (Array.isArray(product.ingredients)
              ? product.ingredients.join(', ')
              : product.description)}
        </p>
      </div>

      {Array.isArray(product.ingredients) && product.ingredients.length > 0 && (
        <div className="pis-section">
          <h5>Fresh ingredients</h5>
          <div className="pis-chips">
            {product.ingredients.map((ing, i) => (
              <span key={i} className="pis-chip">
                <Check size={13} />
                {ing}
              </span>
            ))}
          </div>
        </div>
      )}

      {Array.isArray(product.keyBenefits) && product.keyBenefits.length > 0 && (
        <div className="pis-section">
          <h5>Why customers love it</h5>
          <ul className="pis-benefits">
            {product.keyBenefits.slice(0, 4).map((ben, idx) => (
              <li key={idx}>{ben}</li>
            ))}
          </ul>
        </div>
      )}
    </BottomSheet>
  );
}
