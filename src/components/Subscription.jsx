import { Link } from 'react-router-dom';
import { SUBSCRIPTION_PLAN_PAGES } from '../data/seoPages';

const Subscription = () => {
  return (
    <section id="subscription" className="promo-plans-section">
      <div className="container">
        <div className="promo-plans-card">
          <div className="promo-plans-top">
            <div>
              <span className="bento-badge-yellow" style={{ background: 'var(--sun-yellow)', marginBottom: '0.5rem' }}>
                Morning Plans
              </span>
              <h2 className="promo-plans-title">Fresh fruit at your door, 6–9 AM</h2>
            </div>
            <span className="promo-plans-rate price-num">~₹115/day</span>
          </div>
          <p className="promo-plans-desc">
            26 Mon–Sat drops across Salt Lake, New Town &amp; Park Street. Pause or skip anytime before 8 PM.
          </p>
          <div className="promo-plans-quick-links" aria-label="Morning subscription passes">
            {SUBSCRIPTION_PLAN_PAGES.map((plan) => (
              <Link key={plan.slug} to={plan.path} className="promo-plan-chip">
                <span>{plan.name}</span>
                <strong className="price-num">₹{plan.price.toLocaleString('en-IN')}</strong>
              </Link>
            ))}
          </div>
          <div>
            <Link to="/plans" className="btn btn-primary">
              View morning plans
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Subscription;
