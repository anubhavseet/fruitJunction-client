import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { ArrowRight, Clock } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { GET_BLOG_POSTS } from '../lib/graphql/queries';
import { BLOG_META, BLOG_POSTS } from '../data/blogPosts';
import { mergeBlogPosts, normalizeBlogPost } from '../utils/blogContent';
import { CATEGORY_PAGES, LOCALITY_PAGES, SITE_URL } from '../data/seoPages';
import './InfoPages.css';

function formatDate(iso) {
  const dt = new Date(`${iso}T00:00:00Z`);
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function BlogIndexPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { data } = useQuery(GET_BLOG_POSTS, { fetchPolicy: 'cache-and-network' });

  // Merge live published posts from GraphQL with local seed articles so new guides always surface
  const posts = useMemo(() => {
    const raw = mergeBlogPosts(data?.blogPosts, BLOG_POSTS);
    return raw.map(normalizeBlogPost).filter(Boolean);
  }, [data]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(posts.map((p) => p.category)))],
    [posts],
  );

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'All') return posts;
    return posts.filter((post) => post.category === selectedCategory);
  }, [posts, selectedCategory]);

  const schema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}${BLOG_META.path}` },
          ],
        },
        {
          '@type': 'Blog',
          name: BLOG_META.title,
          description: BLOG_META.description,
          url: `${SITE_URL}${BLOG_META.path}`,
          inLanguage: 'en-IN',
          publisher: {
            '@type': 'Organization',
            name: 'Fruit Junction',
            url: `${SITE_URL}/`,
          },
          blogPost: posts.map((post) => ({
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.metaDescription,
            url: `${SITE_URL}${post.path}`,
            datePublished: post.publishedAt,
            dateModified: post.publishedAt,
            image: `${SITE_URL}${post.coverImage}`,
          })),
        },
      ],
    }),
    [posts],
  );

  return (
    <div className="info-page-wrapper">
      <SEO
        title={BLOG_META.title}
        description={BLOG_META.description}
        path={BLOG_META.path}
        schema={schema}
      />
      <Header />

      <main className="info-page-main seo-landing-main">
        <nav className="info-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Blog</span>
        </nav>

        <header className="info-page-hero">
          <span className="info-page-eyebrow">{BLOG_META.eyebrow}</span>
          <h1>{BLOG_META.h1}</h1>
          <p className="info-page-lead">{BLOG_META.lead}</p>
        </header>

        <div className="blog-filter-row" role="tablist" aria-label="Filter articles by category">
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`blog-filter-chip${isActive ? ' active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            );
          })}
        </div>

        <section className="blog-grid" aria-label="Articles">
          {filteredPosts.map((post) => (
            <article key={post.slug} className="blog-card">
              <Link to={post.path} className="blog-card-media" tabIndex={-1} aria-hidden="true">
                <img
                  src={post.coverImage}
                  alt={post.coverAlt}
                  width="640"
                  height="400"
                  loading="lazy"
                />
              </Link>
              <div className="blog-card-body">
                <div className="blog-card-meta">
                  <span className="blog-category-pill">{post.category}</span>
                  <span className="blog-meta-dot" aria-hidden="true">·</span>
                  <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                  <span className="blog-meta-dot" aria-hidden="true">·</span>
                  <span className="blog-read-time">
                    <Clock size={13} aria-hidden="true" />
                    {post.readTime}
                  </span>
                </div>
                <h2>
                  <Link to={post.path}>{post.title}</Link>
                </h2>
                <p>{post.excerpt}</p>
                <Link to={post.path} className="blog-card-cta">
                  Read article <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </section>

        <section className="info-cta-band" aria-labelledby="blog-index-cta">
          <div>
            <h2 id="blog-index-cta">Ready for 6–9 AM fresh delivery in Kolkata?</h2>
            <p>
              Try our 7-Day Fresh Trial (₹799) or explore monthly Mon–Sat plans starting at ₹1,999 with zero added sugar.
            </p>
          </div>
          <div className="info-cta-actions">
            <Link to="/plans" className="btn btn-primary">
              View morning plans
            </Link>
            <Link to="/menu" className="btn btn-secondary">
              Browse full menu
            </Link>
          </div>
        </section>

        <section className="seo-section" aria-label="Explore categories">
          <h2 className="seo-subhead">Shop by category</h2>
          <div className="seo-chip-row">
            {CATEGORY_PAGES.map((cat) => (
              <Link key={cat.slug} to={cat.path} className="seo-chip">
                {cat.name}
              </Link>
            ))}
          </div>
        </section>

        <section className="seo-section" aria-label="Kolkata delivery zones">
          <h2 className="seo-subhead">Morning delivery zones in Kolkata</h2>
          <div className="seo-chip-row">
            {LOCALITY_PAGES.map((loc) => (
              <Link key={loc.slug} to={loc.path} className="seo-chip">
                {loc.name} ({loc.pincode})
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
