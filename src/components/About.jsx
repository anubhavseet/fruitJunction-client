import { Link } from 'react-router-dom';

const About = () => {
  const stats = [
    { number: '5,000+', label: 'Happy customers' },
    { number: '10,000+', label: 'Orders delivered' },
    { number: '50+', label: 'Fresh varieties' },
    { number: '4.9', label: 'Average rating' },
  ];

  const values = [
    {
      icon: '🌱',
      title: '100% natural',
      description: 'No preservatives, artificial sweeteners, or color added.',
    },
    {
      icon: '🏆',
      title: 'Quality checked',
      description: 'Handpicked fresh every morning for ripeness and taste.',
    },
    {
      icon: '🧼',
      title: 'Triple-washed',
      description: 'Hygienic ozonated wash and sealed food-grade packaging.',
    },
    {
      icon: '🌍',
      title: 'Eco-conscious',
      description: 'Thoughtful packaging built to keep fruit crisp and reduce waste.',
    },
  ];

  return (
    <section id="about" className="about">
      <div className="container">
        <div className="section-header">
          <span className="section-label">Our story</span>
          <h2 className="section-title">
            Real fruit, prepared <span className="highlight">before sunrise</span>
          </h2>
          <p className="section-subtitle">
            Making healthy mornings effortless across Kolkata neighborhoods.
          </p>
        </div>

        <div className="about-content">
          <div>
            <div className="intro-highlight">
              <p className="about-description large">
                At <strong>Fruit Junction</strong>, we wake up early to source the best seasonal
                produce, wash and cut it hygienically, and deliver it straight to your door —
                ready to eat with zero prep.
              </p>
            </div>

            <div className="about-stats">
              {stats.map((stat) => (
                <div key={stat.label} className="stat-card-home">
                  <div className="stat-number">{stat.number}</div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="about-values">
              {values.map((value) => (
                <div key={value.title} className="value-item">
                  <div className="value-icon-wrapper">{value.icon}</div>
                  <div>
                    <h3 className="value-title">{value.title}</h3>
                    <p className="value-description">{value.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="about-visual-card">
            <img
              src="/images/products/tropical_fruit_bowl.webp"
              alt="Fresh tropical fruit bowl by Fruit Junction"
              className="about-visual-photo"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/products/tropical_fruit_bowl.png';
              }}
            />
            <h3>Freshness you can taste</h3>
            <p>
              From cold-pressed morning juices to high-protein paneer salads, every box is sealed
              and date-stamped before leaving our Kolkata kitchen.
            </p>
            <Link to="/why-fruit-junction" className="btn btn-secondary" style={{ marginTop: '0.75rem', display: 'inline-flex' }}>
              Why Fruit Junction →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
