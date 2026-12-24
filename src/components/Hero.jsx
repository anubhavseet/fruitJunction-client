import { Link } from 'react-router-dom';
import { ArrowRight, Truck, Sun } from 'lucide-react';

const Hero = () => {
  return (
    <section id="home" className="stitch-hero">
      <div className="container">
        <div className="stitch-hero-card">
          <div className="stitch-hero-top-pills">
            <span className="sh-pill sh-pill-green">
              <Truck size={14} />
              <span>Free delivery above ₹299</span>
            </span>
            <span className="sh-pill sh-pill-sun">
              <Sun size={14} className="sh-sun-icon" />
              <span>6–9 AM</span>
            </span>
          </div>

          <div className="stitch-hero-grid">
            <div className="stitch-hero-copy">
              <h1 className="stitch-hero-title">
                Fresh fruit bowls, salads &amp; juices in Kolkata
              </h1>
              <p className="stitch-hero-desc">
                Hand-cut in Salt Lake every dawn. Zero added sugar, zero preservatives.
              </p>
              <div className="stitch-hero-ctas">
                <Link to="/menu" className="btn btn-primary sh-cta-primary">
                  <span>Order menu</span>
                  <ArrowRight size={17} />
                </Link>
                <Link to="/plans" className="btn btn-secondary sh-cta-secondary">
                  <span>Morning plans</span>
                </Link>
              </div>
            </div>

            <div className="stitch-hero-media">
              <img
                src="/images/products/tropical_fruit_bowl.webp"
                alt="Tropical Fruit Bowl with mango, kiwi, and pomegranate"
                width="420"
                height="420"
                loading="eager"
                fetchPriority="high"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/products/tropical_fruit_bowl.png';
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
