import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Plus, CheckCircle2 } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { GET_PRODUCTS } from '../lib/graphql/queries';
import { PRODUCTS_CATALOG } from '../data/productsCatalog';
import { CATEGORY_PAGES, LOCALITY_PAGES, SITE_URL, WHATSAPP_URL } from '../data/seoPages';
import { useCart } from '../context/CartContext';
import { resolveProductImage, handleProductImageError } from '../utils/imageUrl';
import { getDietaryBadge, getProductImageAlt, getShortSpec } from '../utils/productMeta';
import { getProductPath } from '../utils/slug';
import './InfoPages.css';

export default function CategoryLandingPage({ page }) {
  const { addToCart, loading: cartLoading } = useCart();
  const { data } = useQuery(GET_PRODUCTS, { fetchPolicy: 'cache-first' });

  const allProducts = useMemo(() => {
    if (data?.products?.length) return data.products;
    return PRODUCTS_CATALOG;
  }, [data]);

  const products = useMemo(() => {
    if (page.isCorporate) {
      return allProducts.filter((p) =>
        ['Fresh Fruit Bowls', 'Healthy Salads', 'Fresh & Healthy Juices'].includes(p.category),
      ).slice(0, 8);
    }
    if (Array.isArray(page.includedCategories) && page.includedCategories.length > 0) {
      const allowed = page.includedCategories.map((c) => c.toLowerCase());
      return allProducts.filter((p) => allowed.includes((p.category || '').toLowerCase()));
    }
    return allProducts.filter(
      (p) => (p.category || '').toLowerCase() === page.catalogCategory.toLowerCase(),
    );
  }, [allProducts, page]);

  const siblingCategories = CATEGORY_PAGES.filter((c) => c.slug !== page.slug);

  const schema = useMemo(() => {
    const graph = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: page.name, item: `${SITE_URL}${page.path}` },
        ],
      },
      {
        '@type': 'ItemList',
        name: `${page.name} — Fruit Junction Kolkata`,
        numberOfItems: products.length,
        itemListElement: products.map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: p.name,
          url: `${SITE_URL}${getProductPath(p)}`,
        })),
      },
    ];

    if (page.faqs?.length) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: page.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      });
    }

    return { '@context': 'https://schema.org', '@graph': graph };
  }, [page, products]);

  return (
    <div className="info-page-wrapper">
      <SEO
        title={page.title}
        description={page.description}
        path={page.path}
        schema={schema}
      />
      <Header />

      <main className="info-page-main seo-landing-main">
        <nav className="info-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/menu">Menu</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{page.name}</span>
        </nav>

        <header className="info-page-hero">
          <span className="info-page-eyebrow">{page.eyebrow}</span>
          <h1>{page.h1}</h1>
          <p className="info-page-lead">{page.lead}</p>
          <div className="info-cta-actions" style={{ marginTop: '1.25rem' }}>
            {page.isCorporate ? (
              <a
                href={`${WHATSAPP_URL}?text=${encodeURIComponent('Hi Fruit Junction, I would like a corporate bulk fruit box quote in Kolkata.')}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
              >
                Request bulk quote on WhatsApp
              </a>
            ) : (
              <Link to="/plans" className="btn btn-primary">
                Start 7-day trial · ₹799
              </Link>
            )}
            <Link to="/menu" className="btn btn-secondary">
              Explore full menu
            </Link>
          </div>
        </header>

        <section className="info-card" aria-label={`Why choose our ${page.name}`}>
          <h2>{page.editorialHeading}</h2>
          <p>{page.editorialCopy}</p>
          <ul className="seo-highlight-list">
            {page.highlights.map((item) => (
              <li key={item}>
                <CheckCircle2 size={17} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {products.length > 0 && (
          <section className="seo-section" aria-labelledby="cat-products-heading">
            <div className="seo-section-head">
              <h2 id="cat-products-heading">
                {page.isCorporate ? 'Popular Corporate & Office Picks' : `Order ${page.name} in Kolkata`}
              </h2>
              <Link to="/menu" state={{ category: page.catalogCategory }} className="seo-inline-link">
                View in menu →
              </Link>
            </div>
            <div className="seo-product-grid">
              {products.map((prod) => {
                const effectivePrice = prod.salePrice ?? prod.price;
                const hasDiscount = prod.salePrice && prod.salePrice < prod.price;
                const imgSrc = resolveProductImage(prod.imageUrl, prod);
                const badge = getDietaryBadge(prod);
                return (
                  <article key={prod.id} className="seo-product-card">
                    <Link to={getProductPath(prod)} className="seo-product-link">
                      <div className="seo-product-img-wrap">
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={getProductImageAlt(prod)}
                            width="240"
                            height="240"
                            loading="lazy"
                            onError={(e) => handleProductImageError(e, prod.imageUrl)}
                          />
                        ) : (
                          <span className="img-fallback-glyph">🍊</span>
                        )}
                        <span className={`diet-chip diet-chip-${badge.tone}`}>{badge.label}</span>
                      </div>
                      <h3>{prod.name}</h3>
                      <p className="seo-product-spec">{getShortSpec(prod)}</p>
                    </Link>
                    <div className="seo-product-foot">
                      <div className="deal-price-group">
                        <span className="deal-price price-num">₹{effectivePrice}</span>
                        {hasDiscount && <span className="deal-strike price-num">₹{prod.price}</span>}
                      </div>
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
        )}

        {page.comparisonRows?.length > 0 && (
          <section className="seo-section" aria-labelledby="cat-table-heading">
            <h2 id="cat-table-heading" className="seo-subhead">
              {page.comparisonTitle || `${page.name} Menu & Pricing`}
            </h2>
            <div className="seo-table-wrap" tabIndex={0} role="region" aria-labelledby="cat-table-heading">
              <table className="seo-data-table">
                <thead>
                  <tr>
                    {(page.comparisonColumns || []).map((col) => (
                      <th key={col} scope="col">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {page.comparisonRows.map((row) => (
                    <tr key={row[0]}>
                      <th scope="row">{row[0]}</th>
                      {row.slice(1).map((cell, idx) => (
                        <td key={idx}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {page.faqs?.length > 0 && (
          <section className="seo-section" aria-labelledby="cat-faq-heading">
            <h2 id="cat-faq-heading" className="seo-subhead">Frequently asked questions</h2>
            <div className="faq-list" style={{ maxWidth: '100%' }}>
              {page.faqs.map((item) => (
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

        <section className="seo-section" aria-label="Delivering across Kolkata">
          <h2 className="seo-subhead">Morning Delivery Zones in Kolkata</h2>
          <div className="seo-chip-row">
            {LOCALITY_PAGES.map((loc) => (
              <Link key={loc.slug} to={loc.path} className="seo-chip">
                {loc.name} ({loc.pincode})
              </Link>
            ))}
          </div>
        </section>

        <section className="seo-section" aria-label="More healthy categories">
          <h2 className="seo-subhead">Explore more categories</h2>
          <div className="seo-chip-row">
            {siblingCategories.map((cat) => (
              <Link key={cat.slug} to={cat.path} className="seo-chip">
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
