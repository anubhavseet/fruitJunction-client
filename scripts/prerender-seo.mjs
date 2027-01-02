import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUCTS_CATALOG } from '../src/data/productsCatalog.js';
import {
  SITE_URL,
  DEFAULT_OG_IMAGE,
  CORE_PAGES,
  CATEGORY_PAGES,
  LOCALITY_PAGES,
  SUBSCRIPTION_PLAN_PAGES,
  DELIVERY_AREAS_FAQS,
  POLICY_PAGES,
  HOME_FAQS,
  PHONE_DISPLAY,
  WHATSAPP_URL,
} from '../src/data/seoPages.js';
import { getProductPath } from '../src/utils/slug.js';
import {
  buildProductFaqs,
  buildProductSchema,
  buildProductSeoDescription,
  buildProductSeoTitle,
  getCategoryLandingForProduct,
  getOfferValidityDates,
  getProductEditorialInsights,
  toAbsoluteSiteImage,
} from '../src/utils/productSchema.js';
import { resolveProductImage } from '../src/utils/imageUrl.js';
import { getProductImageAlt } from '../src/utils/productMeta.js';
import { BLOG_META, BLOG_POSTS } from '../src/data/blogPosts.js';
import { getBlogSeoTitle, mergeBlogPosts, normalizeBlogPost } from '../src/utils/blogContent.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const GRAPHQL_URL = process.env.VITE_API_URL || 'https://api.fruitjunction.in/graphql';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toRelWebp(img, product = null) {
  const resolved = resolveProductImage(img, product);
  return resolved || '/images/og-cover.jpg';
}

function toAbsImage(img, product = null) {
  return toAbsoluteSiteImage(img, SITE_URL, product);
}

async function fetchProducts() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: '{ products { id name category description price salePrice imageUrl inStock } }',
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const items = json?.data?.products;
    if (Array.isArray(items) && items.length > 0) {
      return items.map((p) => {
        const match = PRODUCTS_CATALOG.find((c) => c.id === Number(p.id) || c.name === p.name);
        return { ...match, ...p };
      });
    }
  } catch (err) {
    console.warn(`[prerender] Using local PRODUCTS_CATALOG fallback (${err.message})`);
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
      body: JSON.stringify({
        query: '{ blogPosts { id slug title metaDescription excerpt category content coverImage readTime publishedAt faqs { q a } ctaLabel ctaPath } }',
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const items = json?.data?.blogPosts;
    if (Array.isArray(items) && items.length > 0) {
      return mergeBlogPosts(items, BLOG_POSTS).map(normalizeBlogPost).filter(Boolean);
    }
  } catch (err) {
    console.warn(`[prerender] Using local BLOG_POSTS fallback (${err.message})`);
  }
  return BLOG_POSTS.map(normalizeBlogPost).filter(Boolean);
}

function injectHead(template, { title, description, canonicalPath, image, ogType = 'website', noindex = false, schema = null, bodyHtml = '' }) {
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const ogImg = toAbsImage(image);
  const robots = noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content=".*?"\s*\/>/,
    `<meta name="robots" content="${robots}" />`,
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href=".*?"\s*\/>/,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content=".*?"\s*\/>/,
    `<meta property="og:type" content="${escapeHtml(ogType)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content=".*?"\s*\/>/,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content=".*?"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content=".*?"\s*\/>/,
    `<meta property="og:image" content="${escapeHtml(ogImg)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:url"\s+content=".*?"\s*\/>/,
    `<meta name="twitter:url" content="${escapeHtml(canonicalUrl)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content=".*?"\s*\/>/,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content=".*?"\s*\/>/,
    `<meta name="twitter:image" content="${escapeHtml(ogImg)}" />`,
  );

  // Remove any previous route schema and inject fresh JSON-LD
  html = html.replace(/\s*<script type="application\/ld\+json" id="ld-json-route">[\s\S]*?<\/script>/g, '');
  if (schema) {
    const json = JSON.stringify(schema).replace(/</g, '\\u003c');
    html = html.replace(
      '</head>',
      `  <script type="application/ld+json" id="ld-json-route">${json}</script>\n</head>`,
    );
  }

  // Inject semantic prerendered HTML into #root (cleanly replaced by React 19 createRoot on mount)
  if (bodyHtml) {
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${bodyHtml}</div>`,
    );
  }

  return html;
}

function navShell(h1, lead, contentHtml = '', heroImage = null) {
  const catLinks = CATEGORY_PAGES.map((c) => `<li><a href="${c.path}">${escapeHtml(c.name)}</a></li>`).join('');
  const locLinks = LOCALITY_PAGES.map((l) => `<li><a href="${l.path}">${escapeHtml(l.name)} (${l.pincode})</a></li>`).join('');
  const imgHtml = heroImage?.src
    ? `<figure style="margin:1rem 0"><img src="${escapeHtml(toRelWebp(heroImage.src, heroImage.product))}" alt="${escapeHtml(heroImage.alt || h1)}" width="${heroImage.width || 420}" height="${heroImage.height || 420}" loading="eager" /></figure>`
    : '';
  return `<main style="max-width:960px;margin:0 auto;padding:2rem 1.25rem;font-family:system-ui,sans-serif;color:#1f1612">
    <header><a href="/"><strong>Fruit Junction</strong></a> · <a href="/menu">Menu</a> · <a href="/plans">Morning Plans</a> · <a href="/blog">Blog</a> · <a href="/delivery-areas">Delivery Areas</a> · <a href="/why-fruit-junction">Why Us</a></header>
    <h1>${escapeHtml(h1)}</h1>
    <p>${escapeHtml(lead)}</p>
    ${imgHtml}
    ${contentHtml}
    <footer>
      <h2>Categories</h2><ul>${catLinks}</ul>
      <h2>Kolkata Delivery Areas</h2><ul>${locLinks}</ul>
      <p>Call / WhatsApp: <a href="${WHATSAPP_URL}">${PHONE_DISPLAY}</a> · Salt Lake &amp; Across Kolkata, WB · <a href="/privacy-policy">Privacy Policy</a> · <a href="/terms">Terms</a> · <a href="/refund-policy">Refund Policy</a></p>
    </footer>
  </main>`;
}

async function writeRoute(routePath, html) {
  if (routePath === '/') {
    await writeFile(path.join(DIST_DIR, 'index.html'), html, 'utf8');
    return;
  }
  const clean = routePath.replace(/^\/+|\/+$/g, '');
  const outFile = path.join(DIST_DIR, `${clean}.html`);
  await mkdir(path.dirname(outFile), { recursive: true });
  await writeFile(outFile, html, 'utf8');
}

async function main() {
  const template = await readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
  const products = await fetchProducts();
  const blogPosts = await fetchBlogPosts();
  const { validFrom: offerValidFrom, priceValidUntil: offerValidUntil } = getOfferValidityDates();
  let count = 0;

  // 1. Homepage
  const homePage = CORE_PAGES[0];
  const homeSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'Fruit Junction',
        url: `${SITE_URL}/`,
        inLanguage: 'en-IN',
      },
      {
        '@type': 'FAQPage',
        mainEntity: HOME_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.aText },
        })),
      },
    ],
  };
  const homeBody = navShell(
    homePage.h1,
    homePage.lead,
    `<section><h2>Morning Fruit &amp; Salad Subscription Plans</h2><ul>${SUBSCRIPTION_PLAN_PAGES.map((s) => `<li><a href="${s.path}">${escapeHtml(s.name)}</a> — ₹${s.price.toLocaleString('en-IN')} (${s.durationDays} Mon–Sat drops, ~₹${s.perDay}/day)</li>`).join('')}</ul></section>
     <section><h2>All Fresh Fruit Bowls, Salads &amp; Cold-Pressed Juices</h2><ul>${products.map((p) => `<li><a href="${getProductPath(p)}">${escapeHtml(p.name)}</a> — ₹${p.salePrice ?? p.price}</li>`).join('')}</ul></section>
     <section><h2>Kolkata Nutrition &amp; Delivery Guides</h2><ul>${blogPosts.map((b) => `<li><a href="${escapeHtml(b.path)}">${escapeHtml(b.title)}</a></li>`).join('')}</ul></section>
     <section><h2>Frequently Asked Questions</h2>${HOME_FAQS.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.aText)}</p>`).join('')}</section>`,
    {
      src: '/images/products/tropical_fruit_bowl.webp',
      alt: 'Fresh tropical cut fruit bowl delivered 6–9 AM in Kolkata',
      width: 420,
      height: 420,
    },
  );
  await writeRoute('/', injectHead(template, {
    title: homePage.title,
    description: homePage.description,
    canonicalPath: '/',
    schema: homeSchema,
    bodyHtml: homeBody,
  }));
  count++;

  // 2. Menu, Plans, Delivery Areas, Why Fruit Junction
  for (const page of CORE_PAGES.slice(1)) {
    let schema = page.path === '/why-fruit-junction'
      ? {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'Why Fruit Junction', item: `${SITE_URL}${page.path}` },
              ],
            },
            {
              '@type': 'AboutPage',
              name: page.title,
              description: page.description,
              url: `${SITE_URL}${page.path}`,
              inLanguage: 'en-IN',
              mainEntity: {
                '@type': 'FoodEstablishment',
                name: 'Fruit Junction',
                url: `${SITE_URL}/`,
                telephone: '+917890437011',
                email: 'fruitjunction.in@gmail.com',
                slogan: 'Fresh Fruits, Fresh Life.',
              },
            },
          ],
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: page.h1, item: `${SITE_URL}${page.path}` },
          ],
        };
    let extra = '';
    if (page.path === '/menu') {
      extra = `<section><h2>All Fresh Bowls, Salads &amp; Cold-Pressed Juices</h2><ul>${products.map((p) => `<li><a href="${getProductPath(p)}">${escapeHtml(p.name)}</a> (${escapeHtml(p.category)}) — ₹${p.salePrice ?? p.price}. ${escapeHtml(p.description || '')}</li>`).join('')}</ul></section>
      <section><h2>Order by Category &amp; Kolkata Morning Zone</h2><p>Free delivery above ₹299 and on all <a href="/plans">morning subscription plans (from ₹799)</a>. Browse <a href="/delivery-areas">all 6 Kolkata delivery zones</a>.</p></section>`;
    } else if (page.path === '/plans') {
      schema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: page.h1, item: `${SITE_URL}${page.path}` },
            ],
          },
          {
            '@type': 'OfferCatalog',
            name: 'Fruit Junction Morning Subscription Plans',
            itemListElement: SUBSCRIPTION_PLAN_PAGES.map((s) => ({
              '@type': 'Offer',
              name: s.name,
              description: s.description,
              price: s.price,
              priceCurrency: 'INR',
              validFrom: offerValidFrom,
              priceValidUntil: offerValidUntil,
              url: `${SITE_URL}${s.path}`,
              availability: 'https://schema.org/InStock',
            })),
          },
        ],
      };
      extra = `<section><h2>Compare Morning Passes Across Kolkata</h2><ul>${SUBSCRIPTION_PLAN_PAGES.map((s) => `<li><a href="${s.path}"><strong>${escapeHtml(s.name)}</strong></a> — ₹${s.price.toLocaleString('en-IN')} (${s.durationDays} Mon–Sat drops, ~₹${s.perDay}/day). ${escapeHtml(s.lead)}</li>`).join('')}</ul></section>
      <section><h2>How Morning Subscriptions Work</h2>
        <h3>Mon–Sat morning drops</h3><p>Sundays are excluded automatically. Every pass counts exact delivery days, not calendar days.</p>
        <h3>8:00 PM IST cutoff &amp; rollover</h3><p>Skip a day, pause while traveling, or change between 6:00–8:00 AM and 8:00–9:00 AM before 8 PM for next morning. Skipped days roll over automatically.</p>
        <h3>One-time prepaid pass</h3><p>No surprise auto-debits. Pay securely via Razorpay UPI, card, or net banking and renew only when ready.</p>
      </section>
      <section><h2>How Daily Subscriptions Compare in Kolkata</h2>
        <table><thead><tr><th>Option</th><th>Daily Cost</th><th>Prep Time</th><th>Hygiene &amp; Sugar</th><th>Delivery Slot</th></tr></thead>
        <tbody>
          <tr><td>Fruit Junction Pass</td><td>~₹77 – ₹115/day</td><td>Hand-cut 4:30 AM same day</td><td>Triple-ozonated · Zero sugar</td><td>Free 6–9 AM Mon–Sat</td></tr>
          <tr><td>Quick-Commerce / Aggregators</td><td>₹150 – ₹280+/day with fees</td><td>Overnight cold-stored trays</td><td>Varies by dark store</td><td>Manual reorder + fees</td></tr>
          <tr><td>DIY Home Market Prep</td><td>₹90 – ₹160/day</td><td>45 min wash, peel &amp; clean</td><td>DIY sink wash · High spoilage</td><td>Self market trip</td></tr>
        </tbody></table>
      </section>`;
    } else if (page.path === '/delivery-areas') {
      schema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: page.h1, item: `${SITE_URL}${page.path}` },
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: DELIVERY_AREAS_FAQS.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          },
        ],
      };
      extra = `<section><h2>Serviceable Kolkata Pincodes (Mon–Sat · 6:00–9:00 AM)</h2><ul>${LOCALITY_PAGES.map((l) => `<li><a href="${l.path}"><strong>${escapeHtml(l.name)} (${l.pincode})</strong></a> — ${escapeHtml(l.coverage)}. ${escapeHtml(l.perk)}</li>`).join('')}</ul></section>
      <section><h2>6-Zone Kolkata Morning Delivery &amp; Cutoff Schedule</h2>
        <table><thead><tr><th>Kolkata Zone</th><th>Pincode</th><th>Key Areas Covered</th><th>Morning Slots</th><th>Zone Advantage</th></tr></thead>
        <tbody>${LOCALITY_PAGES.map((l) => `<tr><td><a href="${l.path}">${escapeHtml(l.name)}</a></td><td>${l.pincode}</td><td>${escapeHtml(l.coverage)}</td><td>6:00–8:00 AM &amp; 8:00–9:00 AM</td><td>${escapeHtml(l.perk)}</td></tr>`).join('')}</tbody></table>
      </section>
      <section><h2>How Our 4:30 AM – 9:00 AM Dawn Dispatch Works</h2><p>All fruit bowls, 28g protein paneer salads, sprouts, and cold-pressed juices are triple-ozonated washed and hand-prepared before sunrise in Salt Lake. Choose either 6:00–8:00 AM or 8:00–9:00 AM at checkout. Delivery is free on single orders above ₹299 and on all <a href="/plans">morning subscription passes</a>.</p></section>
      <section><h2>Delivery Area FAQs</h2>${DELIVERY_AREAS_FAQS.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}</section>`;
    } else if (page.path === '/why-fruit-junction') {
      extra = `<section><h2>Your morning, sorted</h2><p>Most of us skip a proper breakfast. The alarm goes off, the traffic builds, and a biscuit with chai becomes the plan. Fruit Junction exists to fix that. Every morning, before your day gets busy, a fresh, hand-cut fruit bowl, a protein-rich salad or a cold-pressed juice arrives at your door. No shopping, no chopping, no waiting. We deliver across Salt Lake, New Town, Park Street and the rest of Kolkata, between 6 and 9 AM.</p></section>
      <section><h2>Why our fruit is the best</h2><ul>
        <li><strong>Handpicked, every day.</strong> We choose our fruit by hand, one piece at a time. If it isn’t ripe, sweet and firm, it doesn’t go in your bowl.</li>
        <li><strong>Cut fresh, the same morning.</strong> Your bowl is prepared in the early hours and delivered within hours. It is never sitting in a fridge for days.</li>
        <li><strong>Zero added sugar.</strong> The sweetness you taste is the fruit itself. Nothing is poured in to disguise it.</li>
        <li><strong>Zero preservatives.</strong> Nothing artificial, nothing to keep it looking fresh. It is fresh because it is fresh.</li>
      </ul></section>
      <section><h2>Why our quality is different</h2><p>We are not a restaurant that happens to sell fruit salad. Fruit and healthy food are all we do, so every step is built around freshness: how we source, how we cut, how we pack and how fast we deliver. Every order is packed with care, delivered on time, and made from ingredients we would happily feed our own families.</p></section>
      <section><h2>What it does for your health</h2><ul>
        <li><strong>Natural energy.</strong> Fruit gives you steady energy from natural sugars and fibre, without the crash that comes from packaged snacks and sweet drinks.</li>
        <li><strong>Better digestion.</strong> Fibre from whole fruit keeps your gut working well, which is something juices from concentrate simply cannot offer.</li>
        <li><strong>Vitamins and antioxidants.</strong> A colourful bowl of fruit is one of the easiest ways to get vitamin C, potassium and other nutrients your body needs every day.</li>
        <li><strong>Protein that keeps you full.</strong> Our paneer salads give you real protein, so you stay satisfied through the morning and avoid mid-day snacking.</li>
        <li><strong>Hydration.</strong> Many fruits are mostly water. A morning bowl or juice is an easy way to start the day well hydrated.</li>
        <li><strong>A habit that sticks.</strong> When healthy food arrives at your door, eating well stops being a daily decision. It just happens.</li>
      </ul></section>
      <section><h2>Who loves Fruit Junction</h2><ul>
        <li>Busy professionals who want a real breakfast without the effort</li>
        <li>Gym-goers who need clean protein and fresh fruit</li>
        <li>Families who want their children eating more fruit</li>
        <li>Anyone trying to cut down on sugar, junk and packaged food</li>
      </ul></section>
      <section><h2>Try it tomorrow morning</h2><p>Order online at fruitjunction.in, or call us on ${PHONE_DISPLAY}. You can also write to us at fruitjunction.in@gmail.com. <strong>Fresh Fruits, Fresh Life.</strong></p></section>`;
    }
    const heroImg = page.path === '/why-fruit-junction'
      ? {
          src: '/images/packaging/fruit-junction-box-lid-sleeve.webp',
          alt: 'Fruit Junction sealed tamper-evident fresh fruit box sleeve in Kolkata',
          width: 600,
          height: 400,
        }
      : {
          src: '/images/products/creamy_fruit_bowl.webp',
          alt: `${page.h1} — Fruit Junction Kolkata`,
          width: 420,
          height: 420,
        };
    await writeRoute(page.path, injectHead(template, {
      title: page.title,
      description: page.description,
      canonicalPath: page.path,
      schema,
      bodyHtml: navShell(page.h1, page.lead, extra, heroImg),
    }));
    count++;
  }

  // 3. Category Landing Pages
  for (const cat of CATEGORY_PAGES) {
    const catProducts = cat.isCorporate
      ? products.filter((p) => ['Fresh Fruit Bowls', 'Healthy Salads', 'Fresh & Healthy Juices'].includes(p.category)).slice(0, 8)
      : Array.isArray(cat.includedCategories) && cat.includedCategories.length > 0
        ? products.filter((p) => cat.includedCategories.map((c) => c.toLowerCase()).includes((p.category || '').toLowerCase()))
        : products.filter((p) => (p.category || '').toLowerCase() === cat.catalogCategory.toLowerCase());
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: cat.name, item: `${SITE_URL}${cat.path}` },
          ],
        },
        {
          '@type': 'ItemList',
          name: `${cat.name} — Fruit Junction Kolkata`,
          itemListElement: catProducts.map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: p.name,
            url: `${SITE_URL}${getProductPath(p)}`,
          })),
        },
        ...(cat.faqs?.length
          ? [{
              '@type': 'FAQPage',
              mainEntity: cat.faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            }]
          : []),
      ],
    };
    const comparisonHtml = cat.comparisonRows?.length
      ? `<section><h2>${escapeHtml(cat.comparisonTitle || `${cat.name} Menu & Pricing`)}</h2>
         <table><thead><tr>${(cat.comparisonColumns || []).map((col) => `<th>${escapeHtml(col)}</th>`).join('')}</tr></thead>
         <tbody>${cat.comparisonRows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></section>`
      : '';
    const body = navShell(
      cat.h1,
      cat.lead,
      `<section><h2>${escapeHtml(cat.editorialHeading)}</h2><p>${escapeHtml(cat.editorialCopy)}</p>
       <ul>${cat.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul></section>
       <section><h2>Order ${escapeHtml(cat.name)}</h2><ul>${catProducts.map((p) => {
         const qty = p.details?.quantity ? ` (${escapeHtml(p.details.quantity)})` : '';
         const benefits = Array.isArray(p.keyBenefits) && p.keyBenefits.length
           ? ` Highlights: ${p.keyBenefits.slice(0, 2).map((b) => escapeHtml(b)).join('; ')}.`
           : '';
         return `<li><a href="${getProductPath(p)}"><strong>${escapeHtml(p.name)}</strong></a>${qty} — ₹${p.salePrice ?? p.price}. ${escapeHtml(p.description || p.detailedDescription || '')}${benefits}</li>`;
       }).join('')}</ul></section>
       ${comparisonHtml}
       <section><h2>Morning Delivery &amp; Subscription Savings</h2>
         <p>Prepared fresh between 4:30 AM and 6:00 AM with triple-ozonated produce wash and zero added sugar. Choose <a href="/subscribe/trial-7-day">7-Day Fresh Trial (₹799)</a>, <a href="/subscribe/solo-morning">Solo Morning (₹1,999/mo)</a>, or <a href="/subscribe/health-routine">Health Routine (₹3,000/mo)</a> on our <a href="/plans">Morning Plans</a> page with free delivery above ₹299 and 8:00 PM IST skip/pause rollover.</p>
       </section>
       <section><h2>FAQs</h2>${(cat.faqs || []).map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}</section>`,
      catProducts[0]?.imageUrl
        ? {
            src: catProducts[0].imageUrl,
            alt: `${cat.h1} — ${catProducts[0].name}`,
            width: 420,
            height: 420,
          }
        : null,
    );
    await writeRoute(cat.path, injectHead(template, {
      title: cat.title,
      description: cat.description,
      canonicalPath: cat.path,
      schema,
      bodyHtml: body,
    }));
    count++;
  }

  // 4. Locality Landing Pages
  for (const loc of LOCALITY_PAGES) {
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Delivery Areas', item: `${SITE_URL}/delivery-areas` },
            { '@type': 'ListItem', position: 3, name: `${loc.name} (${loc.pincode})`, item: `${SITE_URL}${loc.path}` },
          ],
        },
        {
          '@type': 'Service',
          name: `Fresh Fruit Bowl & Salad Delivery in ${loc.name}, Kolkata`,
          provider: { '@type': 'FoodEstablishment', name: 'Fruit Junction', url: `${SITE_URL}/`, telephone: '+917890437011' },
          areaServed: { '@type': 'PostalAddress', addressLocality: `${loc.name}, Kolkata`, addressRegion: 'West Bengal', postalCode: loc.pincode, addressCountry: 'IN' },
        },
        ...(loc.faqs?.length
          ? [{
              '@type': 'FAQPage',
              mainEntity: loc.faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            }]
          : []),
      ],
    };
    const popularLocalProducts = products.slice(0, 6);
    const body = navShell(
      loc.h1,
      loc.lead,
      `<section><h2>Areas Covered &amp; Delivery Schedule in ${escapeHtml(loc.name)} (${loc.pincode})</h2>
        <p><strong>Areas covered:</strong> ${escapeHtml(loc.coverage)}</p>
        <p><strong>Morning slots:</strong> Monday to Saturday · 6:00–8:00 AM &amp; 8:00–9:00 AM (Sundays skipped automatically).</p>
        <p><strong>Zone perk:</strong> ${escapeHtml(loc.perk)}</p>
      </section>
      <section><h2>Dawn-Fresh Dispatch for ${escapeHtml(loc.name)}</h2>
        <p>${escapeHtml(loc.editorialCopy)}</p>
        ${loc.dispatchHub ? `<p>${escapeHtml(loc.dispatchHub)}</p>` : ''}
        ${loc.localHighlights?.length ? `<ul>${loc.localHighlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>` : ''}
      </section>
      <section><h2>Popular Morning Orders in ${escapeHtml(loc.name)}</h2>
        <ul>${popularLocalProducts.map((p) => `<li><a href="${getProductPath(p)}">${escapeHtml(p.name)}</a> — ₹${p.salePrice ?? p.price} (${escapeHtml(p.description || '')})</li>`).join('')}</ul>
        <p>See <a href="/plans">all morning subscription plans</a> (from ₹799 for 7 days) or <a href="/delivery-areas">compare all 6 Kolkata delivery zones</a>.</p>
      </section>
      <section><h2>FAQs for ${escapeHtml(loc.name)} (${loc.pincode})</h2>${(loc.faqs || []).map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}</section>`,
      {
        src: '/images/products/exotic_fruit_mix.webp',
        alt: `Morning cut fruit bowl delivery in ${loc.name}, Kolkata (${loc.pincode})`,
        width: 420,
        height: 420,
      },
    );
    await writeRoute(loc.path, injectHead(template, {
      title: loc.title,
      description: loc.description,
      canonicalPath: loc.path,
      schema,
      bodyHtml: body,
    }));
    count++;
  }

  // 5. Subscription Plan Pages
  for (const plan of SUBSCRIPTION_PLAN_PAGES) {
    const planSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Morning Plans', item: `${SITE_URL}/plans` },
            { '@type': 'ListItem', position: 3, name: plan.name, item: `${SITE_URL}${plan.path}` },
          ],
        },
        {
          '@type': 'Offer',
          name: `${plan.name} — Fruit Junction Kolkata`,
          description: plan.lead || plan.description,
          price: plan.price,
          priceCurrency: 'INR',
          validFrom: offerValidFrom,
          priceValidUntil: offerValidUntil,
          url: `${SITE_URL}${plan.path}`,
          availability: 'https://schema.org/InStock',
        },
        ...(plan.faqs?.length
          ? [{
              '@type': 'FAQPage',
              mainEntity: plan.faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            }]
          : []),
      ],
    };
    const siblingLinks = SUBSCRIPTION_PLAN_PAGES.filter((s) => s.slug !== plan.slug)
      .map((s) => `<li><a href="${s.path}">${escapeHtml(s.name)}</a> — ₹${s.price.toLocaleString('en-IN')} (${s.durationDays} Mon–Sat drops, ~₹${s.perDay}/day)</li>`)
      .join('');
    const planBodyHtml = `<section><h2>Plan Summary &amp; Pricing</h2>
        <p><strong>Price:</strong> ₹${plan.price.toLocaleString('en-IN')} (${plan.durationDays} Mon–Sat morning drops, ~₹${plan.perDay}/drop) · Free Kolkata delivery · Sundays off · Zero auto-debit.</p>
        <p><strong>Best for:</strong> ${escapeHtml(plan.idealFor || plan.description)}</p>
        <ul>${(plan.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>
      </section>
      <section><h2>Sample Morning Rotation</h2>
        <ul>${(plan.sampleRotation || []).map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>
      </section>
      <section><h2>How Morning Skips &amp; Pauses Work</h2>
        <p>Choose either the <strong>6:00–8:00 AM</strong> or <strong>8:00–9:00 AM</strong> delivery slot across Salt Lake, New Town, Park Street, Ballygunge, Behala, and Dum Dum. Need to pause? Skip any morning delivery before <strong>8:00 PM IST</strong> the evening prior and every skipped day rolls over automatically.</p>
      </section>
      <section><h2>${escapeHtml(plan.name)} FAQs</h2>${(plan.faqs || []).map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}</section>
      <section><h2>Compare Other Morning Plans</h2><ul>${siblingLinks}</ul><p><a href="/plans">Compare all plans side by side →</a></p></section>`;
    await writeRoute(plan.path, injectHead(template, {
      title: plan.title,
      description: plan.description,
      canonicalPath: plan.path,
      schema: planSchema,
      bodyHtml: navShell(
        `${plan.name} — ₹${plan.price.toLocaleString('en-IN')}`,
        plan.lead || plan.description,
        planBodyHtml,
        {
          src: '/images/products/creamy_fruit_bowl.webp',
          alt: `${plan.name} — Fruit Junction Kolkata morning subscription`,
          width: 420,
          height: 420,
        },
      ),
    }));
    count++;
  }

  // 6. Product Slug Pages
  for (const prod of products) {
    const productPath = getProductPath(prod);
    const price = Number(prod.salePrice ?? prod.price ?? 0);
    const resolvedImg = toRelWebp(prod.imageUrl, prod);
    const seoTitle = buildProductSeoTitle(prod);
    const desc = buildProductSeoDescription(prod);
    const schema = buildProductSchema(prod, { siteUrl: SITE_URL, imageUrl: resolvedImg });
    const editorialInsights = getProductEditorialInsights(prod);
    const editorialHtml = editorialInsights
      ? `<section><h2>${escapeHtml(editorialInsights.bestForTitle)}</h2><p>${escapeHtml(editorialInsights.bestForCopy)}</p><p>${escapeHtml(editorialInsights.pairingCopy)} <a href="${escapeHtml(editorialInsights.pairingPath)}">${escapeHtml(editorialInsights.pairingLabel)}</a>.</p></section>`
      : '';
    const ingredientsHtml = Array.isArray(prod.ingredients) && prod.ingredients.length
      ? `<section><h2>Fresh Ingredients</h2><ul>${prod.ingredients.map((ing) => `<li>${escapeHtml(ing)}</li>`).join('')}</ul></section>`
      : '';
    const benefitsHtml = Array.isArray(prod.keyBenefits) && prod.keyBenefits.length
      ? `<section><h2>Key Nutrition &amp; Health Benefits</h2><ul>${prod.keyBenefits.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul></section>`
      : '';
    const detailsList = prod.details
      ? `<section><h2>Portion, Prep &amp; Storage</h2><ul>
          ${prod.details.quantity ? `<li><strong>Serving weight:</strong> ${escapeHtml(prod.details.quantity)}</li>` : ''}
          ${prod.details.preparation ? `<li><strong>Preparation:</strong> ${escapeHtml(prod.details.preparation)}</li>` : ''}
          ${prod.details.shelfLife ? `<li><strong>Best consumed:</strong> ${escapeHtml(prod.details.shelfLife)}</li>` : ''}
          ${prod.details.storage ? `<li><strong>Storage:</strong> ${escapeHtml(prod.details.storage)}</li>` : ''}
        </ul></section>`
      : '';
    const relatedProducts = products
      .filter((p) => p.category === prod.category && p.id !== prod.id)
      .slice(0, 4);
    const moreProducts = relatedProducts.length > 0
      ? relatedProducts
      : products.filter((p) => p.id !== prod.id).slice(0, 4);
    const relatedHtml = moreProducts.length
      ? `<section><h2>More Fresh Picks You Might Like</h2><ul>${moreProducts.map((p) => `<li><a href="${getProductPath(p)}">${escapeHtml(p.name)}</a> — ₹${p.salePrice ?? p.price}</li>`).join('')}</ul></section>`
      : '';
    const categoryLanding = getCategoryLandingForProduct(prod);
    const productFaqs = buildProductFaqs(prod);
    const faqSectionHtml = productFaqs.length
      ? `<section><h2>Frequently Asked Questions</h2>${productFaqs.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}</section>`
      : '';
    const body = navShell(
      `${prod.name} — ₹${price}`,
      prod.detailedDescription || prod.description || desc,
      `<p><strong>Category:</strong> <a href="${categoryLanding.path}">${escapeHtml(prod.category)}</a> · Hand-prepared fresh at 4:30 AM and delivered 6–9 AM across Kolkata with zero added sugar or preservatives.</p>
      ${editorialHtml}
      ${ingredientsHtml}
      ${benefitsHtml}
      ${detailsList}
      <section><h2>Delivery, Guarantee &amp; Morning Plans</h2>
        <p>Free Kolkata delivery on orders above ₹299 and all <a href="/plans">morning subscription passes</a> (from ₹799 for 7 days). Protected by our 4-hour freshness guarantee under our <a href="/refund-policy">Refund &amp; Replacement Policy</a>.</p>
      </section>
      ${faqSectionHtml}
      ${relatedHtml}`,
      {
        src: resolvedImg,
        product: prod,
        alt: getProductImageAlt(prod),
        width: 480,
        height: 480,
      },
    );
    await writeRoute(productPath, injectHead(template, {
      title: seoTitle,
      description: desc,
      canonicalPath: productPath,
      image: resolvedImg,
      ogType: 'product',
      schema,
      bodyHtml: body,
    }));
    count++;
  }

  // 7. Blog Index & Blog Post Pages
  const blogIndexSchema = {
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
        blogPost: blogPosts.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.metaDescription,
          url: `${SITE_URL}${post.path}`,
          datePublished: post.publishedAt,
          dateModified: post.publishedAt,
          image: toAbsImage(post.coverImage),
        })),
      },
    ],
  };
  const blogIndexBody = navShell(
    BLOG_META.h1,
    BLOG_META.lead,
    `<section><h2>Latest Kolkata Guides</h2><ul>${blogPosts.map((post) => `<li><a href="${escapeHtml(post.path)}"><strong>${escapeHtml(post.title)}</strong></a> — ${escapeHtml(post.category)} · ${escapeHtml(post.readTime)}<br />${escapeHtml(post.excerpt)}</li>`).join('')}</ul></section>`,
    {
      src: '/images/products/tropical_fruit_bowl.webp',
      alt: 'Fruit Junction Fresh Mornings Journal — Kolkata nutrition & fruit guides',
      width: 420,
      height: 420,
    },
  );
  await writeRoute(BLOG_META.path, injectHead(template, {
    title: BLOG_META.title,
    description: BLOG_META.description,
    canonicalPath: BLOG_META.path,
    schema: blogIndexSchema,
    bodyHtml: blogIndexBody,
  }));
  count++;

  for (const post of blogPosts) {
    const absImage = toAbsImage(post.coverImage);
    const postSchema = {
      '@context': 'https://schema.org',
      '@graph': [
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
          image: [absImage],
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
        ...(post.faqs?.length
          ? [{
              '@type': 'FAQPage',
              mainEntity: post.faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            }]
          : []),
      ],
    };

    const sectionsHtml = post.sections
      .map((sec) => {
        const heading = sec.heading ? `<h2>${escapeHtml(sec.heading)}</h2>` : '';
        const paras = (sec.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('');
        const bullets = sec.bullets?.length
          ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
          : '';
        const callout = sec.callout
          ? `<aside><strong>${escapeHtml(sec.callout.title)}</strong><p>${escapeHtml(sec.callout.text)}</p></aside>`
          : '';
        return `<section>${heading}${paras}${bullets}${callout}</section>`;
      })
      .join('');

    const faqHtml = post.faqs?.length
      ? `<section><h2>Frequently Asked Questions</h2>${post.faqs.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}</section>`
      : '';

    const ctaHtml = post.cta?.primaryTo
      ? `<p><a href="${escapeHtml(post.cta.primaryTo)}"><strong>${escapeHtml(post.cta.primaryLabel || 'Explore Fruit Junction')}</strong></a></p>`
      : '';

    const postBody = navShell(
      post.title,
      post.excerpt,
      `<article>
        <p><strong>${escapeHtml(post.category)}</strong> · Published ${escapeHtml(post.publishedAt)} · ${escapeHtml(post.readTime)}</p>
        ${sectionsHtml}
        ${ctaHtml}
        ${faqHtml}
        <p><a href="${BLOG_META.path}">← Back to all articles</a></p>
      </article>`,
      {
        src: post.coverImage,
        alt: post.coverAlt || post.title,
        width: 480,
        height: 480,
      },
    );

    await writeRoute(post.path, injectHead(template, {
      title: post.seoTitle || getBlogSeoTitle(post),
      description: post.metaDescription,
      canonicalPath: post.path,
      image: post.coverImage,
      ogType: 'article',
      schema: postSchema,
      bodyHtml: postBody,
    }));
    count++;
  }

  // 8. Policy Pages
  for (const pol of POLICY_PAGES) {
    const sectionsHtml = (pol.sections || [])
      .map((s) => `<section><h2>${escapeHtml(s.heading)}</h2><p>${escapeHtml(s.body)}</p></section>`)
      .join('');
    const polSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: pol.h1 || pol.title, item: `${SITE_URL}${pol.path}` },
      ],
    };
    await writeRoute(pol.path, injectHead(template, {
      title: pol.title,
      description: pol.description,
      canonicalPath: pol.path,
      schema: polSchema,
      bodyHtml: navShell(
        pol.h1 || pol.title.replace(' | Fruit Junction Kolkata', ''),
        pol.lead || pol.description,
        `${sectionsHtml}<p><a href="/plans">Explore morning subscription plans</a> · <a href="/menu">Browse fresh menu</a></p>`,
      ),
    }));
    count++;
  }

  // 8. Static 404.html (true HTTP 404 on Vercel for unknown paths!)
  await writeFile(
    path.join(DIST_DIR, '404.html'),
    injectHead(template, {
      title: 'Page Not Found | Fruit Junction',
      description: 'The requested page could not be found on Fruit Junction.',
      canonicalPath: '/404',
      noindex: true,
      bodyHtml: navShell('Page Not Found (404)', 'This link may have moved or been mistyped. Browse our fresh menu or Kolkata delivery areas.'),
    }),
    'utf8',
  );

  console.log(`[prerender] Wrote ${count} static SEO HTML pages + 404.html into dist/`);
}

main().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
