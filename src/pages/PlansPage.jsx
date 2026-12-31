import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { GET_SUBSCRIPTION_PLANS } from '../lib/graphql/queries';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { CORE_PAGES, SITE_URL } from '../data/seoPages';
import { getOfferValidityDates } from '../utils/productSchema';
import { Clock, PauseCircle, CheckCircle2, Sun } from 'lucide-react';

const FALLBACK_PLANS = [
  {
    id: 'fallback-trial',
    slug: 'trial-7-day',
    name: '7-Day Fresh Trial',
    tag: 'Starter',
    description: '7 daily cut-fruit bowls · ~₹114/day',
    price: 799,
    periodLabel: '7 days',
    durationDays: 7,
    features: [
      'Rotating seasonal fruit bowls + fresh juices',
      'No sugar, no preservatives, packed same morning',
      'Delivered between 6:00–9:00 AM across Kolkata',
    ],
    popular: false,
  },
  {
    id: 'fallback-solo',
    slug: 'solo-morning',
    name: 'Solo Morning',
    description: '26 Mon–Sat single fruit bowls · ~₹77/day',
    price: 1999,
    periodLabel: 'mo',
    durationDays: 26,
    features: [
      '26 morning deliveries (Mon–Sat)',
      'Choice of daily cut-fruit bowl or 300ml juice',
      'Skip or pause anytime with auto rollover',
    ],
    popular: false,
  },
  {
    id: 'fallback-health',
    slug: 'health-routine',
    name: 'Health Routine',
    badge: 'Most popular',
    description: '26 Mon–Sat morning drops (1 bowl + 1 juice/sprout)',
    price: 3000,
    periodLabel: 'month',
    durationDays: 26,
    features: [
      '26 Mon–Sat morning drops (1 bowl + 1 juice/sprout)',
      'Rotating seasonal menu · Zero added sugar',
      'Free insulated doorstep bag in Salt Lake & New Town',
    ],
    popular: true,
  },
  {
    id: 'fallback-family',
    slug: 'family-basket',
    name: 'Family Basket',
    description: '26 drops for 3–4 people · Bowls + juices',
    price: 5499,
    periodLabel: 'mo',
    durationDays: 26,
    features: [
      '26 family-sized morning deliveries (Mon–Sat)',
      'Whole seasonal fruits + fresh juices & bowls',
      'Priority 6:00–8:00 AM delivery slot',
    ],
    popular: false,
  },
];

export default function PlansPage() {
  const [slot, setSlot] = useState('SLOT_6_8_AM');
  const { data } = useQuery(GET_SUBSCRIPTION_PLANS, { fetchPolicy: 'cache-first' });
  const plans = data?.subscriptionPlans?.length ? data.subscriptionPlans : FALLBACK_PLANS;

  const flagship = plans.find((p) => p.popular) || plans.find((p) => p.slug === 'health-routine') || plans[0];
  const others = plans.filter((p) => p.id !== flagship.id);
  const perDay = flagship.durationDays ? Math.round(Number(flagship.price) / flagship.durationDays) : 115;

  const { validFrom, priceValidUntil } = getOfferValidityDates();
  const plansSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Morning Plans', item: `${SITE_URL}/plans` },
        ],
      },
      {
        '@type': 'OfferCatalog',
        name: 'Fruit Junction Morning Subscription Plans',
        itemListElement: plans.map((p) => ({
          '@type': 'Offer',
          name: p.name,
          description: p.description,
          price: Number(p.price),
          priceCurrency: 'INR',
          validFrom,
          priceValidUntil,
          url: `${SITE_URL}/subscribe/${p.slug}`,
          availability: 'https://schema.org/InStock',
        })),
      },
    ],
  };

  return (
    <div className="plans-page-wrapper">
      <SEO
        title={CORE_PAGES[2].title}
        description={CORE_PAGES[2].description}
        path="/plans"
        schema={plansSchema}
      />
      <Header />

      <main className="plans-main-content">
        <section className="plans-hero-head">
          <h1>Fresh fruit at your door, every morning</h1>
          <div className="plans-trust-pills">
            <span className="sh-pill sh-pill-sun">
              <Clock size={14} className="sh-sun-icon" />
              <span>6–9 AM drop</span>
            </span>
            <span className="sh-pill sh-pill-green">
              <PauseCircle size={14} />
              <span>Pause or skip before 8 PM</span>
            </span>
          </div>
        </section>

        <section className="plans-slot-section" aria-labelledby="slot-heading">
          <h2 id="slot-heading" className="plans-slot-label">Preferred Kolkata drop slot</h2>
          <div className="plans-slot-group" role="radiogroup" aria-label="Delivery time slot">
            <button
              type="button"
              role="radio"
              aria-checked={slot === 'SLOT_6_8_AM'}
              className={`plans-slot-btn ${slot === 'SLOT_6_8_AM' ? 'active' : ''}`}
              onClick={() => setSlot('SLOT_6_8_AM')}
            >
              <Sun size={15} />
              <span>6:00 – 8:00 AM</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={slot === 'SLOT_8_9_AM'}
              className={`plans-slot-btn ${slot === 'SLOT_8_9_AM' ? 'active' : ''}`}
              onClick={() => setSlot('SLOT_8_9_AM')}
            >
              <span>8:00 – 9:00 AM</span>
            </button>
          </div>
        </section>

        <div className="plans-layout-grid">
          <article className="plan-flagship-card">
            <div className="plan-flagship-top">
              <span className="bento-badge-yellow" style={{ background: 'var(--sun-yellow)' }}>
                {flagship.badge || 'Most popular'}
              </span>
              <span className="plan-per-day price-num">~₹{perDay}/day</span>
            </div>

            <div className="plan-flagship-head">
              <h2>{flagship.name}</h2>
              <div className="plan-flagship-price">
                <strong className="price-num">₹{Number(flagship.price).toLocaleString('en-IN')}</strong>
                <span>/{flagship.periodLabel || 'month'}</span>
              </div>
            </div>

            <ul className="plan-flagship-list">
              {(flagship.features || []).map((feat, idx) => (
                <li key={idx}>
                  <CheckCircle2 size={17} />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <Link
              to={`/subscribe/${flagship.slug}`}
              state={{ slot }}
              className="btn btn-primary plan-flagship-cta"
            >
              Start {flagship.name}
            </Link>
          </article>

          <div className="plans-compact-stack">
            {others.map((plan) => {
              const pPerDay = plan.durationDays ? Math.round(Number(plan.price) / plan.durationDays) : null;
              const previewFeature = (plan.features || [])[1] || (plan.features || [])[0] || plan.description;
              return (
                <article key={plan.id} className="plan-compact-card">
                  <div className="plan-compact-copy">
                    <div className="plan-compact-title-row">
                      <h3>{plan.name}</h3>
                      {plan.tag && <span className="plan-starter-chip">{plan.tag}</span>}
                    </div>
                    <p className="price-num">
                      {plan.durationDays} Mon–Sat drops{pPerDay ? ` · ~₹${pPerDay}/day` : ''}
                    </p>
                    {previewFeature && (
                      <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                        {previewFeature}
                      </p>
                    )}
                  </div>
                  <div className="plan-compact-right">
                    <strong className="price-num">
                      ₹{Number(plan.price).toLocaleString('en-IN')}
                      {plan.durationDays > 7 ? '/mo' : ''}
                    </strong>
                    <Link
                      to={`/subscribe/${plan.slug}`}
                      state={{ slot }}
                      className="plan-select-pill"
                    >
                      Select
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <section
          aria-label="How morning subscriptions work"
          style={{
            marginTop: '1.75rem',
            background: '#fff',
            border: '1px solid var(--border-color)',
            borderRadius: '20px',
            padding: '1.25rem 1.4rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))',
            gap: '1rem',
          }}
        >
          <div>
            <strong style={{ display: 'block', fontSize: '0.92rem', color: 'var(--ink)' }}>
              Mon–Sat morning drops
            </strong>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
              Sundays are excluded automatically. Every pass counts exact delivery days, not calendar days.
            </p>
          </div>
          <div>
            <strong style={{ display: 'block', fontSize: '0.92rem', color: 'var(--ink)' }}>
              8:00 PM IST cutoff
            </strong>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
              Skip a day, pause, or change your slot before 8 PM for next morning. Skipped days roll over automatically.
            </p>
          </div>
          <div>
            <strong style={{ display: 'block', fontSize: '0.92rem', color: 'var(--ink)' }}>
              One-time prepaid pass
            </strong>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
              No surprise auto-debits. Pay securely via Razorpay and renew only when you are ready.
            </p>
          </div>
        </section>

        <section
          aria-label="Fruit Junction morning subscription vs quick-commerce comparison"
          style={{
            marginTop: '1.5rem',
            background: '#fff',
            border: '1px solid var(--border-color)',
            borderRadius: '20px',
            padding: '1.35rem 1.4rem',
          }}
        >
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', margin: '0 0 0.35rem', color: 'var(--ink)' }}>
            How Daily Morning Subscriptions Compare in Kolkata
          </h2>
          <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
            Honest breakdown of cost, prep freshness, and convenience across ways Kolkata residents get daily morning fruit.
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', minWidth: '540px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left', color: 'var(--ink)' }}>
                  <th style={{ padding: '0.6rem 0.5rem' }}>Option</th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>Daily Cost</th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>Prep Time</th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>Hygiene &amp; Sugar</th>
                  <th style={{ padding: '0.6rem 0.5rem' }}>Delivery Slot</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fff7ed' }}>
                  <td style={{ padding: '0.65rem 0.5rem', fontWeight: 700, color: '#9a3412' }}>Fruit Junction Pass</td>
                  <td style={{ padding: '0.65rem 0.5rem', fontWeight: 700 }}>~₹77 – ₹115/day</td>
                  <td style={{ padding: '0.65rem 0.5rem' }}>Hand-cut 4:30 AM same day</td>
                  <td style={{ padding: '0.65rem 0.5rem' }}>Triple-ozonated · Zero sugar</td>
                  <td style={{ padding: '0.65rem 0.5rem' }}>Free 6–9 AM Mon–Sat</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.65rem 0.5rem', fontWeight: 600 }}>Quick-Commerce / Aggregators</td>
                  <td style={{ padding: '0.65rem 0.5rem' }}>₹150 – ₹280+/day with fees</td>
                  <td style={{ padding: '0.65rem 0.5rem' }}>Overnight cold-stored trays</td>
                  <td style={{ padding: '0.65rem 0.5rem' }}>Varies by dark store / outlet</td>
                  <td style={{ padding: '0.65rem 0.5rem' }}>Manual reorder + fees</td>
                </tr>
                <tr>
                  <td style={{ padding: '0.65rem 0.5rem', fontWeight: 600 }}>DIY Home Market Prep</td>
                  <td style={{ padding: '0.65rem 0.5rem' }}>₹90 – ₹160/day</td>
                  <td style={{ padding: '0.65rem 0.5rem' }}>45 min wash, peel &amp; clean</td>
                  <td style={{ padding: '0.65rem 0.5rem' }}>DIY sink wash · High spoilage</td>
                  <td style={{ padding: '0.65rem 0.5rem' }}>Self market trip</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
