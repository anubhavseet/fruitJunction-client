import { Link } from 'react-router-dom';
import {
  Sun,
  Hand,
  Sparkles,
  Droplets,
  ShieldCheck,
  Zap,
  Leaf,
  HeartPulse,
  Dumbbell,
  Repeat,
  Phone,
  Mail,
  ArrowRight,
  Users,
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import {
  SITE_URL,
  PHONE_E164,
  PHONE_DISPLAY,
  CONTACT_EMAIL,
  WHATSAPP_URL,
  WHY_PAGE,
  LOCALITY_PAGES,
} from '../data/seoPages';
import './InfoPages.css';

const QUALITY_PILLARS = [
  {
    icon: Hand,
    title: 'Handpicked, every day.',
    text: 'We choose our fruit by hand, one piece at a time. If it isn’t ripe, sweet and firm, it doesn’t go in your bowl.',
  },
  {
    icon: Sun,
    title: 'Cut fresh, the same morning.',
    text: 'Your bowl is prepared in the early hours and delivered within hours. It is never sitting in a fridge for days.',
  },
  {
    icon: Sparkles,
    title: 'Zero added sugar.',
    text: 'The sweetness you taste is the fruit itself. Nothing is poured in to disguise it.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero preservatives.',
    text: 'Nothing artificial, nothing to keep it looking fresh. It is fresh because it is fresh.',
  },
];

const HEALTH_BENEFITS = [
  {
    icon: Zap,
    title: 'Natural energy.',
    text: 'Fruit gives you steady energy from natural sugars and fibre, without the crash that comes from packaged snacks and sweet drinks.',
  },
  {
    icon: Leaf,
    title: 'Better digestion.',
    text: 'Fibre from whole fruit keeps your gut working well, which is something juices from concentrate simply cannot offer.',
  },
  {
    icon: HeartPulse,
    title: 'Vitamins and antioxidants.',
    text: 'A colourful bowl of fruit is one of the easiest ways to get vitamin C, potassium and other nutrients your body needs every day.',
  },
  {
    icon: Dumbbell,
    title: 'Protein that keeps you full.',
    text: 'Our paneer salads give you real protein, so you stay satisfied through the morning and avoid mid-day snacking.',
  },
  {
    icon: Droplets,
    title: 'Hydration.',
    text: 'Many fruits are mostly water. A morning bowl or juice is an easy way to start the day well hydrated.',
  },
  {
    icon: Repeat,
    title: 'A habit that sticks.',
    text: 'When healthy food arrives at your door, eating well stops being a daily decision. It just happens.',
  },
];

const AUDIENCE_LIST = [
  'Busy professionals who want a real breakfast without the effort',
  'Gym-goers who need clean protein and fresh fruit',
  'Families who want their children eating more fruit',
  'Anyone trying to cut down on sugar, junk and packaged food',
];

export default function WhyFruitJunctionPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Why Fruit Junction', item: `${SITE_URL}${WHY_PAGE.path}` },
        ],
      },
      {
        '@type': 'AboutPage',
        name: WHY_PAGE.title,
        description: WHY_PAGE.description,
        url: `${SITE_URL}${WHY_PAGE.path}`,
        inLanguage: 'en-IN',
        mainEntity: {
          '@type': 'FoodEstablishment',
          name: 'Fruit Junction',
          url: `${SITE_URL}/`,
          telephone: PHONE_E164,
          email: CONTACT_EMAIL,
          slogan: 'Fresh Fruits, Fresh Life.',
          servesCuisine: ['Healthy Food', 'Fruit Bowls', 'Salads', 'Cold-Pressed Juices'],
          areaServed: LOCALITY_PAGES.map((loc) => ({
            '@type': 'PostalAddress',
            addressLocality: `${loc.name}, Kolkata`,
            addressRegion: 'West Bengal',
            postalCode: loc.pincode,
            addressCountry: 'IN',
          })),
        },
      },
    ],
  };

  return (
    <div className="info-page-wrapper">
      <SEO
        title={WHY_PAGE.title}
        description={WHY_PAGE.description}
        path={WHY_PAGE.path}
        schema={schema}
      />
      <Header />

      <main className="info-page-main seo-landing-main">
        <nav className="info-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Why Fruit Junction</span>
        </nav>

        <header className="info-page-hero why-hero">
          <span className="info-page-eyebrow">Our Promise</span>
          <h1>Why Fruit Junction</h1>
          <p className="info-page-lead why-tagline">
            Fresh fruit bowls, protein salads and cold-pressed juices, at your door in Kolkata
            between <strong>6 and 9 AM</strong>.
          </p>
          <div className="info-cta-actions" style={{ marginTop: '1.35rem' }}>
            <Link to="/menu" className="btn btn-primary">
              Order fresh menu <ArrowRight size={16} />
            </Link>
            <Link to="/plans" className="btn btn-secondary">
              View morning plans
            </Link>
          </div>
        </header>

        <section className="info-card" aria-labelledby="why-morning-heading">
          <h2 id="why-morning-heading">Your morning, sorted</h2>
          <p>
            Most of us skip a proper breakfast. The alarm goes off, the traffic builds, and a
            biscuit with chai becomes the plan. Fruit Junction exists to fix that. Every morning,
            before your day gets busy, a fresh, hand-cut fruit bowl, a protein-rich salad or a
            cold-pressed juice arrives at your door. No shopping, no chopping, no waiting.
          </p>
          <p style={{ marginBottom: 0 }}>
            We deliver across{' '}
            <Link to="/delivery/salt-lake">Salt Lake</Link>,{' '}
            <Link to="/delivery/new-town">New Town</Link>,{' '}
            <Link to="/delivery/park-street">Park Street</Link> and the rest of{' '}
            <Link to="/delivery-areas">Kolkata</Link>, between 6 and 9 AM.
          </p>
        </section>

        <section className="seo-section" aria-labelledby="why-fruit-heading">
          <h2 id="why-fruit-heading" className="seo-subhead">Why our fruit is the best</h2>
          <div className="why-grid-2">
            {QUALITY_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="why-card">
                  <div className="why-icon-badge" aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="info-card why-callout" aria-labelledby="why-quality-heading">
          <h2 id="why-quality-heading">Why our quality is different</h2>
          <p>
            We are not a restaurant that happens to sell fruit salad. Fruit and healthy food are
            all we do, so every step is built around freshness: how we source, how we cut, how we
            pack and how fast we deliver.
          </p>
          <p style={{ marginBottom: 0 }}>
            Every order is packed with care, delivered on time, and made from ingredients we would
            happily feed our own families.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginTop: '1.25rem' }}>
            <figure style={{ margin: 0 }}>
              <img
                src="/images/packaging/fruit-junction-box-lid-sleeve.webp"
                alt="Fruit Junction sealed tamper-evident fresh fruit box sleeve in Kolkata"
                width="600"
                height="400"
                loading="lazy"
                style={{ width: '100%', height: 'auto', borderRadius: '12px', objectFit: 'cover', display: 'block' }}
              />
              <figcaption style={{ marginTop: '0.4rem', fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                Sealed food-grade morning delivery box with custom sleeve
              </figcaption>
            </figure>
            <figure style={{ margin: 0 }}>
              <img
                src="/images/packaging/fruit-junction-sticker-label.webp"
                alt="Fruit Junction freshness seal label showing zero added sugar and dawn prep"
                width="600"
                height="400"
                loading="lazy"
                style={{ width: '100%', height: 'auto', borderRadius: '12px', objectFit: 'cover', display: 'block' }}
              />
              <figcaption style={{ marginTop: '0.4rem', fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                Date-stamped freshness sticker before morning dispatch
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="seo-section" aria-labelledby="why-health-heading">
          <h2 id="why-health-heading" className="seo-subhead">What it does for your health</h2>
          <div className="why-grid-3">
            {HEALTH_BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="why-card">
                  <div className="why-icon-badge why-icon-green" aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="info-card" aria-labelledby="why-audience-heading">
          <h2 id="why-audience-heading" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={20} aria-hidden="true" style={{ color: 'var(--citrus-orange)' }} />
            Who loves Fruit Junction
          </h2>
          <ul className="why-audience-list">
            {AUDIENCE_LIST.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        <section className="info-cta-band why-final-cta" aria-labelledby="why-try-heading">
          <div>
            <h2 id="why-try-heading">Try it tomorrow morning</h2>
            <p>
              Order online at <Link to="/" className="seo-inline-link">fruitjunction.in</Link>, or
              call us on{' '}
              <a href={`tel:${PHONE_E164}`} className="seo-inline-link">
                <Phone size={14} style={{ verticalAlign: '-2px', marginRight: '0.2rem' }} />
                {PHONE_DISPLAY}
              </a>
              . You can also write to us at{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="seo-inline-link">
                <Mail size={14} style={{ verticalAlign: '-2px', marginRight: '0.2rem' }} />
                {CONTACT_EMAIL}
              </a>
              .
            </p>
            <p className="why-slogan">Fresh Fruits, Fresh Life.</p>
          </div>
          <div className="info-cta-actions">
            <Link to="/plans" className="btn btn-primary">
              Start 7-day trial · ₹799
            </Link>
            <a
              href={`${WHATSAPP_URL}?text=${encodeURIComponent('Hi Fruit Junction, I would like to try fresh fruit bowls tomorrow morning.')}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
            >
              Order on WhatsApp
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
