import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import './InfoPages.css';

export default function TermsPage() {
  return (
    <div className="info-page-wrapper">
      <SEO
        title="Terms & Conditions | Fruit Junction"
        description="Terms and conditions for ordering fresh fruit bowls, salads, cold-pressed juices, and prepaid morning subscription passes from Fruit Junction in Kolkata."
        path="/terms"
      />
      <Header />

      <main className="info-page-main">
        <nav className="info-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Terms &amp; Conditions</span>
        </nav>

        <header className="info-page-hero">
          <span className="info-page-eyebrow">Legal</span>
          <h1>Terms &amp; Conditions</h1>
          <p className="info-updated">Last updated: December 24, 2026</p>
        </header>

        <article className="info-card">
          <h2>1. Orders &amp; Availability</h2>
          <p>
            Fruit Junction prepares fresh, perishable food daily using seasonal produce. Menu items
            and fruit combinations may occasionally vary based on daily morning freshness and
            market availability. Prices are listed in Indian Rupees (INR).
          </p>

          <h2>2. Delivery Slots &amp; Service Area</h2>
          <p>
            Deliveries operate Monday to Saturday (6:00–9:00 AM) across serviceable Kolkata
            pincodes listed on our <Link to="/delivery-areas">Delivery Areas</Link> page. Please
            ensure accurate address details, landmark, and a reachable mobile number for smooth
            morning drops.
          </p>

          <h2>3. Morning Subscriptions</h2>
          <p>
            All subscription plans (7-Day Trial, Solo Morning, Health Routine, and Family Basket)
            are one-time prepaid passes covering exact Mon–Sat delivery days with no automatic
            recurring card charges. Sundays are excluded automatically. Changes (skips, pauses, or
            slot updates) must be made before <strong>8:00 PM IST</strong> for the following morning.
          </p>

          <h2>4. Payments</h2>
          <p>
            We accept secure online payments via Razorpay (UPI, cards, net banking, wallets) and
            Cash on Delivery (COD) on eligible single orders. Subscription passes require prepaid
            payment prior to scheduling the first drop.
          </p>

          <h2>5. Freshness &amp; Consumption</h2>
          <p>
            Our bowls, salads, and juices contain zero preservatives. For best taste and food
            safety, refrigerate immediately upon delivery and consume within the same day.
          </p>

          <h2>6. Refunds &amp; Cancellations</h2>
          <p>
            Please review our <Link to="/refund-policy">Refund &amp; Cancellation Policy</Link> for
            details on skipping days, quality concerns, and refund timelines.
          </p>

          <h2>7. Contact</h2>
          <p>
            Questions about these terms? Reach us at{' '}
            <a href="mailto:fruitjunction.in@gmail.com">fruitjunction.in@gmail.com</a> or{' '}
            <a href="tel:+917890437011">+91 7890437011</a>.
          </p>
        </article>
      </main>

      <Footer />
    </div>
  );
}
