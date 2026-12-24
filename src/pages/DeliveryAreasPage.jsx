import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { KOLKATA_ZONES } from '../utils/productMeta';
import { SITE_URL } from '../utils/analytics';
import './InfoPages.css';

const ZONE_DETAILS = {
  700091: 'Covers Salt Lake Sectors I–V, Karunamoyee, and IT office hubs. Insulated doorstep delivery bag included on Health Routine plans.',
  700156: 'Covers Action Areas I–III, Eco Park vicinity, and Rajarhat New Town residential complexes. Insulated doorstep bag included on Health Routine plans.',
  700016: 'Covers Park Street, Camac Street, Free School Street, and nearby central offices & residences.',
  700019: 'Covers Ballygunge, Gariahat, Dover Lane, and South Kolkata residential lanes.',
  700034: 'Covers Behala, Parnasree, and James Long Sarani morning routes.',
  700028: 'Covers Dum Dum, Cantonment, and nearby North Kolkata neighborhoods.',
};

export default function DeliveryAreasPage() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Delivery Areas', item: `${SITE_URL}/delivery-areas` },
    ],
  };

  return (
    <div className="info-page-wrapper">
      <SEO
        title="Kolkata Delivery Areas & Pincodes | Fruit Junction"
        description="Fresh cut fruit bowls, salads & cold-pressed juices delivered 6–9 AM across Salt Lake (700091), New Town (700156), Park Street (700016), Ballygunge (700019), Behala & Dum Dum."
        path="/delivery-areas"
        schema={breadcrumbSchema}
      />
      <Header />

      <main className="info-page-main">
        <nav className="info-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Delivery Areas</span>
        </nav>

        <header className="info-page-hero">
          <span className="info-page-eyebrow">Kolkata Morning Routes</span>
          <h1>Fresh Fruit &amp; Salad Delivery Areas in Kolkata</h1>
          <p className="info-page-lead">
            We hand-cut, ozonate-wash, and seal every bowl before sunrise so it arrives chilled at
            your doorstep between <strong>6:00 AM and 9:00 AM (Mon–Sat)</strong>. Free delivery on
            orders above ₹299 and on all subscription plans.
          </p>
        </header>

        <section aria-label="Serviceable Kolkata pincodes" className="zones-grid">
          {KOLKATA_ZONES.map((zone) => (
            <article key={zone.pincode} className="zone-card">
              <div className="zone-card-top">
                <h2>{zone.label}</h2>
                <span className="zone-pin-badge price-num">{zone.pincode}</span>
              </div>
              <p>{ZONE_DETAILS[zone.pincode] || 'Morning delivery available Mon–Sat, 6:00–9:00 AM.'}</p>
              <p><strong>Slots:</strong> 6:00–8:00 AM · 8:00–9:00 AM</p>
            </article>
          ))}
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
