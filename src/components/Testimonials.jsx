const TESTIMONIALS = [
  {
    id: 1,
    name: 'Rituparna Sen',
    rating: 5,
    text: 'Ordered the Exotic Fruit Bowl for our office team in Salt Lake. Delivered on time, chilled, and spotless packaging. Everyone loved it.',
    date: '2 days ago',
    initials: 'RS',
  },
  {
    id: 2,
    name: 'Ravindra Kumar',
    rating: 5,
    text: 'Consistent freshness every single morning. The juices taste truly cold-pressed with no extra sugar.',
    date: '3 days ago',
    initials: 'RK',
  },
  {
    id: 3,
    name: 'Anuj Sharma',
    rating: 5,
    text: 'Best spot in Kolkata for hygienic cut fruits and protein salads. Super prompt morning delivery.',
    date: '1 week ago',
    initials: 'AS',
  },
  {
    id: 4,
    name: 'Kushal Thakur',
    rating: 5,
    text: 'The Lettuce Paprika Paneer Salad is my go-to lunch now. Crisp veggies, fresh paneer, great balance.',
    date: '2 weeks ago',
    initials: 'KT',
  },
  {
    id: 5,
    name: 'Anant Mishra',
    rating: 5,
    text: 'The monthly Health Routine subscription saves me so much prep time. Skipping a day when travelling takes two taps.',
    date: '2 weeks ago',
    initials: 'AM',
  },
  {
    id: 6,
    name: 'Dr. Raksha Goyal',
    rating: 5,
    text: 'Tried the Sprout Salad from Fruit Junction — genuinely clean, fresh, and well-portioned. Easily the best salad box in Kolkata.',
    date: '3 weeks ago',
    initials: 'RG',
  },
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="testimonials">
      <div className="container">
        <div className="section-header">
          <span className="section-label">Customer reviews</span>
          <h2 className="section-title">
            Trusted by Kolkata’s <span className="highlight">morning regulars</span>
          </h2>
          <p className="section-subtitle">
            Swipe or browse what customers say about our bowls, salads, and daily deliveries.
          </p>
        </div>

        <div className="testimonials-grid">
          {TESTIMONIALS.map((item) => (
            <article key={item.id} className="testimonial-card">
              <div>
                <div className="stars" aria-label={`${item.rating} out of 5 stars`}>
                  {'★★★★★'.slice(0, item.rating)}
                </div>
                <p className="testimonial-text">“{item.text}”</p>
              </div>

              <div className="testimonial-author">
                <div className="author-avatar" aria-hidden="true">
                  {item.initials}
                </div>
                <div>
                  <h4 className="author-name">{item.name}</h4>
                  <p className="testimonial-date">{item.date}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
