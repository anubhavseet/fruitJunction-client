import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import './InfoPages.css';

export default function RefundPolicyPage() {
  return (
    <div className="info-page-wrapper">
      <SEO
        title="Refund, Cancellation & Delivery Policy | Fruit Junction"
        description="Learn about Fruit Junction's 8 PM skip/pause cutoff, automatic rollover days, quality guarantee, and refund timelines for Kolkata orders."
        path="/refund-policy"
      />
      <Header />

      <main className="info-page-main">
        <nav className="info-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Refund &amp; Cancellation Policy</span>
        </nav>

        <header className="info-page-hero">
          <span className="info-page-eyebrow">Policy</span>
          <h1>Refund &amp; Cancellation Policy</h1>
          <p className="info-updated">Last updated: December 24, 2026</p>
        </header>

        <article className="info-card">
          <h2>1. Single Orders</h2>
          <ul>
            <li>You may cancel a single order before morning preparation begins by calling or WhatsApping <a href="tel:+917890437011">+91 7890437011</a>.</li>
            <li>Because cut fruits and fresh juices are perishable, orders that have already been prepared or dispatched cannot be cancelled.</li>
          </ul>

          <h2>2. Morning Subscription Skips &amp; Pauses</h2>
          <ul>
            <li>Skip any delivery day, pause your plan, or switch between 6–8 AM and 8–9 AM slots before <strong>8:00 PM IST</strong> the previous evening from your dashboard.</li>
            <li>Every skipped day rolls over automatically to extend your plan end date — you never lose a paid drop.</li>
            <li>Sundays are automatically excluded from all Mon–Sat plans.</li>
          </ul>

          <h2>3. Quality Guarantee &amp; Replacements</h2>
          <p>
            If any item arrives damaged, spilled, missing, or below our freshness standard, share a
            quick photo on WhatsApp at{' '}
            <a href="https://wa.me/917890437011" target="_blank" rel="noreferrer">+91 7890437011</a>{' '}
            within <strong>4 hours of delivery</strong>. We will arrange a free replacement drop,
            credit, or refund right away.
          </p>

          <h2>4. Refund Timelines</h2>
          <p>
            Approved refunds for prepaid Razorpay orders are initiated within 1–2 business days and
            typically reflect in your original payment method within <strong>5–7 business days</strong>{' '}
            depending on your bank or UPI provider.
          </p>

          <h2>5. Unreachable Deliveries</h2>
          <p>
            If our delivery partner cannot reach you or access your gate/building during the chosen
            morning slot after calling, we will leave the sealed box at security (if permitted) or
            contact you via WhatsApp. Perishable items missed due to wrong address or unavailable
            recipient are non-refundable.
          </p>
        </article>
      </main>

      <Footer />
    </div>
  );
}
