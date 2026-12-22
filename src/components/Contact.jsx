import { useState } from 'react';
import { toast } from 'sonner';
import { ArrowRight } from 'lucide-react';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Message received! Our Kolkata team will reach out shortly.');
    setFormData({ name: '', email: '', phone: '', message: '' });
  };

  const contactInfo = [
    { icon: '📍', title: 'Service area', info: 'Kolkata, West Bengal', link: '#contact' },
    { icon: '📞', title: 'Phone / WhatsApp', info: '+91 7890437011', link: 'tel:+917890437011' },
    { icon: '✉️', title: 'Email', info: 'fruitjunction.in@gmail.com', link: 'mailto:fruitjunction.in@gmail.com' },
    { icon: '🕒', title: 'Hours', info: 'Mon–Sat: 6 AM – 8 PM', link: '#contact' },
  ];

  return (
    <section id="contact" className="contact-section">
      <div className="container">
        <div className="section-header">
          <span className="section-label">Get in touch</span>
          <h2 className="section-title">
            Questions, custom boxes, <span className="highlight">or bulk orders?</span>
          </h2>
          <p className="section-subtitle">
            Drop us a note and we’ll get back quickly.
          </p>
        </div>

        <div className="contact-content">
          <div>
            <div className="contact-info-grid">
              {contactInfo.map((item) => (
                <div key={item.title} className="contact-info-card">
                  <div className="contact-icon-wrapper">{item.icon}</div>
                  <h4>{item.title}</h4>
                  <a href={item.link}>{item.info}</a>
                </div>
              ))}
            </div>
          </div>

          <div className="contact-form-wrapper">
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="contact-name">Full name</label>
                <input
                  type="text"
                  id="contact-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  placeholder="Your name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-email">Email address</label>
                <input
                  type="email"
                  id="contact-email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-phone">Phone number</label>
                <input
                  type="tel"
                  id="contact-phone"
                  name="phone"
                  inputMode="numeric"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-message">Message</label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows="4"
                  placeholder="Tell us about your order or question..."
                />
              </div>

              <button type="submit" className="submit-btn">
                <span>Send message</span>
                <ArrowRight size={18} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
