import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="footer-contact" className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="footer-brand-top">
              <h3 className="footer-logo">Fruit Junction</h3>
              <div className="social-links">
                <a
                  href="https://wa.me/917890437011"
                  target="_blank"
                  rel="noreferrer"
                  className="social-link"
                  aria-label="WhatsApp Fruit Junction"
                >
                  💬
                </a>
                <a
                  href="tel:+917890437011"
                  className="social-link"
                  aria-label="Call Fruit Junction"
                >
                  📞
                </a>
                <a
                  href="mailto:fruitjunction.in@gmail.com"
                  className="social-link"
                  aria-label="Email Fruit Junction"
                >
                  ✉️
                </a>
              </div>
            </div>
            <p className="footer-description">
              Fresh fruit bowls, protein salads & cold-pressed juices prepared daily across Kolkata.
            </p>
          </div>

          <div className="footer-col">
            <h4 className="footer-title">Explore</h4>
            <ul className="footer-links">
              <li><Link to="/menu">Full menu</Link></li>
              <li><Link to="/plans">Morning plans</Link></li>
              <li><a href="/#about">Our story</a></li>
              <li><a href="#footer-contact">Contact us</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-title">Categories</h4>
            <ul className="footer-links">
              <li><Link to="/menu?category=Fresh%20Fruit%20Bowls">Fruit bowls</Link></li>
              <li><Link to="/menu?category=Healthy%20Salads">Healthy salads</Link></li>
              <li><Link to="/menu?category=Fresh%20%26%20Healthy%20Juices">Fresh juices</Link></li>
              <li><Link to="/menu?category=Detox%20%26%20Wellness%20Drinks">Detox drinks</Link></li>
            </ul>
          </div>

          <div className="footer-contact-col">
            <h4 className="footer-title">Contact</h4>
            <ul className="footer-contact">
              <li><span>📍</span><span>Kolkata, WB</span></li>
              <li><span>📞</span><a href="tel:+917890437011">+91 7890437011</a></li>
              <li><span>✉️</span><a href="mailto:fruitjunction.in@gmail.com">fruitjunction.in@gmail.com</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} Fruit Junction. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
