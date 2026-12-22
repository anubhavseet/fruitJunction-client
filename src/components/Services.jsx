const Services = () => {
  const services = [
    {
      id: 1,
      title: 'Fast local delivery',
      description: 'Freshly packed fruit bowls and juices reach your doorstep across Kolkata the same morning.',
      icon: '🚚',
      bg: '#FFE8CC',
      features: ['Same-day delivery', 'Morning 6–9 AM slots', 'Live order status'],
    },
    {
      id: 2,
      title: 'Zero preservatives',
      description: 'No added sugar, salt, or artificial color. Prepared fresh after you place the order.',
      icon: '🍊',
      bg: '#FFF3BF',
      features: ['Made fresh daily', 'Triple-ozonated wash', 'Food-grade sealed'],
    },
    {
      id: 3,
      title: 'Handpicked produce',
      description: 'Every batch is selected from local markets and trusted farms for peak ripeness.',
      icon: '✨',
      bg: '#E6F7ED',
      features: ['Morning quality check', 'Seasonal varieties', 'Chilled handling'],
    },
    {
      id: 4,
      title: 'Custom & diet boxes',
      description: 'Diabetic-friendly bowls, pregnancy-safe salads, and office or family fruit baskets.',
      icon: '🥗',
      bg: '#FFEDD5',
      features: ['Pause or skip anytime', 'Family & office packs', 'Dietary notes welcome'],
    },
  ];

  return (
    <section id="services" className="services">
      <div className="container">
        <div className="section-header">
          <span className="section-label">Why Fruit Junction</span>
          <h2 className="section-title">
            Harvested fresh, <span className="highlight">packed with care</span>
          </h2>
          <p className="section-subtitle">
            Simple, hygienic fruit delivery built around busy Kolkata mornings.
          </p>
        </div>

        <div className="services-grid">
          {services.map((service) => (
            <div key={service.id} className="service-card">
              <div className="service-icon" style={{ backgroundColor: service.bg }}>
                {service.icon}
              </div>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-description">{service.description}</p>
              <ul className="service-features">
                {service.features.map((feature) => (
                  <li key={feature}>
                    <span className="feature-check">✓</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
