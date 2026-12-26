/**
 * Centralized SEO metadata, category landing pages, neighborhood landing pages,
 * and structured FAQs shared by React routes, sitemap generation, and prerendering.
 */
export const SITE_URL = 'https://fruitjunction.in';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-cover.jpg`;
export const PHONE_E164 = '+917890437011';
export const PHONE_DISPLAY = '+91 7890437011';
export const WHATSAPP_URL = 'https://wa.me/917890437011';
export const CONTACT_EMAIL = 'fruitjunction.in@gmail.com';

export const CORE_PAGES = [
  {
    path: '/',
    title: 'Fruit Junction | Fresh Fruit Bowls, Salads & Juices Delivered in Kolkata',
    description:
      'Morning-fresh cut fruit bowls, high-protein paneer salads, detox drinks, and cold-pressed juices delivered 6–9 AM across Salt Lake, New Town, Park Street & Kolkata. Zero added sugar.',
    h1: 'Fresh fruit bowls, salads & juices in Kolkata',
    lead: 'Hand-cut in Salt Lake every dawn. Zero added sugar, zero preservatives, delivered 6–9 AM across Kolkata.',
    changefreq: 'weekly',
    priority: '1.0',
  },
  {
    path: '/menu',
    title: 'Fresh Fruit Bowls, Salads & Juices Menu | Fruit Junction Kolkata',
    description:
      'Browse fresh cut fruit bowls, high-protein paneer salads, detox drinks, sprouts, and cold-pressed juices delivered 6–9 AM across Kolkata. Zero added sugar.',
    h1: 'Fresh Fruit Bowls, Salads & Juices Menu',
    lead: 'Explore all freshly prepared bowls, paneer salads, sprouts, cold-pressed juices, and detox drinks delivered across Kolkata.',
    changefreq: 'daily',
    priority: '0.9',
  },
  {
    path: '/plans',
    title: 'Morning Fruit & Salad Subscription Plans in Kolkata | Fruit Junction',
    description:
      'Start a 7-day fresh fruit trial (₹799) or monthly Mon–Sat morning subscription from ₹1,999 across Salt Lake, New Town & Kolkata. Free delivery, skip anytime before 8 PM.',
    h1: 'Morning Fruit & Salad Subscription Plans in Kolkata',
    lead: 'Prepaid Mon–Sat morning passes with free delivery, flexible skips before 8 PM, and zero added sugar.',
    changefreq: 'weekly',
    priority: '0.9',
  },
  {
    path: '/delivery-areas',
    title: 'Kolkata Delivery Areas & Pincodes | Fruit Junction',
    description:
      'Fresh cut fruit bowls, salads & cold-pressed juices delivered 6–9 AM across Salt Lake (700091), New Town (700156), Park Street (700016), Ballygunge (700019), Behala & Dum Dum.',
    h1: 'Fresh Fruit & Salad Delivery Areas in Kolkata',
    lead: 'Morning deliveries Mon–Sat between 6:00 AM and 9:00 AM across six major Kolkata zones with free delivery above ₹299.',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    path: '/why-fruit-junction',
    title: 'Why Fruit Junction | Fresh Fruit Bowls, Salads & Juices in Kolkata',
    description:
      'Why Kolkata trusts Fruit Junction for 6–9 AM handpicked fruit bowls, high-protein paneer salads & cold-pressed juices. Zero added sugar, zero preservatives.',
    h1: 'Why Fruit Junction',
    lead: 'Fresh fruit bowls, protein salads and cold-pressed juices, at your door in Kolkata between 6 and 9 AM.',
    changefreq: 'monthly',
    priority: '0.8',
  },
];

export const WHY_PAGE = CORE_PAGES[CORE_PAGES.length - 1];

export const SUBSCRIPTION_PLAN_PAGES = [
  {
    slug: 'trial-7-day',
    path: '/subscribe/trial-7-day',
    name: '7-Day Fresh Trial',
    title: '7-Day Fresh Fruit Bowl Trial (₹799) | Fruit Junction Kolkata',
    description:
      'Try 7 daily morning cut-fruit bowls and fresh juices delivered 6–9 AM across Kolkata for ₹799 (~₹114/day). Zero added sugar, no auto-debit.',
    priority: '0.8',
  },
  {
    slug: 'solo-morning',
    path: '/subscribe/solo-morning',
    name: 'Solo Morning',
    title: 'Solo Morning Fruit Subscription (₹1,999/mo) | Fruit Junction Kolkata',
    description:
      '26 Mon–Sat single cut-fruit bowls or 300 ml juices delivered 6–9 AM across Kolkata for ₹1,999/month (~₹77/day). Skip or pause anytime before 8 PM.',
    priority: '0.8',
  },
  {
    slug: 'health-routine',
    path: '/subscribe/health-routine',
    name: 'Health Routine',
    title: 'Health Routine Bowl + Juice Plan (₹3,000/mo) | Fruit Junction Kolkata',
    description:
      'Our most popular morning plan: 26 Mon–Sat drops with 1 fresh fruit bowl plus 1 cold-pressed juice or sprout salad delivered across Kolkata.',
    priority: '0.8',
  },
  {
    slug: 'family-basket',
    path: '/subscribe/family-basket',
    name: 'Family Basket',
    title: 'Family Fruit & Juice Basket Subscription | Fruit Junction Kolkata',
    description:
      '26 family-sized Mon–Sat morning drops for 3–4 people across Kolkata with priority 6–8 AM delivery, whole seasonal fruits, bowls, and fresh juices.',
    priority: '0.7',
  },
];

export const CATEGORY_PAGES = [
  {
    slug: 'fruit-bowls-kolkata',
    path: '/fruit-bowls-kolkata',
    eyebrow: 'Morning Cut Fruit Bowls',
    name: 'Fresh Fruit Bowls',
    catalogCategory: 'Fresh Fruit Bowls',
    title: 'Fresh Cut Fruit Bowl Delivery in Kolkata (6–9 AM) | Fruit Junction',
    description:
      'Order hygienically cut fresh fruit bowls and exotic fruit boxes in Kolkata. Triple-ozonated wash, zero added sugar, delivered 6–9 AM across Salt Lake, New Town & South Kolkata.',
    h1: 'Fresh Cut Fruit Bowl Delivery in Kolkata',
    lead: 'Zero-prep seasonal, tropical, and exotic fruit bowls hand-cut before sunrise, triple-ozonated washed, and sealed with zero added sugar or preservatives.',
    highlights: [
      'Hand-diced between 4:30 AM and 6:00 AM every morning — never stored overnight',
      'Triple-ozonated rinse for spotless hygiene during Kolkata summers & monsoons',
      'Single bowls starting at ₹209 or daily morning subscriptions from ~₹77/day',
      'Free morning delivery on orders above ₹299 and all subscription passes',
    ],
    editorialHeading: 'Why Kolkata Mornings Choose Our Cut Fruit Bowls',
    editorialCopy:
      'Unlike pre-packed supermarket trays that sit in cold storage for days, every Fruit Junction bowl is cut fresh in our Kolkata kitchen hours before it reaches your doorstep. Whether you want Alphonso mango, pink dragon fruit, Zespri kiwi, imported blueberries, or a classic creamy Greek yogurt fruit bowl, you get peak ripeness with zero added sugar.',
    faqs: [
      {
        q: 'How fresh are the cut fruit bowls delivered in Kolkata?',
        a: 'Every fruit bowl is washed with ozonated water, hand-cut before sunrise, sealed in food-grade containers, and delivered between 6:00 AM and 9:00 AM the same morning.',
      },
      {
        q: 'Can I subscribe to daily cut fruit bowl delivery?',
        a: 'Yes. Choose our 7-Day Fresh Trial (₹799) or Solo Morning monthly plan (₹1,999 for 26 Mon–Sat drops). You can pause or skip any day before 8:00 PM the previous evening.',
      },
      {
        q: 'Do you add sugar syrup or preservatives to keep fruits fresh?',
        a: 'Never. We rely on chilled, airtight dawn packing and same-morning delivery instead of sugar syrups, citric preservatives, or artificial colors.',
      },
    ],
  },
  {
    slug: 'protein-salads-kolkata',
    path: '/protein-salads-kolkata',
    eyebrow: 'High-Protein Vegetarian Meals',
    name: 'Protein Salads',
    catalogCategory: 'Healthy Salads',
    title: 'High-Protein Paneer Salad Delivery in Kolkata | Fruit Junction',
    description:
      'Fresh high-protein paneer salads, Jammu rajma bowls, and crisp veggie salads delivered in Kolkata. Zero mayo, zero preservatives — ideal for gym & office lunches.',
    h1: 'High-Protein Salad Delivery in Kolkata',
    lead: 'Clean, vegetarian protein salads made with fresh malai paneer, Jammu rajma, chia seeds, Spanish olives, and cold-pressed lemon-herb vinaigrettes.',
    highlights: [
      'Up to 28g bioavailable vegetarian protein per 250g bowl',
      'Fresh malai paneer, organic chia seeds, and slow-cooked red kidney beans',
      'No heavy mayonnaise or refined sugar dressings — only light olive & lemon dressings',
      'Delivered chilled across Salt Lake, New Town, Park Street, Ballygunge & more',
    ],
    editorialHeading: 'Macro-Friendly Vegetarian Salads Built for Kolkata Fitness Goals',
    editorialCopy:
      'Finding genuinely fresh, clean high-protein vegetarian salads in Kolkata without heavy cream dressings is tough. Our kitchen prepares every Cream Chia Paneer Salad, Lettuce Paprika Paneer Salad, and High Protein Rajma Salad daily using ozonated greens and light lemon-herb olive oil vinaigrettes — built for post-workout recovery, weight management, and office lunches.',
    faqs: [
      {
        q: 'Are Fruit Junction protein salads 100% vegetarian?',
        a: 'Yes. Every salad on our menu is 100% vegetarian, powered by fresh malai paneer, Jammu rajma, organic chia seeds, and live sprouts.',
      },
      {
        q: 'Do your salads use mayonnaise or sugary bottled dressings?',
        a: 'No. We dress every bowl with fresh lemon juice, Himalayan pink salt, roasted cumin, and cold-pressed olive oil vinaigrette.',
      },
      {
        q: 'Can I pair a protein salad with a daily fruit bowl or juice?',
        a: 'Yes — add salads to any single order or combine them with our morning subscriptions and save up to 20% on recurring weekly or monthly orders.',
      },
    ],
  },
  {
    slug: 'cold-pressed-juices-kolkata',
    path: '/cold-pressed-juices-kolkata',
    eyebrow: '100% Pure Raw Juices',
    name: 'Cold-Pressed Juices',
    catalogCategory: 'Fresh & Healthy Juices',
    title: 'Cold-Pressed Juice Delivery & Subscriptions in Kolkata | Fruit Junction',
    description:
      'Order raw cold-pressed orange, pomegranate, watermelon juices & berry smoothies in Kolkata. Zero water, zero sugar, zero preservatives — 6–9 AM delivery.',
    h1: 'Cold-Pressed Juice Delivery in Kolkata',
    lead: 'Unpasteurized, raw cold-pressed fruit juices and probiotic berry smoothies extracted fresh every morning with zero water dilution and zero added sugar.',
    highlights: [
      '100% pure Nagpur orange, Maharashtra anar & ripe Indian watermelon',
      'Zero added water, zero refined sugar, zero pasteurization heat',
      '300 ml–350 ml bottles sealed fresh and kept chilled below 6°C',
      'Save up to 20% with monthly morning juice subscriptions in Kolkata',
    ],
    editorialHeading: 'Why Cold-Pressed Beats Regular Sugar-Laden Juice',
    editorialCopy:
      'Traditional fast-spinning blenders generate heat and oxidize delicate enzymes and Vitamin C. Our cold-pressed juices preserve natural fruit nutrition, antioxidants, and crisp flavor — pressed fresh before dawn for early-morning delivery across Salt Lake, New Town, Park Street, Ballygunge, Behala, and Dum Dum.',
    faqs: [
      {
        q: 'Do you add water, ice, or sugar to your fruit juices?',
        a: 'Never. Every bottle contains 100% pure cold-pressed fruit (or yogurt/almond milk in our Wild Berry Blast Smoothie) with zero added water, sugar, or preservatives.',
      },
      {
        q: 'What is the shelf life of Fruit Junction cold-pressed juices?',
        a: 'Because our juices are raw and unpasteurized, they are best consumed the same day and stored chilled below 6°C.',
      },
      {
        q: 'Can I subscribe to morning cold-pressed juice delivery in Kolkata?',
        a: 'Yes! Our Solo Morning plan (₹1,999/month) and Health Routine plan (₹3,000/month) deliver fresh bottles Mon–Sat between 6:00 AM and 9:00 AM.',
      },
    ],
  },
  {
    slug: 'detox-drinks-kolkata',
    path: '/detox-drinks-kolkata',
    eyebrow: 'Diabetic-Safe Wellness Blends',
    name: 'Detox Drinks',
    catalogCategory: 'Detox & Wellness Drinks',
    title: 'Detox Juice Delivery in Kolkata | Lauki, Amla & ABC Blends',
    description:
      'Start your morning clean with cold-pressed lauki mint, amla anar, lemon cucumber & carrot-beet-ginger detox juices delivered 6–9 AM in Kolkata. Starting at ₹89.',
    h1: 'Detox Juice Delivery in Kolkata',
    lead: 'Fresh, diabetic-safe vegetable and Indian superfood blends — bottle gourd (lauki), wild amla, beetroot, carrot, ginger, and mint — cold-pressed every morning.',
    highlights: [
      'Low-calorie, diabetic-safe morning tonics starting at just ₹89 per 300 ml',
      'Signature blends: Loki Mint, Amla Anar, Carrot Beet Ginger & Lemon Mint Cooler',
      'Supports digestion, liver wellness, immunity, and natural hydration',
      'Delivered chilled before breakfast across six Kolkata delivery zones',
    ],
    editorialHeading: 'Daily Ayurvedic & Functional Detox Juices Made Fresh',
    editorialCopy:
      'Kolkata’s humid climate and busy schedules make hydration and clean digestion essential. Our raw detox juices combine traditional Indian wellness ingredients like bottle gourd (lauki), Indian gooseberry (amla), fresh ginger root, and ruby beetroot with zero added sugar or artificial preservatives.',
    faqs: [
      {
        q: 'Are your detox juices safe for diabetics?',
        a: 'Yes — blends like Loki Mint Detox, Amla Anar Detox, and Lemon Mint Green Cooler contain zero added sugar and focus on low-glycemic vegetables and herbs. Always check with your doctor for personalized dietary advice.',
      },
      {
        q: 'Which detox juice is best for morning acidity and bloating?',
        a: 'Our Loki Mint Detox Juice (bottle gourd, mint, ginger, lemon, pink salt) is specifically formulated to alkalize and soothe morning acidity.',
      },
      {
        q: 'Do you offer multi-day detox routines?',
        a: 'Yes! You can subscribe to any detox juice weekly (10% off) or monthly (20% off), or message us on WhatsApp to customize a 7-day cleanse.',
      },
    ],
  },
  {
    slug: 'sprouts-salad-kolkata',
    path: '/sprouts-salad-kolkata',
    eyebrow: 'Living Plant Protein',
    name: 'Healthy Sprouts',
    catalogCategory: 'Healthy Sprouts',
    title: 'Fresh Sprout Salad Delivery in Kolkata | Moong & Kala Chana',
    description:
      'Live organic green moong and kala chana sprout salad tossed with cucumber, tomato, pomegranate & fresh lemon. Delivered 6–9 AM in Kolkata from ₹169.',
    h1: 'Fresh Sprout Salad Delivery in Kolkata',
    lead: 'Active organic green moong and desi black chana sprouts finished with crisp cucumber, Roma tomatoes, ruby pomegranate arils, lemon juice, and pink rock salt.',
    highlights: [
      'Living sprouted legumes with higher enzyme & mineral bioavailability',
      'Ozonated rinse and freshly assembled every morning — never soggy',
      'Heart-friendly, zero-cholesterol plant protein for gym & breakfast routines',
      'Included as an option in our Health Routine morning subscription plan',
    ],
    editorialHeading: 'Zero-Prep Sprouts Without the Soaking & Waiting',
    editorialCopy:
      'Sprouting moong and kala chana properly takes 24–36 hours of rinsing and draining. Fruit Junction delivers crisp, hygienically rinsed living sprouts ready to eat straight from the bowl — ideal for fitness lovers, students, and busy professionals across Kolkata.',
    faqs: [
      {
        q: 'What comes in the Nutritious Sprout Salad?',
        a: 'Organic sprouted green moong, desi kala chana, English cucumber, Roma tomatoes, pomegranate arils, fresh yellow lemon juice, and Himalayan pink rock salt.',
      },
      {
        q: 'Is sprout salad delivered fresh in the morning?',
        a: 'Yes, all sprout bowls are assembled fresh before sunrise and delivered between 6:00 AM and 9:00 AM Mon–Sat across Kolkata.',
      },
    ],
  },
  {
    slug: 'corporate-fruit-boxes-kolkata',
    path: '/corporate-fruit-boxes-kolkata',
    eyebrow: 'Offices, Gyms & Events',
    name: 'Corporate Fruit Boxes',
    catalogCategory: 'Fresh Fruit Bowls',
    isCorporate: true,
    title: 'Corporate Fruit Boxes & Office Salad Delivery in Kolkata | Fruit Junction',
    description:
      'Daily hygienic cut-fruit boxes, protein salads & cold-pressed juices for offices, IT hubs, gyms & events in Salt Lake Sector V, New Town & Park Street, Kolkata.',
    h1: 'Corporate Fruit Boxes & Bulk Delivery in Kolkata',
    lead: 'Upgrade team breakfasts, gym pantries, and event catering with sealed, date-stamped fruit bowls, protein salads, and cold-pressed juices across Salt Lake Sector V, New Town, and Central Kolkata.',
    highlights: [
      'Reliable morning drop slots tailored to office desk hours (7:00–10:00 AM)',
      'Individual hygienically sealed bowls with zero-mess cutlery options',
      'Custom weekly/monthly invoicing for IT companies, startups, gyms & clinics',
      'Volume pricing starting from 10+ daily boxes with dedicated WhatsApp coordinator',
    ],
    editorialHeading: 'Fuel Your Team Across Salt Lake Sector V & New Town',
    editorialCopy:
      'Replace sugary pantry biscuits and fried snacks with real morning nutrition. Fruit Junction serves corporate teams, coworking spaces, fitness studios, and healthcare clinics across Salt Lake Sector V, New Town Action Areas I–III, and Park Street with consistent, date-stamped fresh bowls and juices.',
    faqs: [
      {
        q: 'What is the minimum order for corporate fruit boxes in Kolkata?',
        a: 'Bulk corporate pricing starts at 10+ bowls or juice bottles per delivery day. Message us on WhatsApp (+91 7890437011) for a sample box and custom quote.',
      },
      {
        q: 'Do you deliver to offices in Salt Lake Sector V and New Town?',
        a: 'Yes! Salt Lake (700091) and New Town (700156) are our primary morning routes, along with Park Street (700016) and Ballygunge (700019).',
      },
      {
        q: 'Can employees choose between fruit bowls, salads, and detox juices?',
        a: 'Absolutely. We curate rotating weekly menus combining seasonal fruit bowls, paneer/rajma protein salads, sprouts, and cold-pressed juices.',
      },
    ],
  },
];

export const LOCALITY_PAGES = [
  {
    slug: 'salt-lake',
    path: '/delivery/salt-lake',
    name: 'Salt Lake',
    pincode: '700091',
    title: 'Fresh Fruit Bowl & Salad Delivery in Salt Lake (700091) | Fruit Junction',
    description:
      'Morning-fresh cut fruit bowls, paneer protein salads & cold-pressed juices delivered 6–9 AM across Salt Lake Sectors I–V, Karunamoyee & Sector V IT hubs. Free insulated bag on Health Routine plans.',
    h1: 'Fresh Fruit Bowl & Salad Delivery in Salt Lake, Kolkata',
    lead: 'Our primary morning hub serving Salt Lake Sectors I–V, Karunamoyee, City Centre, and Sector V offices between 6:00 AM and 9:00 AM (Mon–Sat).',
    coverage: 'Salt Lake Sectors I, II, III, IV & V · Karunamoyee · BF/BG/CD/EC Blocks · City Centre 1 · IT Hub Offices',
    perk: 'Free insulated doorstep delivery bag included on Health Routine monthly plans.',
    editorialCopy:
      'Because our fruits are prepared in Salt Lake before sunrise, Salt Lake (700091) residents and Sector V professionals receive the shortest farm-to-doorstep window in Kolkata — crisp, chilled, and ready for breakfast or your gym bag with zero prep.',
    faqs: [
      {
        q: 'Do you deliver to Salt Lake Sector V offices and residential blocks?',
        a: 'Yes! We cover all blocks across Sectors I–V, Karunamoyee, and Sector V corporate offices in both 6:00–8:00 AM and 8:00–9:00 AM slots.',
      },
      {
        q: 'Is there an insulated bag option for early morning drops in Salt Lake?',
        a: 'Yes — Health Routine monthly subscribers in Salt Lake (700091) receive a complimentary insulated doorstep delivery bag so bowls stay chilled if you are still asleep.',
      },
    ],
  },
  {
    slug: 'new-town',
    path: '/delivery/new-town',
    name: 'New Town',
    pincode: '700156',
    title: 'Fresh Fruit Bowl & Salad Delivery in New Town (700156) | Fruit Junction',
    description:
      'Order fresh cut fruit bowls, protein salads & detox juices delivered 6–9 AM across New Town Action Areas I–III, Rajarhat & Eco Park vicinity. Free delivery above ₹299.',
    h1: 'Fresh Fruit Bowl & Salad Delivery in New Town, Kolkata',
    lead: 'Daily morning doorstep drops across Action Areas I, II & III, Eco Park vicinity, and Rajarhat residential complexes between 6:00 AM and 9:00 AM (Mon–Sat).',
    coverage: 'Action Areas I, II & III · Eco Park vicinity · Unitech / DLF IT Parks · Rajarhat gated societies',
    perk: 'Free insulated doorstep delivery bag included on Health Routine monthly plans.',
    editorialCopy:
      'Busy IT commuters and families across New Town Action Areas I–III rely on Fruit Junction for consistent, sugar-free morning nutrition delivered straight to gated society gates or apartment doors before work begins.',
    faqs: [
      {
        q: 'Which New Town Action Areas do you deliver to?',
        a: 'We deliver across Action Areas I, II, and III, Rajarhat residential complexes, and Eco Park vicinity (pincode 700156).',
      },
      {
        q: 'Can I pause deliveries when traveling out of New Town?',
        a: 'Yes. Pause or skip any morning drop before 8:00 PM IST the evening before, and your unused delivery day rolls over automatically.',
      },
    ],
  },
  {
    slug: 'park-street',
    path: '/delivery/park-street',
    name: 'Park Street',
    pincode: '700016',
    title: 'Fresh Fruit Bowl & Juice Delivery in Park Street (700016) | Fruit Junction',
    description:
      'Freshly cut fruit bowls, high-protein paneer salads & cold-pressed juices delivered 6–9 AM across Park Street, Camac Street & Central Kolkata. Zero added sugar.',
    h1: 'Fresh Fruit Bowl & Salad Delivery in Park Street, Kolkata',
    lead: 'Hygienic morning fruit bowls, detox drinks, and high-protein salads delivered to homes and offices along Park Street, Camac Street, and Free School Street.',
    coverage: 'Park Street · Camac Street · Free School Street · Mirza Ghalib Street · Nearby Central Kolkata offices',
    perk: 'Reliable 6:00–8:00 AM & 8:00–9:00 AM delivery slots for homes and corporate offices.',
    editorialCopy:
      'Skip greasy street snacks and expensive cafe bowls. Our Park Street (700016) morning route brings chilled, triple-ozonated cut fruits, pure cold-pressed juices, and paneer salads directly to central Kolkata offices and residences.',
    faqs: [
      {
        q: 'Do you deliver to Camac Street and Park Street offices?',
        a: 'Yes — we deliver both individual morning subscriptions and bulk corporate office fruit boxes across Park Street and Camac Street (700016).',
      },
    ],
  },
  {
    slug: 'ballygunge',
    path: '/delivery/ballygunge',
    name: 'Ballygunge',
    pincode: '700019',
    title: 'Fresh Fruit Bowl & Salad Delivery in Ballygunge (700019) | Fruit Junction',
    description:
      'Dawn-prepared cut fruit bowls, exotic mixes, paneer salads & cold-pressed juices delivered 6–9 AM across Ballygunge, Gariahat & Dover Lane, South Kolkata.',
    h1: 'Fresh Fruit Bowl & Salad Delivery in Ballygunge, Kolkata',
    lead: 'Serving South Kolkata households across Ballygunge, Gariahat, Dover Lane, and Hindustan Park with sugar-free morning bowls and juices (Mon–Sat).',
    coverage: 'Ballygunge Circular Road · Gariahat · Dover Lane · Hindustan Park · Nearby South Kolkata lanes',
    perk: 'Family Basket plans ideal for 3–4 member households with priority 6:00–8:00 AM drops.',
    editorialCopy:
      'From exotic dragon fruit & blueberry bowls to diabetic-safe lauki mint detox drinks, Ballygunge (700019) families trust Fruit Junction for effortless daily freshness without washing, peeling, or chopping.',
    faqs: [
      {
        q: 'Do you cover Gariahat and Dover Lane under Ballygunge delivery?',
        a: 'Yes! Both Gariahat and Dover Lane fall within our Ballygunge (700019) morning route, Mon–Sat between 6:00 AM and 9:00 AM.',
      },
    ],
  },
  {
    slug: 'behala',
    path: '/delivery/behala',
    name: 'Behala',
    pincode: '700034',
    title: 'Fresh Fruit Bowl & Juice Delivery in Behala (700034) | Fruit Junction',
    description:
      'Morning cut fruit bowls, sprout salads & cold-pressed juices delivered 6–9 AM across Behala, Parnasree & James Long Sarani, Kolkata. Free delivery above ₹299.',
    h1: 'Fresh Fruit Bowl & Salad Delivery in Behala, Kolkata',
    lead: 'Fresh, chilled morning drops across Behala, Parnasree, and James Long Sarani between 6:00 AM and 9:00 AM (Mon–Sat).',
    coverage: 'Behala Chowrasta · Parnasree · James Long Sarani · Manton & nearby residential lanes',
    perk: 'Free morning delivery on orders above ₹299 and all prepaid subscription plans.',
    editorialCopy:
      'Behala (700034) residents can now enjoy the same dawn-cut, zero-preservative fruit bowls, sprout salads, and cold-pressed juices as Salt Lake and South Kolkata — delivered right on schedule before breakfast.',
    faqs: [
      {
        q: 'What are the delivery slots for Behala (700034)?',
        a: 'We deliver Monday to Saturday in two slots: 6:00–8:00 AM and 8:00–9:00 AM. You can pick your preferred slot at checkout.',
      },
    ],
  },
  {
    slug: 'dum-dum',
    path: '/delivery/dum-dum',
    name: 'Dum Dum',
    pincode: '700028',
    title: 'Fresh Fruit Bowl & Salad Delivery in Dum Dum (700028) | Fruit Junction',
    description:
      'Order morning-fresh cut fruit bowls, high-protein salads & detox juices delivered 6–9 AM across Dum Dum, Cantonment & North Kolkata. Zero added sugar.',
    h1: 'Fresh Fruit Bowl & Salad Delivery in Dum Dum, Kolkata',
    lead: 'Morning deliveries across Dum Dum, Cantonment, and nearby North Kolkata neighborhoods between 6:00 AM and 9:00 AM (Mon–Sat).',
    coverage: 'Dum Dum · Dum Dum Cantonment · Motijheel · Nearby North Kolkata residential areas',
    perk: 'Try a 7-Day Fresh Trial for ₹799 with zero auto-debit before committing monthly.',
    editorialCopy:
      'Start your mornings healthier in Dum Dum (700028) with ready-to-eat tropical fruit bowls, fresh pomegranate juice, and protein-packed paneer salads delivered chilled to your door.',
    faqs: [
      {
        q: 'Can I check if my exact street near Dum Dum is serviceable?',
        a: 'Yes! Message your pincode and landmark on WhatsApp (+91 7890437011) and our route team will confirm within minutes.',
      },
    ],
  },
];

export const HOME_FAQS = [
  {
    q: 'Which areas of Kolkata does Fruit Junction deliver to?',
    aText:
      'We deliver across Salt Lake (700091), New Town (700156), Park Street (700016), Ballygunge (700019), Behala (700034), and Dum Dum (700028). Message us on WhatsApp (+91 7890437011) to check a nearby pincode.',
  },
  {
    q: 'What time do morning deliveries arrive?',
    aText:
      'All fresh fruit bowls, protein salads, and cold-pressed juices are prepared before sunrise and delivered Monday to Saturday in two slots: 6:00–8:00 AM or 8:00–9:00 AM.',
  },
  {
    q: 'Do you add sugar, preservatives, or artificial colors?',
    aText:
      'Never. Every fruit bowl, salad, detox drink, and juice is 100% natural, triple-ozonated washed, and sealed fresh the same morning with zero added sugar or preservatives.',
  },
  {
    q: 'How do monthly subscriptions, skips, and pauses work?',
    aText:
      'Subscriptions are prepaid one-time passes (no surprise auto-debits) covering exact Mon–Sat delivery days — Sundays are skipped automatically. You can skip or pause a morning drop anytime before 8:00 PM IST the previous evening, and skipped days roll over automatically.',
  },
  {
    q: 'Is delivery free?',
    aText:
      'Yes — delivery is free on single orders above ₹299 and on all morning subscription plans across our Kolkata delivery zones.',
  },
  {
    q: 'Can we order corporate fruit boxes or bulk office orders?',
    aText:
      'Yes! We supply offices, gyms, and events across Salt Lake Sector V, New Town, and Central Kolkata. Message us on WhatsApp (+91 7890437011) or email fruitjunction.in@gmail.com for custom quotes.',
  },
];

export const POLICY_PAGES = [
  {
    path: '/privacy-policy',
    title: 'Privacy Policy | Fruit Junction Kolkata',
    description: 'How Fruit Junction collects, uses, and protects your order and account information.',
    changefreq: 'yearly',
    priority: '0.3',
  },
  {
    path: '/terms',
    title: 'Terms & Conditions | Fruit Junction Kolkata',
    description: 'Terms of service governing orders, subscriptions, and deliveries from Fruit Junction Kolkata.',
    changefreq: 'yearly',
    priority: '0.3',
  },
  {
    path: '/refund-policy',
    title: 'Refund & Cancellation Policy | Fruit Junction Kolkata',
    description: 'Skip, pause, cancellation, and refund rules for Fruit Junction single orders and morning subscriptions.',
    changefreq: 'yearly',
    priority: '0.4',
  },
];
