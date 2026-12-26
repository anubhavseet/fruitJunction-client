import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { toast } from 'sonner';
import {
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  X,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import {
  ADMIN_GET_BLOG_POSTS,
  CREATE_BLOG_POST,
  UPDATE_BLOG_POST,
  PUBLISH_BLOG_POST,
  DELETE_BLOG_POST,
} from '../lib/graphql/queries';

const COVER_IMAGE_OPTIONS = [
  '/images/products/tropical_fruit_bowl.webp',
  '/images/products/exotic_fruit_mix.webp',
  '/images/products/creamy_fruit_bowl.webp',
  '/images/products/paneer_salad.webp',
  '/images/products/sprout_salad.webp',
  '/images/products/amla_anar_juice.webp',
  '/images/products/orange_juice.webp',
  '/images/products/pomegranate_juice.webp',
  '/images/products/watermelon_juice.webp',
  '/images/products/berry_smoothie.webp',
];

const CATEGORY_OPTIONS = [
  'Subscriptions',
  'High-Protein',
  'Detox & Wellness',
  'Corporate Wellness',
  'Seasonal Guides',
];

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const EMPTY_FORM = {
  id: null,
  title: '',
  slug: '',
  category: 'Subscriptions',
  metaDescription: '',
  excerpt: '',
  content: '',
  coverImage: COVER_IMAGE_OPTIONS[0],
  readTime: '5 min read',
  status: 'DRAFT',
  ctaLabel: 'Explore Morning Plans',
  ctaPath: '/plans',
  faqs: [],
};

export default function AdminBlogTab() {
  const { data, loading, error, refetch } = useQuery(ADMIN_GET_BLOG_POSTS, {
    fetchPolicy: 'network-only',
  });
  const [createPost, { loading: creating }] = useMutation(CREATE_BLOG_POST);
  const [updatePost, { loading: updating }] = useMutation(UPDATE_BLOG_POST);
  const [publishPost] = useMutation(PUBLISH_BLOG_POST);
  const [deletePost] = useMutation(DELETE_BLOG_POST);

  const [showModal, setShowModal] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const posts = data?.adminBlogPosts || [];
  const filteredPosts = posts.filter((p) =>
    statusFilter === 'ALL' ? true : p.status === statusFilter,
  );

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setShowModal(true);
  };

  const openEdit = (post) => {
    setForm({
      id: post.id,
      title: post.title || '',
      slug: post.slug || '',
      category: post.category || 'Subscriptions',
      metaDescription: post.metaDescription || '',
      excerpt: post.excerpt || '',
      content: post.content || '',
      coverImage: post.coverImage || COVER_IMAGE_OPTIONS[0],
      readTime: post.readTime || '5 min read',
      status: post.status || 'DRAFT',
      ctaLabel: post.ctaLabel || '',
      ctaPath: post.ctaPath || '',
      faqs: Array.isArray(post.faqs) ? post.faqs.map((f) => ({ q: f.q || '', a: f.a || '' })) : [],
    });
    setSlugTouched(true);
    setShowModal(true);
  };

  const handleTitleChange = (value) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }));
  };

  const handleFaqChange = (index, key, value) => {
    setForm((prev) => ({
      ...prev,
      faqs: prev.faqs.map((item, idx) => (idx === index ? { ...item, [key]: value } : item)),
    }));
  };

  const addFaqRow = () => {
    setForm((prev) => ({ ...prev, faqs: [...prev.faqs, { q: '', a: '' }] }));
  };

  const removeFaqRow = (index) => {
    setForm((prev) => ({ ...prev, faqs: prev.faqs.filter((_, idx) => idx !== index) }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim() || !form.excerpt.trim() || !form.metaDescription.trim()) {
      toast.error('Please fill in title, meta description, excerpt, and article content.');
      return;
    }

    const cleanFaqs = form.faqs
      .map((f) => ({ q: f.q.trim(), a: f.a.trim() }))
      .filter((f) => f.q && f.a);

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      category: form.category.trim() || 'Subscriptions',
      metaDescription: form.metaDescription.trim(),
      excerpt: form.excerpt.trim(),
      content: form.content,
      coverImage: form.coverImage.trim() || undefined,
      readTime: form.readTime.trim() || undefined,
      status: form.status,
      ctaLabel: form.ctaLabel.trim() || undefined,
      ctaPath: form.ctaPath.trim() || undefined,
      faqs: cleanFaqs,
    };

    try {
      if (form.id) {
        await updatePost({ variables: { input: { id: form.id, ...payload } } });
        toast.success('Blog post updated');
      } else {
        await createPost({ variables: { input: payload } });
        toast.success('Blog post created');
      }
      setShowModal(false);
      refetch();
    } catch (err) {
      toast.error(err?.message || 'Failed to save blog post');
    }
  };

  const handleTogglePublish = async (post) => {
    const nextPublished = post.status !== 'PUBLISHED';
    try {
      await publishPost({ variables: { id: post.id, published: nextPublished } });
      toast.success(nextPublished ? 'Post published' : 'Post moved to draft');
      refetch();
    } catch (err) {
      toast.error(err?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (post) => {
    if (!confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    try {
      await deletePost({ variables: { id: post.id } });
      toast.success('Blog post deleted');
      refetch();
    } catch (err) {
      toast.error(err?.message || 'Failed to delete blog post');
    }
  };

  const saving = creating || updating;

  return (
    <div className="admin-card">
      <div className="admin-card-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h3 className="admin-card-title">Blog Management ({filteredPosts.length})</h3>
          <p style={{ color: '#64748b', fontSize: '0.84rem', margin: '0.2rem 0 0' }}>
            Create, edit, draft, and publish SEO guides for <code>/blog</code>.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <select
            className="admin-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter blog posts by status"
          >
            <option value="ALL">All statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
          </select>
          <button type="button" className="btn-admin-primary" onClick={openCreate}>
            <Plus size={16} /> New Article
          </button>
        </div>
      </div>

      {error && (
        <p style={{ color: '#b91c1c', fontSize: '0.88rem', padding: '0 0 1rem' }}>
          Could not load blog posts: {error.message}. Ensure the backend has the blog module deployed.
        </p>
      )}

      {loading && posts.length === 0 ? (
        <p style={{ color: '#64748b', padding: '1rem 0' }}>Loading articles...</p>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title / Slug</th>
                <th>Category</th>
                <th>Status</th>
                <th>Read Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPosts.map((post) => (
                <tr key={post.id}>
                  <td>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{post.title}</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>/blog/{post.slug}</div>
                  </td>
                  <td>{post.category}</td>
                  <td>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '0.22rem 0.6rem',
                        borderRadius: '999px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        background: post.status === 'PUBLISHED' ? '#dcfce7' : '#fef3c7',
                        color: post.status === 'PUBLISHED' ? '#166534' : '#92400e',
                      }}
                    >
                      {post.status === 'PUBLISHED' ? <CheckCircle2 size={12} /> : <FileText size={12} />}
                      {post.status}
                    </span>
                  </td>
                  <td>{post.readTime}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(post)}
                        style={{
                          padding: '0.32rem 0.65rem',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          background: '#fff',
                          color: '#334155',
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {post.status === 'PUBLISHED' ? 'Move to Draft' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(post)}
                        aria-label={`Edit ${post.title}`}
                        style={{
                          padding: '0.35rem 0.5rem',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          background: '#fff',
                          color: '#334155',
                          cursor: 'pointer',
                        }}
                      >
                        <Edit2 size={14} />
                      </button>
                      {post.status === 'PUBLISHED' && (
                        <Link
                          to={`/blog/${post.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Preview ${post.title}`}
                          style={{
                            padding: '0.35rem 0.5rem',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            background: '#fff',
                            color: '#ea580c',
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          <ExternalLink size={14} />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(post)}
                        aria-label={`Delete ${post.title}`}
                        style={{
                          padding: '0.35rem 0.5rem',
                          borderRadius: '6px',
                          border: '1px solid #fecaca',
                          background: '#fef2f2',
                          color: '#b91c1c',
                          cursor: 'pointer',
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredPosts.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: '#64748b', padding: '1.5rem' }}>
                    No blog posts found. Create a new article or run <code>npm run seed:blog</code> on the server.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true" aria-label="Blog post editor">
          <div className="admin-modal-content" style={{ maxWidth: '760px', width: '95%' }}>
            <div className="admin-modal-header">
              <h3>{form.id ? 'Edit Article' : 'New Blog Article'}</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="btn-modal-close"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.8rem' }}>
                <label className="form-group" style={{ margin: 0 }}>
                  <span>Title *</span>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Cut Fruit Subscription vs. Quick Commerce..."
                  />
                </label>
                <label className="form-group" style={{ margin: 0 }}>
                  <span>Slug (auto-generated if blank)</span>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((prev) => ({ ...prev, slug: e.target.value }));
                    }}
                    placeholder="cut-fruit-subscription-kolkata"
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.8rem' }}>
                <label className="form-group" style={{ margin: 0 }}>
                  <span>Category</span>
                  <input
                    list="blog-category-suggestions"
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                  />
                  <datalist id="blog-category-suggestions">
                    {CATEGORY_OPTIONS.map((c) => <option key={c} value={c} />)}
                  </datalist>
                </label>
                <label className="form-group" style={{ margin: 0 }}>
                  <span>Status</span>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                  </select>
                </label>
                <label className="form-group" style={{ margin: 0 }}>
                  <span>Read Time</span>
                  <input
                    type="text"
                    value={form.readTime}
                    onChange={(e) => setForm((prev) => ({ ...prev, readTime: e.target.value }))}
                    placeholder="5 min read"
                  />
                </label>
              </div>

              <label className="form-group" style={{ margin: 0 }}>
                <span>Cover Image URL or preset</span>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    style={{ flex: 1, minWidth: '220px' }}
                    value={form.coverImage}
                    onChange={(e) => setForm((prev) => ({ ...prev, coverImage: e.target.value }))}
                  />
                  <select
                    value={COVER_IMAGE_OPTIONS.includes(form.coverImage) ? form.coverImage : ''}
                    onChange={(e) => e.target.value && setForm((prev) => ({ ...prev, coverImage: e.target.value }))}
                    aria-label="Choose preset cover image"
                  >
                    <option value="">Presets...</option>
                    {COVER_IMAGE_OPTIONS.map((img) => (
                      <option key={img} value={img}>{img.split('/').pop()}</option>
                    ))}
                  </select>
                </div>
              </label>

              <label className="form-group" style={{ margin: 0 }}>
                <span>Meta Description *</span>
                <textarea
                  rows={2}
                  required
                  value={form.metaDescription}
                  onChange={(e) => setForm((prev) => ({ ...prev, metaDescription: e.target.value }))}
                  placeholder="Concise SEO summary shown in Google search results (140–160 chars)"
                />
              </label>

              <label className="form-group" style={{ margin: 0 }}>
                <span>Excerpt *</span>
                <textarea
                  rows={2}
                  required
                  value={form.excerpt}
                  onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                  placeholder="Short summary displayed on the /blog index card"
                />
              </label>

              <label className="form-group" style={{ margin: 0 }}>
                <span>Article Content (Markdown: ## Heading, - Bullet, &gt; **Callout:** text) *</span>
                <textarea
                  rows={10}
                  required
                  value={form.content}
                  onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                  style={{ fontFamily: 'monospace', fontSize: '0.84rem' }}
                />
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.8rem' }}>
                <label className="form-group" style={{ margin: 0 }}>
                  <span>CTA Button Label</span>
                  <input
                    type="text"
                    value={form.ctaLabel}
                    onChange={(e) => setForm((prev) => ({ ...prev, ctaLabel: e.target.value }))}
                    placeholder="Explore Morning Plans"
                  />
                </label>
                <label className="form-group" style={{ margin: 0 }}>
                  <span>CTA Path</span>
                  <input
                    type="text"
                    value={form.ctaPath}
                    onChange={(e) => setForm((prev) => ({ ...prev, ctaPath: e.target.value }))}
                    placeholder="/plans"
                  />
                </label>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <strong style={{ fontSize: '0.88rem' }}>FAQs (for FAQPage schema)</strong>
                  <button
                    type="button"
                    onClick={addFaqRow}
                    style={{
                      padding: '0.25rem 0.6rem',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      background: '#fff',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    + Add FAQ
                  </button>
                </div>
                {form.faqs.map((faq, idx) => (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', padding: '0.6rem', border: '1px solid #e2e8f0', borderRadius: '8px', marginBottom: '0.5rem' }}>
                    <input
                      type="text"
                      placeholder="Question"
                      value={faq.q}
                      onChange={(e) => handleFaqChange(idx, 'q', e.target.value)}
                    />
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <input
                        type="text"
                        style={{ flex: 1 }}
                        placeholder="Answer"
                        value={faq.a}
                        onChange={(e) => handleFaqChange(idx, 'a', e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => removeFaqRow(idx)}
                        style={{ border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', borderRadius: '6px', padding: '0 0.5rem', cursor: 'pointer' }}
                        aria-label="Remove FAQ"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', paddingTop: '0.5rem' }}>
                <button type="button" className="btn-admin-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-admin-primary" disabled={saving}>
                  {saving ? 'Saving...' : form.id ? 'Save Changes' : 'Create Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
