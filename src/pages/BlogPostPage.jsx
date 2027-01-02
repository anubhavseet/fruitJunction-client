import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { ArrowLeft, ArrowRight, Clock, Phone } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import NotFoundPage from './NotFoundPage';
import { GET_BLOG_POST, GET_BLOG_POSTS } from '../lib/graphql/queries';
import { BLOG_META, BLOG_POSTS, getBlogPostBySlug } from '../data/blogPosts';
import { getBlogSeoTitle, mergeBlogPosts, normalizeBlogPost } from '../utils/blogContent';
import {
  CATEGORY_PAGES,
  LOCALITY_PAGES,
  PHONE_DISPLAY,
  PHONE_E164,
  SITE_URL,
  WHATSAPP_URL,
} from '../data/seoPages';
import './InfoPages.css';

function formatDate(iso) {
  const dt = new Date(`${iso}T00:00:00Z`);
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function getLinkLabel(path) {
  if (path === '/plans') return 'Morning Subscription Plans';
  if (path === '/menu') return 'Full Menu';
  const cat = CATEGORY_PAGES.find((c) => c.path === path);
  if (cat) return cat.name;
  const loc = LOCALITY_PAGES.find((l) => l.path === path);
  if (loc) return `${loc.name} (${loc.pincode})`;
  return path;
}

export default function BlogPostPage() {
  const { slug } = useParams();

  const { data: postData, loading } = useQuery(GET_BLOG_POST, {
    variables: { slug },
    skip: !slug,
    fetchPolicy: 'cache-and-network',
  });

  const { data: listData } = useQuery(GET_BLOG_POSTS, {
    fetchPolicy: 'cache-first',
  });

  const fallbackPost = useMemo(() => getBlogPostBySlug(slug), [slug]);

  const post = useMemo(() => {
    if (postData?.blogPost) return normalizeBlogPost(postData.blogPost);
    if (fallbackPost) return normalizeBlogPost(fallbackPost);
    return null;
  }, [postData, fallbackPost]);

  const relatedPosts = useMemo(() => {
    if (!post) return [];
    const pool = mergeBlogPosts(listData?.blogPosts, BLOG_POSTS)
      .map(normalizeBlogPost)
      .filter(Boolean);
    return pool.filter((p) => p.slug !== post.slug).slice(0, 3);
  }, [post, listData]);

  const schema = useMemo(() => {
    if (!post) return null;
    const graph = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}${BLOG_META.path}` },
          { '@type': 'ListItem', position: 3, name: post.title, item: `${SITE_URL}${post.path}` },
        ],
      },
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.metaDescription,
        image: [`${SITE_URL}${post.coverImage}`],
        datePublished: post.publishedAt,
        dateModified: post.publishedAt,
        inLanguage: 'en-IN',
        articleSection: post.category,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `${SITE_URL}${post.path}`,
        },
        author: {
          '@type': 'Organization',
          name: 'Fruit Junction',
          url: `${SITE_URL}/`,
        },
        publisher: {
          '@type': 'Organization',
          name: 'Fruit Junction',
          url: `${SITE_URL}/`,
        },
      },
    ];

    if (post.faqs?.length) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: post.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      });
    }

    return { '@context': 'https://schema.org', '@graph': graph };
  }, [post]);

  if (!post && loading) {
    return (
      <div className="info-page-wrapper">
        <Header />
        <main className="info-page-main blog-post-main">
          <p className="info-page-lead" role="status" aria-live="polite">
            Loading article...
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!post) {
    return <NotFoundPage />;
  }

  return (
    <div className="info-page-wrapper">
      <SEO
        title={post.seoTitle || getBlogSeoTitle(post)}
        description={post.metaDescription}
        path={post.path}
        image={post.coverImage}
        type="article"
        schema={schema}
      />
      <Header />

      <main className="info-page-main blog-post-main">
        <nav className="info-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to={BLOG_META.path}>Blog</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{post.category}</span>
        </nav>

        <article className="blog-article">
          <header className="blog-article-header">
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
            <h1>{post.title}</h1>
            <p className="info-page-lead">{post.excerpt}</p>
            <div className="blog-cover-wrap">
              <img
                src={post.coverImage}
                alt={post.coverAlt}
                width="920"
                height="520"
                loading="eager"
              />
            </div>
          </header>

          <div className="info-card blog-article-body">
            {post.sections.map((section, secIdx) => (
              <section key={section.heading || secIdx} className="blog-section">
                {section.heading && <h2>{section.heading}</h2>}
                {section.paragraphs?.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
                {section.bullets?.length > 0 && (
                  <ul>
                    {section.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                {section.callout && (
                  <aside className="blog-callout">
                    <strong>{section.callout.title}</strong>
                    <p>{section.callout.text}</p>
                  </aside>
                )}
              </section>
            ))}

            <div className="blog-article-contact">
              Questions or custom orders? Call{' '}
              <a href={`tel:${PHONE_E164}`}>
                <Phone size={14} style={{ verticalAlign: '-2px', marginRight: '0.2rem' }} />
                {PHONE_DISPLAY}
              </a>{' '}
              or{' '}
              <a
                href={`${WHATSAPP_URL}?text=${encodeURIComponent(`Hi Fruit Junction, I just read "${post.title}" and would like to know more.`)}`}
                target="_blank"
                rel="noreferrer"
              >
                message us on WhatsApp
              </a>
              .
            </div>
          </div>

          <section className="info-cta-band" aria-labelledby="blog-post-cta">
            <div>
              <h2 id="blog-post-cta">{post.cta.heading}</h2>
              <p>{post.cta.text}</p>
            </div>
            <div className="info-cta-actions">
              <Link to={post.cta.primaryTo} className="btn btn-primary">
                {post.cta.primaryLabel} <ArrowRight size={15} aria-hidden="true" />
              </Link>
              {post.cta.secondaryTo && (
                <Link to={post.cta.secondaryTo} className="btn btn-secondary">
                  {post.cta.secondaryLabel}
                </Link>
              )}
            </div>
          </section>

          {post.faqs?.length > 0 && (
            <section className="seo-section" aria-labelledby="blog-faq-heading">
              <h2 id="blog-faq-heading" className="seo-subhead">Frequently asked questions</h2>
              <div className="faq-list" style={{ maxWidth: '100%' }}>
                {post.faqs.map((faq) => (
                  <details key={faq.q} className="faq-item">
                    <summary>
                      <span>{faq.q}</span>
                      <span className="faq-chevron" aria-hidden="true">+</span>
                    </summary>
                    <div className="faq-answer">{faq.a}</div>
                  </details>
                ))}
              </div>
            </section>
          )}

          <section className="seo-section" aria-label="Related menu and delivery zones">
            <h2 className="seo-subhead">Explore related pages</h2>
            <div className="seo-chip-row">
              {post.relatedCategories?.map((catPath) => (
                <Link key={catPath} to={catPath} className="seo-chip">
                  {getLinkLabel(catPath)}
                </Link>
              ))}
              {post.relatedLocalities?.map((locPath) => (
                <Link key={locPath} to={locPath} className="seo-chip">
                  {getLinkLabel(locPath)}
                </Link>
              ))}
            </div>
          </section>
        </article>

        <section className="seo-section" aria-labelledby="blog-related-heading">
          <div className="seo-section-head">
            <h2 id="blog-related-heading">More from the journal</h2>
            <Link to={BLOG_META.path} className="seo-inline-link">
              <ArrowLeft size={14} style={{ verticalAlign: '-2px', marginRight: '0.2rem' }} />
              All articles
            </Link>
          </div>
          <div className="blog-related-grid">
            {relatedPosts.map((item) => (
              <article key={item.slug} className="blog-related-card">
                <span className="blog-category-pill">{item.category}</span>
                <h3>
                  <Link to={item.path}>{item.title}</Link>
                </h3>
                <p>{item.readTime}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
