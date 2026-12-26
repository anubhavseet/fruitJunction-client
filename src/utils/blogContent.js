/**
 * Pure-JS helpers to normalize blog posts from either the GraphQL API
 * (Markdown `content` + `ctaLabel`/`ctaPath`) or the static fallback in
 * `src/data/blogPosts.js` (`sections` + `cta` object).
 * Safe to import from both React and Node build scripts.
 */

export function parseMarkdownToSections(markdown = '') {
  const lines = String(markdown).replace(/\r\n/g, '\n').split('\n');
  const sections = [];
  let current = null;

  const ensureSection = () => {
    if (!current) {
      current = { heading: '', paragraphs: [], bullets: [], callout: null };
      sections.push(current);
    }
    return current;
  };

  let paragraphBuffer = [];
  const flushParagraph = () => {
    if (paragraphBuffer.length > 0) {
      const text = paragraphBuffer.join(' ').trim();
      if (text) {
        ensureSection().paragraphs.push(text);
      }
      paragraphBuffer = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      continue;
    }

    if (line.startsWith('## ')) {
      flushParagraph();
      current = {
        heading: line.slice(3).trim(),
        paragraphs: [],
        bullets: [],
        callout: null,
      };
      sections.push(current);
      continue;
    }

    if (line.startsWith('### ')) {
      flushParagraph();
      current = {
        heading: line.slice(4).trim(),
        paragraphs: [],
        bullets: [],
        callout: null,
      };
      sections.push(current);
      continue;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      flushParagraph();
      ensureSection().bullets.push(line.slice(2).trim());
      continue;
    }

    if (line.startsWith('> ')) {
      flushParagraph();
      const body = line.slice(2).trim();
      const boldMatch = body.match(/^\*\*(.+?):?\*\*:?\s*(.*)$/);
      const sec = ensureSection();
      if (boldMatch) {
        sec.callout = {
          title: boldMatch[1].replace(/:$/, '').trim(),
          text: boldMatch[2].trim(),
        };
      } else {
        sec.callout = {
          title: 'Note',
          text: body,
        };
      }
      continue;
    }

    paragraphBuffer.push(line);
  }

  flushParagraph();
  return sections;
}

export function sectionsToMarkdown(sections = []) {
  return sections
    .map((sec) => {
      const parts = [];
      if (sec.heading) parts.push(`## ${sec.heading}`);
      for (const p of sec.paragraphs || []) {
        parts.push(p);
      }
      if (sec.bullets?.length) {
        parts.push(sec.bullets.map((b) => `- ${b}`).join('\n'));
      }
      if (sec.callout) {
        parts.push(`> **${sec.callout.title}:** ${sec.callout.text}`);
      }
      return parts.join('\n\n');
    })
    .join('\n\n');
}

export function normalizeBlogPost(raw) {
  if (!raw) return null;
  const slug = raw.slug;
  const path = raw.path || `/blog/${slug}`;
  const publishedAt =
    typeof raw.publishedAt === 'string'
      ? raw.publishedAt.slice(0, 10)
      : raw.publishedAt instanceof Date
        ? raw.publishedAt.toISOString().slice(0, 10)
        : '2026-12-26';

  const sections = Array.isArray(raw.sections) && raw.sections.length > 0
    ? raw.sections
    : parseMarkdownToSections(raw.content || '');

  const cta = raw.cta || {
    heading: 'Ready for 6–9 AM fresh delivery in Kolkata?',
    text: 'Explore morning subscription plans, fruit bowls, protein salads, and cold-pressed detox juices with zero added sugar.',
    primaryLabel: raw.ctaLabel || 'Explore Morning Plans',
    primaryTo: raw.ctaPath || '/plans',
    secondaryLabel: 'Browse full menu',
    secondaryTo: '/menu',
  };

  return {
    id: raw.id || slug,
    slug,
    path,
    title: raw.title || '',
    metaDescription: raw.metaDescription || raw.excerpt || '',
    excerpt: raw.excerpt || raw.metaDescription || '',
    category: raw.category || 'Nutrition',
    publishedAt,
    readTime: raw.readTime || '5 min read',
    coverImage: raw.coverImage || '/images/products/tropical_fruit_bowl.webp',
    coverAlt: raw.coverAlt || raw.title || 'Fruit Junction Kolkata blog article',
    content: raw.content || sectionsToMarkdown(sections),
    sections,
    cta,
    faqs: Array.isArray(raw.faqs) ? raw.faqs : [],
    relatedCategories:
      Array.isArray(raw.relatedCategories) && raw.relatedCategories.length > 0
        ? raw.relatedCategories
        : ['/fruit-bowls-kolkata', '/protein-salads-kolkata', '/detox-drinks-kolkata'],
    relatedLocalities:
      Array.isArray(raw.relatedLocalities) && raw.relatedLocalities.length > 0
        ? raw.relatedLocalities
        : ['/delivery/salt-lake', '/delivery/new-town', '/delivery/park-street'],
  };
}
