import { Link } from 'react-router-dom';

const ProductCategories = () => {
  return (
    <section id="product-categories" className="bento-categories-section">
      <div className="container">
        <div className="stitch-sec-head">
          <h2>Fresh by category</h2>
          <Link to="/menu" className="stitch-see-all">See all</Link>
        </div>

        <div className="bento-grid">
          {/* Wide Featured Tile: Fruit Bowls */}
          <Link
            to="/menu?category=Fresh%20Fruit%20Bowls"
            className="bento-card bento-wide"
          >
            <div className="bento-copy">
              <span className="bento-badge-yellow">Bestseller</span>
              <h3>Fruit Bowls</h3>
              <p className="price-num">6 seasonal mixes · From ₹179</p>
            </div>
            <img
              src="/images/products/creamy_fruit_bowl-sm.webp"
              alt="Seasonal cut fruit bowl topped with fresh cream"
              className="bento-img-wide"
              width="320"
              height="320"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/products/creamy_fruit_bowl.webp';
              }}
            />
          </Link>

          {/* Compact Tile: Protein Salads */}
          <Link
            to="/menu?category=Healthy%20Salads"
            className="bento-card bento-compact"
          >
            <img
              src="/images/products/paneer_salad-sm.webp"
              alt="High-protein paneer and fresh vegetable salad bowl"
              className="bento-img-compact"
              width="200"
              height="200"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/products/paneer_salad.webp';
              }}
            />
            <div className="bento-copy">
              <h3>Protein Salads</h3>
              <p>Paneer &amp; sprouts</p>
            </div>
          </Link>

          {/* Compact Tile: Cold-Pressed Juices */}
          <Link
            to="/menu?category=Fresh%20%26%20Healthy%20Juices"
            className="bento-card bento-compact"
          >
            <img
              src="/images/products/orange_juice-sm.webp"
              alt="Glass of freshly squeezed orange juice"
              className="bento-img-compact"
              width="200"
              height="200"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/products/orange_juice.webp';
              }}
            />
            <div className="bento-copy">
              <h3>Cold-Pressed Juices</h3>
              <p>100% pure fruit</p>
            </div>
          </Link>

          {/* Wide Green-tinted Tile: Detox Blends */}
          <Link
            to="/menu?category=Detox%20%26%20Wellness%20Drinks"
            className="bento-card bento-wide bento-detox"
          >
            <div className="bento-copy">
              <h3>Detox Blends</h3>
              <p className="price-num">Loki mint, ash gourd &amp; amla · From ₹99</p>
            </div>
            <img
              src="/images/products/green_detox_juice-sm.webp"
              alt="Green detox juice with mint, bottle gourd and citrus"
              className="bento-img-detox"
              width="320"
              height="320"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/products/green_detox_juice.webp';
              }}
            />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ProductCategories;
