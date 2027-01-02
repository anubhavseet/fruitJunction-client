import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { ArrowRight, Clock } from 'lucide-react';
import { GET_BLOG_POSTS, GET_PRODUCTS } from '../lib/graphql/queries';
import { PRODUCTS_CATALOG } from '../data/productsCatalog';
import { BLOG_META, BLOG_POSTS } from '../data/blogPosts';
import { mergeBlogPosts, normalizeBlogPost } from '../utils/blogContent';
import { getProductPath } from '../utils/slug';

export default function HomeDiscovery() {
  const { data: productsData } = useQuery(GET_PRODUCTS, { fetchPolicy: 'cache-first' });
  const { data: blogData } = useQuery(GET_BLOG_POSTS, { fetchPolicy: 'cache-first' });

  const allProducts = useMemo(() => {
    if (productsData?.products?.length) return productsData.products;
    return PRODUCTS_CATALOG;
  }, [productsData]);

  const blogPosts = useMemo(() => {
    const raw = mergeBlogPosts(blogData?.blogPosts, BLOG_POSTS);
    return raw.map(normalizeBlogPost).filter(Boolean);
  }, [blogData]);

  return (
    <section className="home-discovery-section" aria-label="Explore all bowls, salads, juices and nutrition guides">
      <div className="container">
        <div className="home-discovery-block">
          <div className="stitch-sec-head">
            <h2>Complete Kolkata menu</h2>
            <Link to="/menu" className="stitch-see-all">
              Open interactive menu
            </Link>
          </div>
          <p className="home-discovery-lead">
            Browse every fresh cut-fruit bowl, 28g protein salad, sprout bowl, and raw cold-pressed juice prepared at 4:30 AM.
          </p>
          <ul className="home-menu-chip-list">
            {allProducts.map((prod) => (
              <li key={prod.id}>
                <Link to={getProductPath(prod)} className="home-menu-chip">
                  <span>{prod.name}</span>
                  <strong className="price-num">₹{prod.salePrice ?? prod.price}</strong>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="home-discovery-block">
          <div className="stitch-sec-head">
            <h2>Fresh Mornings Journal</h2>
            <Link to={BLOG_META.path} className="stitch-see-all">
              All guides
            </Link>
          </div>
          <div className="home-journal-grid">
            {blogPosts.map((post) => (
              <article key={post.slug} className="home-journal-card">
                <div className="home-journal-meta">
                  <span className="home-journal-cat">{post.category}</span>
                  <span className="home-journal-time">
                    <Clock size={12} aria-hidden="true" />
                    {post.readTime}
                  </span>
                </div>
                <h3>
                  <Link to={post.path}>{post.title}</Link>
                </h3>
                <Link to={post.path} className="home-journal-cta">
                  Read guide <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
