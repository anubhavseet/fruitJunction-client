import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import './InfoPages.css';

export default function PrivacyPolicyPage() {
  return (
    <div className="info-page-wrapper">
      <SEO
        title="Privacy Policy | Fruit Junction"
        description="Read how Fruit Junction collects, uses, and protects your personal information when you order fresh fruits, salads, juices, and subscriptions in Kolkata."
        path="/privacy-policy"
      />
      <Header />

      <main className="info-page-main">
        <nav className="info-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Privacy Policy</span>
        </nav>

        <header className="info-page-hero">
          <span className="info-page-eyebrow">Legal</span>
          <h1>Privacy Policy</h1>
          <p className="info-updated">Last updated: December 24, 2026</p>
        </header>

        <article className="info-card">
          <h2>1. Information We Collect</h2>
          <p>
            When you place an order, subscribe to a morning plan, or create an account on{' '}
            <strong>fruitjunction.in</strong>, we collect only what is needed to fulfill your
            delivery: your name, phone number, email address, delivery address, pincode, and order
            history.
          </p>

          <h2>2. Payments &amp; Security</h2>
          <p>
            Online payments are processed securely through <strong>Razorpay</strong>. Fruit Junction
            does not store your card number, CVV, UPI PIN, or net-banking credentials on our
            servers.
          </p>

          <h2>3. How We Use Your Information</h2>
          <ul>
            <li>To prepare and deliver your fruit bowls, salads, juices, and subscription boxes.</li>
            <li>To send order confirmations, delivery updates, and morning-slot reminders via WhatsApp, SMS, or email.</li>
            <li>To improve our menu, delivery routes, and website experience using analytics tools such as Google Analytics / Google Tag Manager.</li>
            <li>To prevent fraud and comply with applicable Indian laws.</li>
          </ul>

          <h2>4. Cookies &amp; Analytics</h2>
          <p>
            We use essential storage (such as your cart and selected Kolkata delivery zone) along
            with analytics and advertising measurement tags to understand site traffic and improve
            our campaigns. You can disable cookies in your browser settings at any time.
          </p>

          <h2>5. Sharing Your Data</h2>
          <p>
            We do not sell your personal information. We share only the minimum required data with
            trusted service providers (payment gateway, delivery partners, and messaging/analytics
            platforms) strictly to operate Fruit Junction.
          </p>

          <h2>6. Contact &amp; Data Requests</h2>
          <p>
            To update or request deletion of your account data, email{' '}
            <a href="mailto:fruitjunction.in@gmail.com">fruitjunction.in@gmail.com</a> or call/WhatsApp{' '}
            <a href="tel:+917890437011">+91 7890437011</a>.
          </p>
        </article>
      </main>

      <Footer />
    </div>
  );
}
