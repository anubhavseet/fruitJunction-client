import { Link } from 'react-router-dom';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { useBackground } from '../context/BackgroundContext';
import { Check, Calendar, Sparkles, RefreshCw, Truck } from 'lucide-react';

const Subscription = () => {
  const [sectionRef, isVisible] = useScrollAnimation({ threshold: 0.1, once: true });
  const { currentBackground } = useBackground();

  const plans = [
    {
      id: 1,
      badge: 'Most Popular',
      title: 'Daily Detox & Immunity',
      duration: 'Weekly & Monthly Plans',
      price: '₹799',
      period: 'per week',
      desc: 'Raw cold-pressed detox juices delivered fresh to your doorstep every morning.',
      features: [
        'Amla Anar, Green Cooler, Loki Detox',
        'Cold-pressed fresh daily (No Sugar)',
        'Delivered every morning before 8 AM',
        'Pause, resume, or cancel anytime',
        'Free door delivery across Kolkata'
      ],
      popular: true,
      tag: 'Detox Juices'
    },
    {
      id: 2,
      badge: 'Health Enthusiast',
      title: 'Fruit Bowls & Protein Salads',
      duration: 'Weekly & Monthly Plans',
      price: '₹1,299',
      period: 'per week',
      desc: 'Nutritious meal-replacement salads and handpicked fresh fruit bowls crafted daily.',
      features: [
        'Paneer protein salad & exotic fruit bowls',
        'Triple-ozonated hygienic preparation',
        'Delivered fresh at your preferred mealtime',
        'Customizable dressing & toppings',
        'Free delivery across Kolkata'
      ],
      popular: false,
      tag: 'Bowls & Salads'
    },
    {
      id: 3,
      badge: 'Daily Wellness',
      title: 'Superfood Seeds & Dry Fruits',
      duration: 'Monthly Plan',
      price: '₹1,499',
      period: 'per month',
      desc: 'Curated premium dried berries, roasted nuts, and superfood seed mixes delivered weekly.',
      features: [
        'California almonds, walnuts & roasted seeds',
        'Portion-controlled hygienic packaging',
        'Weekly fresh replenish box',
        'Rich in Omega-3, protein & antioxidants',
        'Free shipping included'
      ],
      popular: false,
      tag: 'Nuts & Seeds'
    }
  ];

  return (
    <section
      id="subscription"
      className="subscription-section"
      ref={sectionRef}
      style={{
        padding: '5rem 0',
        background: `linear-gradient(135deg, ${currentBackground.colors[0]}dd, ${currentBackground.colors[1]}dd)`,
        transition: 'background 1.5s ease-in-out'
      }}
    >
      <div className="container">
        <div className={`section-header fade-in-up ${isVisible ? 'animate-on-scroll' : ''}`}>
          <div className="section-title-wrapper">
            <span className="section-label">Flexible Plans</span>
            <h2 className="section-title animated-title">
              <span className="title-line">Subscribe to Health,</span>
              <span className="title-line highlight">Delivered Every Day!</span>
            </h2>
          </div>
          <p className="section-subtitle">
            Enjoy weekly & monthly subscription boxes delivered fresh across Kolkata with complete flexibility to pause or customize anytime.
          </p>
        </div>

        {/* Benefits bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '2rem',
            margin: '2rem auto 3rem auto',
            maxWidth: '900px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#1e293b', fontWeight: '600', fontSize: '0.95rem' }}>
            <Truck size={20} color="#ea580c" />
            <span>Fast Delivered in Kolkata</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#1e293b', fontWeight: '600', fontSize: '0.95rem' }}>
            <RefreshCw size={20} color="#16a34a" />
            <span>Pause or Resume Anytime</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#1e293b', fontWeight: '600', fontSize: '0.95rem' }}>
            <Sparkles size={20} color="#f59e0b" />
            <span>100% Zero Added Preservatives</span>
          </div>
        </div>

        {/* Plan Cards Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '2rem',
            marginTop: '1.5rem'
          }}
        >
          {plans.map((plan, index) => (
            <div
              key={plan.id}
              className={`subscription-card fade-in-up ${isVisible ? 'animate-on-scroll' : ''}`}
              style={{
                animationDelay: `${index * 0.15}s`,
                background: '#ffffff',
                borderRadius: '24px',
                padding: '2.5rem 2rem',
                border: plan.popular ? '2px solid #ea580c' : '1px solid rgba(226, 232, 240, 0.9)',
                boxShadow: plan.popular
                  ? '0 20px 40px rgba(234, 88, 12, 0.12)'
                  : '0 10px 30px rgba(0, 0, 0, 0.05)',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              {plan.popular && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-14px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'linear-gradient(135deg, #ea580c, #f97316)',
                    color: '#ffffff',
                    padding: '0.35rem 1.25rem',
                    borderRadius: '50px',
                    fontSize: '0.8rem',
                    fontWeight: '800',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    boxShadow: '0 4px 12px rgba(234, 88, 12, 0.3)'
                  }}
                >
                  {plan.badge}
                </span>
              )}

              <div>
                <span
                  style={{
                    display: 'inline-block',
                    background: '#fff7ed',
                    color: '#ea580c',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '8px',
                    marginBottom: '0.75rem'
                  }}
                >
                  {plan.tag}
                </span>

                <h3 style={{ fontSize: '1.35rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.4rem' }}>
                  {plan.title}
                </h3>
                <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '1.5rem', lineHeight: '1.5' }}>
                  {plan.desc}
                </p>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem', marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '2.2rem', fontWeight: '900', color: '#0f172a' }}>{plan.price}</span>
                  <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>/{plan.period}</span>
                </div>

                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1.25rem', marginBottom: '1.5rem' }}>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {plan.features.map((feat, fIdx) => (
                      <li key={fIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.9rem', color: '#334155' }}>
                        <Check size={16} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <Link
                to={`/menu?category=${encodeURIComponent(plan.tag === 'Detox Juices' ? 'Detox & Wellness Drinks' : plan.tag === 'Bowls & Salads' ? 'Fresh Fruit Bowls' : 'Healthy Dry Fruits & Nuts')}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  width: '100%',
                  padding: '0.9rem',
                  borderRadius: '12px',
                  background: plan.popular
                    ? 'linear-gradient(135deg, #ea580c, #f97316)'
                    : '#0f172a',
                  color: '#ffffff',
                  fontWeight: '700',
                  fontSize: '0.95rem',
                  textDecoration: 'none',
                  textAlign: 'center',
                  transition: 'transform 0.2s ease',
                  boxShadow: plan.popular ? '0 4px 14px rgba(234, 88, 12, 0.3)' : 'none'
                }}
              >
                <span>Subscribe Plan</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Subscription;

