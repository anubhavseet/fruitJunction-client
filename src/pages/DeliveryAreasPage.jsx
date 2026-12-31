import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import {
  CATEGORY_PAGES,
  DELIVERY_AREAS_FAQS,
  LOCALITY_PAGES,
  SITE_URL,
} from '../data/seoPages';
import './InfoPages.css';

export default function DeliveryAreasPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Delivery Areas', item: `${SITE_URL}/delivery-areas` },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: DELIVERY_AREAS_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="info-page-wrapper">
      <SEO
        title="Kolkata Delivery Areas & Pincodes | Fruit Junction"
        description="Fresh cut fruit bowls, salads & cold-pressed juices delivered 6–9 AM across Salt Lake (700091), New Town (700156), Park Street (700016), Ballygunge (700019), Behala & Dum Dum."
        path="/delivery-areas"
        schema={schema}
      />
      <Header />

      <main className="info-page-main seo-landing-main">
        <nav className="info-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Delivery Areas</span>
        </nav>

        <header className="info-page-hero">
          <span className="info-page-eyebrow">Kolkata Morning Routes</span>
          <h1>Fresh Fruit &amp; Salad Delivery Areas in Kolkata</h1>
          <p className="info-page-lead">
            We hand-cut, ozonate-wash, and seal every bowl before sunrise in Salt Lake so it
            arrives chilled at your doorstep between <strong>6:00 AM and 9:00 AM (Mon–Sat)</strong>.
            Free delivery on orders above ₹299 and on all subscription plans.
          </p>
        </header>

        <section aria-label="Serviceable Kolkata pincodes" className="zones-grid">
          {LOCALITY_PAGES.map((zone) => (
            <Link key={zone.pincode} to={zone.path} className="zone-card zone-card-link">
              <div className="zone-card-top">
                <h2>{zone.name}</h2>
                <span className="zone-pin-badge price-num">{zone.pincode}</span>
              </div>
              <p>{zone.coverage}</p>
              <p><strong>Slots:</strong> 6:00–8:00 AM · 8:00–9:00 AM</p>
              <p className="zone-card-more">View {zone.name} delivery details →</p>
            </Link>
          ))}
        </section>

        <section className="seo-section" aria-labelledby="zone-schedule-heading">
          <h2 id="zone-schedule-heading" className="seo-subhead">
            6-Zone Kolkata Morning Delivery &amp; Cutoff Schedule
          </h2>
          <div className="seo-table-wrap" tabIndex={0} role="region" aria-labelledby="zone-schedule-heading">
            <table className="seo-data-table">
              <thead>
                <tr>
                  <th scope="col">Kolkata Zone</th>
                  <th scope="col">Pincode</th>
                  <th scope="col">Key Areas Covered</th>
                  <th scope="col">Morning Slots (Mon–Sat)</th>
                  <th scope="col">Zone Advantage</th>
                </tr>
              </thead>
              <tbody>
                {LOCALITY_PAGES.map((zone) => (
                  <tr key={zone.slug}>
                    <th scope="row">
                      <Link to={zone.path} className="seo-inline-link">{zone.name}</Link>
                    </th>
                    <td className="price-num">{zone.pincode}</td>
                    <td>{zone.coverage}</td>
                    <td>6:00–8:00 AM &amp; 8:00–9:00 AM</td>
                    <td>{zone.perk}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="info-card" aria-labelledby="dawn-dispatch-heading">
          <h2 id="dawn-dispatch-heading">How Our 4:30 AM – 9:00 AM Dawn Dispatch Works</h2>
          <p>
            Unlike dark-store fruit boxes packed a day ahead, Fruit Junction sources seasonal fruit
            daily and begins triple-ozonated washing and hand-cutting at 4:30 AM in our Salt Lake
            kitchen. Every bowl, 28g protein salad, and 300 ml cold-pressed juice is sealed
            airtight with zero added sugar or preservatives before morning vans depart at 6:00 AM.
          </p>
          <p>
            Subscriptions count exact Mon–Sat delivery drops (Sundays off). Pause, skip a day, or
            switch slots before <strong>8:00 PM IST</strong> from your dashboard with automatic
            day rollover under our <Link to="/refund-policy">Refund &amp; Replacement Policy</Link>.
          </p>
          <div className="seo-chip-row" style={{ marginTop: '0.85rem' }}>
            {CATEGORY_PAGES.slice(0, 6).map((cat) => (
              <Link key={cat.slug} to={cat.path} className="seo-chip">
                {cat.name}
              </Link>
            ))}
          </div>
        </section>

        <section className="seo-section" aria-labelledby="delivery-faq-heading">
          <h2 id="delivery-faq-heading" className="seo-subhead">Delivery Area FAQs</h2>
          <div className="faq-list" style={{ maxWidth: '100%' }}>
            {DELIVERY_AREAS_FAQS.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>
                  <span>{item.q}</span>
                  <span className="faq-chevron" aria-hidden="true">+</span>
                </summary>
                <div className="faq-answer">{item.a}</div>
              </details>
            ))}
          </div>
        </section>

        <section className="info-cta-band">
          <div>
            <h2>Don&apos;t see your Kolkata pincode?</h2>
            <p>
              We are actively expanding routes and welcome apartment society &amp; corporate office
              bulk orders.
            </p>
          </div>
          <div className="info-cta-actions">
            <a
              href="https://wa.me/917890437011?text=Hi%20Fruit%20Junction%2C%20do%20you%20deliver%20to%20my%20pincode%3F"
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
            >
              Check on WhatsApp
            </a>
            <Link to="/plans" className="btn btn-secondary">
              View morning plans
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
