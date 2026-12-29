import { Link } from 'react-router-dom';
import '../pages/InfoPages.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="footer-contact" className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="footer-brand-top">
              <h2 className="footer-logo">Fruit Junction</h2>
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
              Fresh fruit bowls, protein salads &amp; cold-pressed juices prepared daily across Kolkata.
            </p>
          </div>

          <div className="footer-col">
            <h3 className="footer-title">Explore</h3>
            <ul className="footer-links">
              <li><Link to="/menu">Full menu</Link></li>
              <li><Link to="/plans">Morning plans</Link></li>
              <li><Link to="/delivery-areas">Delivery areas</Link></li>
              <li><Link to="/why-fruit-junction">Why Fruit Junction</Link></li>
              <li><Link to="/blog">Blog</Link></li>
              <li><Link to="/#about">Our story</Link></li>
              <li><Link to="/#faq">FAQ</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-title">Categories</h3>
            <ul className="footer-links">
              <li><Link to="/fruit-bowls-kolkata">Fruit bowls</Link></li>
              <li><Link to="/mixed-fruit-box-kolkata">Mixed fruit boxes</Link></li>
              <li><Link to="/fruit-salad-delivery-kolkata">Fruit salads</Link></li>
              <li><Link to="/protein-salads-kolkata">Protein salads</Link></li>
              <li><Link to="/cold-pressed-juices-kolkata">Cold-pressed juices</Link></li>
              <li><Link to="/order-fresh-juice-online-kolkata">Order juice online</Link></li>
              <li><Link to="/detox-drinks-kolkata">Detox drinks</Link></li>
              <li><Link to="/sprouts-salad-kolkata">Healthy sprouts</Link></li>
              <li><Link to="/corporate-fruit-boxes-kolkata">Corporate boxes</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-title">Delivery Areas</h3>
            <ul className="footer-links">
              <li><Link to="/delivery/salt-lake">Salt Lake (700091)</Link></li>
              <li><Link to="/delivery/new-town">New Town (700156)</Link></li>
              <li><Link to="/delivery/park-street">Park Street (700016)</Link></li>
              <li><Link to="/delivery/ballygunge">Ballygunge (700019)</Link></li>
              <li><Link to="/delivery/behala">Behala (700034)</Link></li>
              <li><Link to="/delivery/dum-dum">Dum Dum (700028)</Link></li>
            </ul>
          </div>

          <div className="footer-contact-col">
            <h3 className="footer-title">Contact</h3>
            <ul className="footer-contact">
              <li><span>📍</span><span>Salt Lake &amp; Across Kolkata, WB</span></li>
              <li><span>📞</span><a href="tel:+917890437011">+91 7890437011</a></li>
              <li><span>✉️</span><a href="mailto:fruitjunction.in@gmail.com">fruitjunction.in@gmail.com</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} Fruit Junction. All rights reserved.</p>
          <nav className="footer-legal-links" aria-label="Legal policies">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/refund-policy">Refund Policy</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
