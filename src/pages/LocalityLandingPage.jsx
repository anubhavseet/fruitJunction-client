import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { MapPin, Clock, Truck, Plus } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { GET_PRODUCTS } from '../lib/graphql/queries';
import { PRODUCTS_CATALOG } from '../data/productsCatalog';
import { CATEGORY_PAGES, LOCALITY_PAGES, SITE_URL, WHATSAPP_URL } from '../data/seoPages';
import { useCart } from '../context/CartContext';
import { resolveProductImage, handleProductImageError } from '../utils/imageUrl';
import { getProductImageAlt } from '../utils/productMeta';
import { getProductPath } from '../utils/slug';
import './InfoPages.css';

export default function LocalityLandingPage({ locality }) {
  const { addToCart, loading: cartLoading } = useCart();
  const { data } = useQuery(GET_PRODUCTS, { fetchPolicy: 'cache-first' });

  const popularProducts = useMemo(() => {
    const list = data?.products?.length ? data.products : PRODUCTS_CATALOG;
    return list.slice(0, 6);
  }, [data]);

  const otherLocalities = LOCALITY_PAGES.filter((l) => l.slug !== locality.slug);

  const schema = useMemo(() => {
    const graph = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Delivery Areas', item: `${SITE_URL}/delivery-areas` },
          { '@type': 'ListItem', position: 3, name: `${locality.name} (${locality.pincode})`, item: `${SITE_URL}${locality.path}` },
        ],
      },
      {
        '@type': 'Service',
        name: `Fresh Fruit Bowl & Salad Delivery in ${locality.name}, Kolkata`,
        serviceType: 'Fresh fruit bowl, protein salad & cold-pressed juice morning delivery',
        provider: {
          '@type': 'FoodEstablishment',
          name: 'Fruit Junction',
          url: `${SITE_URL}/`,
          telephone: '+917890437011',
        },
        areaServed: {
          '@type': 'PostalAddress',
          addressLocality: `${locality.name}, Kolkata`,
          addressRegion: 'West Bengal',
          postalCode: locality.pincode,
          addressCountry: 'IN',
        },
      },
    ];

    if (locality.faqs?.length) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: locality.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      });
    }

    return { '@context': 'https://schema.org', '@graph': graph };
  }, [locality]);

  return (
    <div className="info-page-wrapper">
      <SEO
        title={locality.title}
        description={locality.description}
        path={locality.path}
        schema={schema}
      />
      <Header />

      <main className="info-page-main seo-landing-main">
        <nav className="info-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/delivery-areas">Delivery Areas</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{locality.name} ({locality.pincode})</span>
        </nav>

        <header className="info-page-hero">
          <span className="info-page-eyebrow">Kolkata · Pincode {locality.pincode}</span>
          <h1>{locality.h1}</h1>
          <p className="info-page-lead">{locality.lead}</p>
          <div className="info-cta-actions" style={{ marginTop: '1.25rem' }}>
            <Link to="/plans" className="btn btn-primary">
              Start morning plan in {locality.name}
            </Link>
            <a
              href={`${WHATSAPP_URL}?text=${encodeURIComponent(`Hi Fruit Junction, I want to order fresh fruit bowls in ${locality.name} (${locality.pincode}).`)}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
            >
              Order on WhatsApp
            </a>
          </div>
        </header>

        <section className="zones-grid" aria-label={`${locality.name} delivery details`}>
          <article className="zone-card">
            <div className="zone-card-top">
              <h2><MapPin size={16} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />Areas Covered</h2>
              <span className="zone-pin-badge price-num">{locality.pincode}</span>
            </div>
            <p>{locality.coverage}</p>
          </article>
          <article className="zone-card">
            <h2><Clock size={16} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />Morning Slots</h2>
            <p>Monday to Saturday · <strong>6:00–8:00 AM</strong> &amp; <strong>8:00–9:00 AM</strong>. Sundays skipped automatically on subscriptions.</p>
          </article>
          <article className="zone-card">
            <h2><Truck size={16} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />Delivery Perk</h2>
            <p>{locality.perk}</p>
          </article>
        </section>

        <section className="info-card">
          <h2>Dawn-Fresh Nutrition Delivered in {locality.name}</h2>
          <p>{locality.editorialCopy}</p>
          {locality.dispatchHub && <p>{locality.dispatchHub}</p>}
          {locality.localHighlights?.length > 0 && (
            <ul className="seo-highlight-list" style={{ marginTop: '0.85rem' }}>
              {locality.localHighlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          <div className="seo-chip-row" style={{ marginTop: '1rem' }}>
            {CATEGORY_PAGES.map((cat) => (
              <Link key={cat.slug} to={cat.path} className="seo-chip">
                {cat.name}
              </Link>
            ))}
          </div>
        </section>

        <section className="seo-section" aria-labelledby="loc-popular-heading">
          <div className="seo-section-head">
            <h2 id="loc-popular-heading">Popular Morning Orders in {locality.name}</h2>
            <Link to="/menu" className="seo-inline-link">Full menu →</Link>
          </div>
          <div className="seo-product-grid">
            {popularProducts.map((prod) => {
              const effectivePrice = prod.salePrice ?? prod.price;
              const imgSrc = resolveProductImage(prod.imageUrl, prod);
              return (
                <article key={prod.id} className="seo-product-card">
                  <Link to={getProductPath(prod)} className="seo-product-link">
                    <div className="seo-product-img-wrap">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={getProductImageAlt(prod, `${locality.name}, Kolkata`)}
                          width="240"
                          height="240"
                          loading="lazy"
                          onError={(e) => handleProductImageError(e, prod.imageUrl)}
                        />
                      ) : (
                        <span className="img-fallback-glyph">🥗</span>
                      )}
                    </div>
                    <h3>{prod.name}</h3>
                  </Link>
                  <div className="seo-product-foot">
                    <span className="deal-price price-num">₹{effectivePrice}</span>
                    <button
                      type="button"
                      className="quick-add-pill"
                      disabled={cartLoading || prod.inStock === false}
                      onClick={() => addToCart(prod.id, 1, prod)}
                    >
                      <Plus size={15} />
                      <span>Add</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {locality.faqs?.length > 0 && (
          <section className="seo-section" aria-labelledby="loc-faq-heading">
            <h2 id="loc-faq-heading" className="seo-subhead">FAQs for {locality.name} ({locality.pincode})</h2>
            <div className="faq-list" style={{ maxWidth: '100%' }}>
              {locality.faqs.map((item) => (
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
        )}

        <section className="seo-section" aria-label="Nearby Kolkata delivery zones">
          <h2 className="seo-subhead">Other Kolkata Delivery Zones</h2>
          <div className="seo-chip-row">
            {otherLocalities.map((loc) => (
              <Link key={loc.slug} to={loc.path} className="seo-chip">
                {loc.name} ({loc.pincode})
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
