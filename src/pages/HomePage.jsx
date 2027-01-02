import Header from '../components/Header';
import Hero from '../components/Hero';
import ProductCategories from '../components/ProductCategories';
import Products from '../components/Products';
import Subscription from '../components/Subscription';
import About from '../components/About';
import Testimonials from '../components/Testimonials';
import HomeDiscovery from '../components/HomeDiscovery';
import FAQ from '../components/FAQ';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { CORE_PAGES, HOME_FAQS, SITE_URL } from '../data/seoPages';

const HOME_META = CORE_PAGES[0];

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
        title={HOME_META.title}
        description={HOME_META.description}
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
        <HomeDiscovery />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
