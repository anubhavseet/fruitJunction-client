import { useState, useEffect, useCallback } from 'react';

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const heroImages = [
    {
      id: 1,
      url: '/images/Banner%20for%20landing%20page.png',
      alt: 'Daily Fresh Healthy Fruits & Juice - 100% Natural & Preservative-Free',
      title: 'Daily Fresh Healthy Fruits & Juice',
      link: '#product-categories',
    },
    {
      id: 2,
      url: '/images/Banner%20fo%20landing%20page%202.png',
      alt: 'Fresh Fruits, Healthy Life - Nutritious, Refreshing, Naturally Delicious',
      title: 'Fresh Fruits, Healthy Life',
      link: '/menu',
    },
    {
      id: 3,
      url: '/images/Banner%20for%20landing%20page%203.png',
      alt: 'In Your Busy Time, We Take Care of Your Health - Fruitjunction.in',
      title: 'In Your Busy Time, We Take Care of Your Health',
      link: '#subscription',
    },
    {
      id: 4,
      url: '/images/Banner%20for%20landing%20page%204.png',
      alt: 'We Provide Diabetic Special Fruits for Diabetic Patients',
      title: 'Diabetic Special Fruits',
      link: '/menu?category=Fresh%20Fruit%20Bowls',
    },
    {
      id: 5,
      url: '/images/Banner%20for%20landing%20page%205.png',
      alt: 'We Provide Pregnancy Safe Fruits Salad for Pregnant Women',
      title: 'Pregnancy Safe Fruit Salads',
      link: '/menu?category=Healthy%20Salads',
    },
  ];

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % heroImages.length);
  }, [heroImages.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + heroImages.length) % heroImages.length);
  }, [heroImages.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      nextSlide();
    }, 4500);

    return () => clearInterval(interval);
  }, [isPaused, nextSlide]);

  const handleTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 40;
    const isRightSwipe = distance < -40;
    if (isLeftSwipe) nextSlide();
    if (isRightSwipe) prevSlide();
  };

  return (
    <section id="home" className="hero">
      <div
        className="hero-carousel-wrapper"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {heroImages.map((image, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={image.id}
              className={`hero-slide ${isActive ? 'active' : ''}`}
            >
              <a
                href={image.link}
                className="hero-slide-link"
                title={image.title}
              >
                <img
                  src={image.url}
                  alt={image.alt}
                  className="hero-banner-img"
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
              </a>
            </div>
          );
        })}

        {/* Carousel Navigation Arrows */}
        <button
          type="button"
          className="hero-nav-arrow hero-nav-prev"
          onClick={prevSlide}
          aria-label="Previous Slide"
        >
          ‹
        </button>
        <button
          type="button"
          className="hero-nav-arrow hero-nav-next"
          onClick={nextSlide}
          aria-label="Next Slide"
        >
          ›
        </button>

        {/* Carousel Indicator Dots */}
        <div className="hero-carousel-dots">
          {heroImages.map((_, index) => (
            <button
              key={index}
              className={`carousel-dot ${index === currentSlide ? 'active' : ''}`}
              onClick={() => goToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Floating Quick CTA Bar (Desktop/Tablet) */}
        <div className="hero-quick-cta">
          <a href="#product-categories" className="hero-cta-btn hero-cta-primary">
            <span>Shop Now</span>
            <span className="btn-icon">→</span>
          </a>
          <a href="/menu" className="hero-cta-btn hero-cta-secondary">
            <span>View Menu</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
