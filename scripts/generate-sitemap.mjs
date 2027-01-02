import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUCTS_CATALOG } from '../src/data/productsCatalog.js';
import {
  SITE_URL,
  CORE_PAGES,
  CATEGORY_PAGES,
  LOCALITY_PAGES,
  SUBSCRIPTION_PLAN_PAGES,
  POLICY_PAGES,
} from '../src/data/seoPages.js';
import { getProductPath } from '../src/utils/slug.js';
import { BLOG_META, BLOG_POSTS } from '../src/data/blogPosts.js';
import { mergeBlogPosts } from '../src/utils/blogContent.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_SITEMAP = path.resolve(__dirname, '../public/sitemap.xml');
const GRAPHQL_URL = process.env.VITE_API_URL || 'https://api.fruitjunction.in/graphql';

async function fetchProducts() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ products { id name category } }' }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const items = json?.data?.products;
    if (Array.isArray(items) && items.length > 0) {
      return items;
    }
  } catch (err) {
    console.warn(`[sitemap] Using local PRODUCTS_CATALOG fallback (${err.message})`);
  }
  return PRODUCTS_CATALOG;
}

async function fetchBlogPosts() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ blogPosts { slug updatedAt publishedAt } }' }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const items = json?.data?.blogPosts;
    if (Array.isArray(items) && items.length > 0) {
      return mergeBlogPosts(
        items.map((p) => ({
          slug: p.slug,
          path: `/blog/${p.slug}`,
          publishedAt: p.publishedAt || p.updatedAt,
        })),
        BLOG_POSTS,
      );
    }
  } catch (err) {
    console.warn(`[sitemap] Using local BLOG_POSTS fallback (${err.message})`);
  }
  return BLOG_POSTS;
}

function xmlEscape(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function urlEntry({ loc, lastmod, changefreq, priority }) {
  return [
    '  <url>',
    `    <loc>${xmlEscape(loc)}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    '  </url>',
  ].join('\n');
}

async function main() {
  const lastmod = new Date().toISOString().slice(0, 10);
  const products = await fetchProducts();
  const blogPosts = await fetchBlogPosts();
  const seen = new Set();
  const entries = [];

  const add = (pagePath, changefreq, priority) => {
    const loc = `${SITE_URL}${pagePath}`;
    if (seen.has(loc)) return;
    seen.add(loc);
    entries.push(urlEntry({ loc, lastmod, changefreq, priority }));
  };

  for (const p of CORE_PAGES) add(p.path, p.changefreq, p.priority);
  add(BLOG_META.path, 'weekly', '0.85');
  for (const post of blogPosts) add(post.path || `/blog/${post.slug}`, 'weekly', '0.8');
  for (const c of CATEGORY_PAGES) add(c.path, 'weekly', '0.85');
  for (const l of LOCALITY_PAGES) add(l.path, 'monthly', '0.8');
  for (const s of SUBSCRIPTION_PLAN_PAGES) add(s.path, 'monthly', s.priority);
  for (const prod of products) add(getProductPath(prod), 'weekly', '0.8');
  for (const pol of POLICY_PAGES) add(pol.path, pol.changefreq, pol.priority);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
  await writeFile(PUBLIC_SITEMAP, xml, 'utf8');
  console.log(`[sitemap] Generated ${entries.length} canonical URLs -> public/sitemap.xml`);
}

main().catch((err) => {
  console.error('[sitemap] Failed:', err);
  process.exit(1);
});
