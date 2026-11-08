import { Link } from 'react-router-dom';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { useBackground } from '../context/BackgroundContext';
import { ArrowRight } from 'lucide-react';

const ProductCategories = () => {
  const [sectionRef, isVisible] = useScrollAnimation({ threshold: 0.1, once: true });
  const { currentBackground } = useBackground();

  // Updated categories as per requirements
  const categories = [
    {
      id: 1,
      name: 'Fresh Fruit Bowls',
      count: 4,
      image: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=500&h=500&fit=crop',
      color: '#FFCDD2'
    },
    {
      id: 2,
      name: 'Healthy Salads',
      count: 4,
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&h=500&fit=crop',
      color: '#C8E6C9'
    },
    {
      id: 3,
      name: 'Healthy Sprouts',
      count: 3,
      image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&h=500&fit=crop',
      color: '#DCEDC8'
    },
    {
      id: 4,
      name: 'Fresh & Healthy Juices',
      count: 6,
      image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=500&h=500&fit=crop',
      color: '#FFE5B4'
    },
    {
      id: 5,
      name: 'Healthy Dry Fruits & Nuts',
      count: 4,
      image: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=500&h=500&fit=crop',
      color: '#FFECB3'
    },
    {
      id: 6,
      name: 'Healthy Seeds',
      count: 3,
      image: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=500&h=500&fit=crop',
      color: '#E0F2FE'
    },
    {
      id: 7,
      name: 'Detox & Wellness Drinks',
      count: 5,
      image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=500&h=500&fit=crop',
      color: '#E1BEE7'
    },
  ];

  return (
    <section 
      id="product-categories" 
      className="product-categories" 
      ref={sectionRef}
      style={{
        background: `linear-gradient(135deg, ${currentBackground.colors[0]}dd, ${currentBackground.colors[1]}dd)`,
        transition: 'background 1.5s ease-in-out'
      }}
    >
      <div className="container">
        <div className={`section-header fade-in-up ${isVisible ? 'animate-on-scroll' : ''}`}>
          <div className="section-title-wrapper">
            <span className="section-label">Product Categories</span>
            <h2 className="section-title animated-title">
              <span className="title-line">Fresh Picks,</span>
              <span className="title-line highlight">Endless Choices!</span>
            </h2>
          </div>
          <p className="section-subtitle">
            Click on any category to explore our wide selection of 100% fresh, organic produce and wellness items
          </p>
        </div>

        <div className="categories-grid">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              to={`/menu?category=${encodeURIComponent(category.name)}`}
              className={`category-card category-card-clickable fade-in-up ${isVisible ? 'animate-on-scroll' : ''}`}
              style={{ 
                animationDelay: `${index * 0.1}s`,
                '--category-color': category.color,
                textDecoration: 'none',
                color: 'inherit',
                display: 'block',
                cursor: 'pointer'
              }}
              title={`View all ${category.name}`}
            >
              <div className="category-image-wrapper">
                <img 
                  src={category.image} 
                  alt={category.name}
                  className="category-image"
                  loading="lazy"
                />
                <div className="category-overlay">
                  <span className="category-explore-badge">
                    Browse Category →
                  </span>
                </div>
              </div>
              <div className="category-content">
                <h3 className="category-name">{category.name}</h3>
                <p className="category-count">{category.count} items</p>
              </div>
            </Link>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
          <Link
            to="/menu"
            className="btn btn-primary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.85rem 1.8rem',
              borderRadius: '50px',
              fontWeight: '700',
              textDecoration: 'none'
            }}
          >
            <span>View All Fresh Products</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ProductCategories;
