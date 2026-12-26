import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import './InfoPages.css';

export default function NotFoundPage() {
  return (
    <div className="info-page-wrapper">
      <SEO
        title="Page Not Found | Fruit Junction"
        description="The page you were looking for does not exist on Fruit Junction."
        path="/404"
        noindex
      />
      <Header />
      <main className="info-page-main" style={{ textAlign: 'center', paddingTop: 'calc(var(--header-h) + var(--safe-top) + 4rem)' }}>
        <span className="info-page-eyebrow">404</span>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.85rem, 4vw, 2.75rem)', margin: '0 0 0.75rem' }}>
          This bowl isn&apos;t on our menu
        </h1>
        <p className="info-page-lead" style={{ margin: '0 auto 2rem' }}>
          The link you opened may have moved or been mistyped. Browse today&apos;s fresh fruit bowls,
          protein salads, or morning subscription plans instead.
        </p>
        <div className="info-cta-actions" style={{ justifyContent: 'center' }}>
          <Link to="/menu" className="btn btn-primary">Browse full menu</Link>
          <Link to="/plans" className="btn btn-secondary">View morning plans</Link>
          <Link to="/delivery-areas" className="btn btn-secondary">Kolkata delivery areas</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
