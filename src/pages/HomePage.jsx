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
        title="Fruit Junction Kolkata | Cut Fruits, Mixed Fruit Boxes, Salads & Juice Delivery"
        description="Order fresh cut fruits, mixed fruit boxes, fruit salads, paneer salads & cold-pressed juices online in Kolkata. 6–9 AM delivery across Salt Lake, New Town, Park Street & Ballygunge. From ₹89."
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
