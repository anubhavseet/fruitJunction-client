import Header from '../components/Header';
import Hero from '../components/Hero';
import ProductCategories from '../components/ProductCategories';
import Products from '../components/Products';
import Subscription from '../components/Subscription';
import About from '../components/About';
import Testimonials from '../components/Testimonials';
import FAQ from '../components/FAQ';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { HOME_FAQS, SITE_URL } from '../data/seoPages';

const HOME_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'Fruit Junction',
      url: `${SITE_URL}/`,
      inLanguage: 'en-IN',
    },
    {
      '@type': 'FAQPage',
      mainEntity: HOME_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.aText,
        },
      })),
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <SEO
        title="Fruit Junction | Fresh Fruit Bowls, Salads & Juices Delivered in Kolkata"
        description="Morning-fresh cut fruit bowls, high-protein paneer salads, detox drinks, and cold-pressed juices delivered 6–9 AM across Salt Lake, New Town, Park Street & Kolkata. Zero added sugar."
        path="/"
        schema={HOME_SCHEMA}
      />
      <Header />
      <main className="home-main-stack">
        <Hero />
        <ProductCategories />
        <Products />
        <Subscription />
        <About />
        <Testimonials />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
