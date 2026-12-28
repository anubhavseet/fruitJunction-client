import { Link } from 'react-router-dom';
import '../pages/InfoPages.css';

const FAQS = [
  {
    q: 'Which areas of Kolkata does Fruit Junction deliver to?',
    a: (
      <>
        We deliver across Salt Lake (700091), New Town (700156), Park Street (700016),
        Ballygunge (700019), Behala (700034), and Dum Dum (700028). See full timings on our{' '}
        <Link to="/delivery-areas">Kolkata delivery areas page</Link> or WhatsApp us at{' '}
        <a href="https://wa.me/917890437011" target="_blank" rel="noreferrer">+91 7890437011</a>{' '}
        to check a nearby pincode.
      </>
    ),
  },
  {
    q: 'What time do morning deliveries arrive?',
    a: 'All fresh fruit bowls, protein salads, and cold-pressed juices are prepared before sunrise and delivered Monday to Saturday in two slots: 6:00–8:00 AM or 8:00–9:00 AM.',
  },
  {
    q: 'Do you add sugar, preservatives, or artificial colors?',
    a: 'Never. Every fruit bowl, salad, detox drink, and juice is 100% natural, triple-ozonated washed, and sealed fresh the same morning with zero added sugar or preservatives.',
  },
  {
    q: 'How do monthly subscriptions, skips, and pauses work?',
    a: (
      <>
        Subscriptions are prepaid one-time passes (no surprise auto-debits) covering exact Mon–Sat
        delivery days — Sundays are skipped automatically. You can skip or pause a morning drop
        anytime before <strong>8:00 PM IST</strong> the previous evening, and skipped days roll
        over automatically. Read full details in our{' '}
        <Link to="/refund-policy">Refund &amp; Cancellation Policy</Link>.
      </>
    ),
  },
  {
    q: 'Is delivery free?',
    a: 'Yes — delivery is free on single orders above ₹299 and on all morning subscription plans across our Kolkata delivery zones.',
  },
  {
    q: 'Can we order corporate fruit boxes or bulk office orders?',
    a: (
      <>
        Yes! We supply offices, gyms, and events across Salt Lake Sector V, New Town, and Central
        Kolkata. Message us on{' '}
        <a href="https://wa.me/917890437011" target="_blank" rel="noreferrer">WhatsApp (+91 7890437011)</a>{' '}
        or email <a href="mailto:fruitjunction.in@gmail.com">fruitjunction.in@gmail.com</a> for custom quotes.
      </>
    ),
  },
  {
    q: 'Where can I order fresh cut fruits and mixed fruit boxes near me in Kolkata?',
    a: (
      <>
        Order fresh cut fruits and <Link to="/mixed-fruit-box-kolkata">mixed fruit boxes in Kolkata</Link>{' '}
        online (starting at ₹209) or try our <Link to="/plans">7-Day Fresh Trial (₹799)</Link> with
        6–9 AM doorstep delivery across Salt Lake, New Town, Park Street, Ballygunge, Behala, and Dum Dum.
      </>
    ),
  },
  {
    q: 'Can I order fresh cold-pressed juice online for morning delivery in Kolkata?',
    a: (
      <>
        Yes — <Link to="/order-fresh-juice-online-kolkata">order fresh cold-pressed juice online in Kolkata</Link>{' '}
        starting at ₹89 per 300 ml bottle, pressed at dawn with zero added water, sugar, or preservatives.
      </>
    ),
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="faq-section" aria-labelledby="faq-heading">
      <div className="container">
        <div className="section-header">
          <span className="section-label">Questions</span>
          <h2 id="faq-heading" className="section-title">
            Frequently asked <span className="highlight">questions</span>
          </h2>
          <p className="section-subtitle">
            Everything you need to know about our morning drops, hygiene, and subscriptions.
          </p>
        </div>

        <div className="faq-list">
          {FAQS.map((item) => (
            <details key={item.q} className="faq-item">
              <summary>
                <span>{item.q}</span>
                <span className="faq-chevron" aria-hidden="true">+</span>
              </summary>
              <div className="faq-answer">{item.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
