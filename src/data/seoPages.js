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
    title: 'Fruit Junction Kolkata: Cut Fruits, Salads & Juice',
    description:
      'Fresh cut fruits, 28g protein paneer salads & cold-pressed juices from ₹89. Delivered 6–9 AM in Salt Lake, New Town & Kolkata. Zero sugar.',
    h1: 'Fresh fruit bowls, salads & juices in Kolkata',
    lead: 'Hand-cut in Salt Lake every dawn. Zero added sugar, zero preservatives, delivered 6–9 AM across Kolkata.',
    changefreq: 'weekly',
    priority: '1.0',
  },
  {
    path: '/menu',
    title: 'Menu: Cut Fruits, Salads & Juices | Fruit Junction',
    description:
      'Order fresh cut fruit bowls from ₹209, 28g protein paneer salads from ₹189 & raw cold-pressed juices from ₹89. 6–9 AM delivery across Kolkata.',
    h1: 'Fresh Fruit Bowls, Salads & Juices Menu',
    lead: 'Explore all freshly prepared bowls, paneer salads, sprouts, cold-pressed juices, and detox drinks delivered across Kolkata.',
    changefreq: 'daily',
    priority: '0.9',
  },
  {
    path: '/plans',
    title: 'Morning Fruit Subscription Plans Kolkata — From ₹799',
    description:
      'Start a 7-day fresh fruit trial (₹799) or Mon–Sat monthly subscription from ₹1,999 (~₹77/day) across Kolkata. Free delivery, skip anytime.',
    h1: 'Morning Fruit & Salad Subscription Plans in Kolkata',
    lead: 'Prepaid Mon–Sat morning passes with free delivery, flexible skips before 8 PM, and zero added sugar.',
    changefreq: 'weekly',
    priority: '0.9',
  },
  {
    path: '/delivery-areas',
    title: 'Kolkata Delivery Areas & Pincodes | Fruit Junction',
    description:
      '6–9 AM morning delivery across Salt Lake (700091), New Town (700156), Park Street (700016), Ballygunge (700019), Behala & Dum Dum.',
    h1: 'Fresh Fruit & Salad Delivery Areas in Kolkata',
    lead: 'Morning deliveries Mon–Sat between 6:00 AM and 9:00 AM across six major Kolkata zones with free delivery above ₹299.',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    path: '/why-fruit-junction',
    title: 'Why Fruit Junction | 6–9 AM Fresh Bowls Kolkata',
    description:
      'Hand-cut at 4:30 AM, ozonated washed & zero added sugar. See why Salt Lake, New Town & Kolkata regulars trust our bowls, salads & juices.',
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
    badge: 'Starter',
    price: 799,
    durationDays: 7,
    periodLabel: '7 days',
    perDay: 114,
    title: '7-Day Fresh Fruit Trial (₹799) | Fruit Junction',
    description:
      'Try 7 daily morning cut-fruit bowls and fresh juices delivered 6–9 AM across Kolkata for ₹799 (~₹114/day). Zero added sugar, no auto-debit.',
    lead: 'Seven consecutive Mon–Sat morning deliveries of rotating cut-fruit bowls paired with raw cold-pressed juices — test our dawn kitchen quality before choosing a monthly pass.',
    idealFor: 'First-time Kolkata subscribers testing freshness, taste, and 6–9 AM doorstep punctuality before committing to 26 drops.',
    highlights: [
      '7 exact Mon–Sat delivery days (~₹114/drop) — Sundays automatically skipped',
      'Rotating seasonal bowls (Exotic Dragonfruit, Tropical Mango, Creamy Yogurt) + 300 ml juice',
      'Zero added sugar, zero preservatives, triple-ozonated wash at 4:30 AM daily',
      'One-time Razorpay pass with free morning delivery and no automatic renewal charges',
    ],
    sampleRotation: [
      'Days 1 & 4: Tropical Mango & Pineapple Cut Fruit Bowl (350g) + Mint Splash',
      'Days 2 & 5: Exotic Dragonfruit, Kiwi & Blueberry Bowl (300g) + Orange Juice',
      'Days 3, 6 & 7: Creamy Honey-Yogurt Fruit Bowl + Anar / Watermelon Juice',
    ],
    faqs: [
      {
        q: 'Does the 7-Day Fresh Trial auto-renew after 7 days?',
        a: 'No. All Fruit Junction plans are one-time prepaid passes with zero automatic card or UPI mandates.',
      },
      {
        q: 'Can I skip a day during my 7-day trial?',
        a: 'Yes — pause or skip any drop before 8:00 PM IST the previous evening and that day rolls over automatically to extend your pass.',
      },
    ],
    priority: '0.8',
  },
  {
    slug: 'solo-morning',
    path: '/subscribe/solo-morning',
    name: 'Solo Morning',
    badge: 'Value',
    price: 1999,
    durationDays: 26,
    periodLabel: 'month',
    perDay: 77,
    title: 'Solo Morning Plan ₹1,999/mo (~₹77/day) | Kolkata',
    description:
      '26 Mon–Sat cut-fruit bowls or 300 ml juices delivered 6–9 AM across Kolkata for ₹1,999/mo (~₹77/day). Skip or pause anytime before 8 PM.',
    lead: 'Twenty-six Mon–Sat morning drops built for solo professionals, students, and fitness regulars in Kolkata who want effortless dawn nutrition at ~₹77 per drop.',
    idealFor: 'Working professionals, students, and gym regulars wanting one chilled cut-fruit bowl or pure cold-pressed juice every weekday morning.',
    highlights: [
      '26 Mon–Sat morning deliveries (~₹77/drop) with zero delivery fee across all 6 zones',
      'Choice of daily hand-cut seasonal fruit bowl or 300 ml cold-pressed fruit/detox juice',
      '8:00 PM IST flexibility: pause when traveling and unused days roll over automatically',
      'Choice of 6:00–8:00 AM early riser slot or 8:00–9:00 AM office-prep slot',
    ],
    sampleRotation: [
      'Mon & Thu: Tropical Seasonal Cut Fruit Bowl (apple, papaya, pineapple, pomegranate)',
      'Tue & Fri: Raw Cold-Pressed Nagpur Orange or Ruby Anar Juice (300 ml)',
      'Wed & Sat: Creamy Yogurt Fruit Bowl or Sugar-Free Lauki Mint Detox Cooler',
    ],
    faqs: [
      {
        q: 'How are the 26 deliveries counted on the Solo Morning plan?',
        a: 'We count exact Mon–Sat delivery drops, never calendar days. Sundays and any day you skip before 8:00 PM IST automatically extend your end date.',
      },
      {
        q: 'Can I switch between 6–8 AM and 8–9 AM slots mid-month?',
        a: 'Yes — update your morning delivery slot anytime before 8:00 PM IST from your dashboard for the next morning drop.',
      },
    ],
    priority: '0.8',
  },
  {
    slug: 'health-routine',
    path: '/subscribe/health-routine',
    name: 'Health Routine',
    badge: 'Most popular',
    price: 3000,
    durationDays: 26,
    periodLabel: 'month',
    perDay: 115,
    title: 'Health Routine Bowl + Juice ₹3,000/mo | Kolkata',
    description:
      'Our most popular morning plan: 26 Mon–Sat drops with 1 fresh fruit bowl plus 1 cold-pressed juice or sprout salad delivered across Kolkata.',
    lead: 'Kolkata’s most popular complete morning combo: 26 Mon–Sat doorstep drops pairing one dawn-cut fruit bowl with one 300 ml cold-pressed juice or living sprout salad every single morning.',
    idealFor: 'Daily health-routine builders, gym-goers, and clean eaters seeking fiber, micronutrients, and plant protein in one sealed morning box.',
    highlights: [
      '26 Mon–Sat dual drops (~₹115/day): 1 Fresh Fruit Bowl + 1 Cold-Pressed Juice or Sprout Salad',
      'Free insulated doorstep bag included on Health Routine plans across Salt Lake & New Town',
      'Complete zero-sugar, zero-preservative preparation between 4:30 AM and 6:00 AM daily',
      'Skip, pause, or swap slots anytime before 8:00 PM IST with automatic day rollover',
    ],
    sampleRotation: [
      'Mon & Thu: Tropical Fruit Bowl (350g) + Raw Nagpur Orange Cold-Pressed Juice (300 ml)',
      'Tue & Fri: Exotic Dragonfruit & Blueberry Bowl (300g) + Nutritious Moong & Chana Sprout Salad',
      'Wed & Sat: Creamy Honey-Yogurt Fruit Bowl + Diabetic-Safe Amla Anar or Loki Mint Detox',
    ],
    faqs: [
      {
        q: 'What comes inside each Health Routine morning delivery?',
        a: 'Every Mon–Sat delivery includes two sealed items prepared that dawn: one generous cut-fruit bowl plus either a 300 ml pure cold-pressed juice / detox drink or a crisp sprout salad.',
      },
      {
        q: 'Do Health Routine subscribers get an insulated doorstep bag?',
        a: 'Yes! Subscribers in Salt Lake (700091) and New Town (700156) receive a complimentary insulated doorstep delivery bag so early 6–8 AM drops stay chilled if left at your door.',
      },
      {
        q: 'How does skipping or pausing a day work?',
        a: 'Open My Subscriptions on fruitjunction.in before 8:00 PM IST to skip tomorrow or pause while out of town. Each skipped drop pushes your plan end date forward automatically.',
      },
    ],
    priority: '0.8',
  },
  {
    slug: 'family-basket',
    path: '/subscribe/family-basket',
    name: 'Family Basket',
    badge: 'Family Pack',
    price: 5499,
    durationDays: 26,
    periodLabel: 'month',
    perDay: 212,
    title: 'Family Fruit Basket ₹5,499/mo Kolkata | FJ',
    description:
      '26 family-sized Mon–Sat morning drops for 3–4 people across Kolkata with priority 6–8 AM delivery, whole fruits, bowls, and fresh juices.',
    lead: 'Designed for 3–4 member Kolkata households: 26 family-sized Mon–Sat morning drops combining whole curated seasonal fruits, cut-fruit bowls, and cold-pressed juices with priority routing.',
    idealFor: 'Joint families, parents wanting kids and seniors eating fresh fruit daily, and households replacing wet-market trips.',
    highlights: [
      '26 generous Mon–Sat family drops (~₹212/day total for 3–4 people, ~₹53–₹70/person)',
      'Balanced mix of cut fruit bowls, whole handpicked fruits, paneer/sprout bowls & fresh juices',
      'Priority 6:00–8:00 AM morning dispatch before school & office breakfast rush',
      'Zero market bargaining, triple-ozonated hygiene, and 8 PM skip/pause rollover included',
    ],
    sampleRotation: [
      'Mon & Thu: 2 Family Cut Fruit Bowls + 2 Cold-Pressed Fruit Juices + Whole Seasonal Pack',
      'Tue & Fri: Exotic Blueberry & Kiwi Family Platter + Sprout Protein Bowl + Amla Detox Bottles',
      'Wed & Sat: Creamy Yogurt Fruit Pack + Tropical Mango/Melon Portions + Fresh Orange Bottles',
    ],
    faqs: [
      {
        q: 'How many people does the Family Basket serve daily?',
        a: 'Each Mon–Sat delivery is portioned comfortably for 3–4 family members — mixing zero-prep cut bowls with whole seasonal produce and fresh juices.',
      },
      {
        q: 'Can our family share dietary preferences like no papaya or less citrus?',
        a: 'Yes! Add your household dietary notes during checkout or via WhatsApp (+91 7890437011) and our dawn kitchen customizes your rotation.',
      },
    ],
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
    title: 'Order Fresh Cut Fruit Bowls Kolkata — ₹209+ (6–9 AM)',
    description:
      'Order fresh cut fruit bowls near you in Kolkata from ₹209 (or ₹799 7-day trial). Hand-cut at 4:30 AM, triple-ozonated, zero sugar, free delivery >₹299.',
    h1: 'Fresh Cut Fruit Bowl Delivery in Kolkata',
    lead: 'Zero-prep seasonal, tropical, and exotic fruit bowls hand-cut before sunrise, triple-ozonated washed, and sealed with zero added sugar or preservatives.',
    comparisonTitle: 'Fresh Cut Fruit Bowl Menu, Portions & Prices in Kolkata',
    comparisonColumns: ['Fruit Bowl', 'Weight', 'Price', 'Signature Fruits Inside'],
    comparisonRows: [
      ['Tropical Mango Fruit Bowl', '350g bowl', '₹209', 'Alphonso mango, Queen pineapple, papaya, watermelon, mint & chia'],
      ['Exotic Fruit Mix Bowl', '300g bowl', '₹219', 'Pink dragon fruit, imported blueberries, kiwi, red globe grapes & apple'],
      ['Creamy Fruit Bowl Deluxe', '350g bowl', '₹249', 'Washington apple, mango, kiwi, pomegranate & banana in Greek honey-yogurt'],
    ],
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
    title: 'High-Protein Paneer Salads Kolkata (28g · ₹189+) | FJ',
    description:
      'Fresh malai paneer & Jammu rajma protein salads delivered in Kolkata from ₹189. Zero mayo, light lemon-herb dressing for gym & office.',
    h1: 'High-Protein Salad Delivery in Kolkata',
    lead: 'Clean, vegetarian protein salads made with fresh malai paneer, Jammu rajma, chia seeds, Spanish olives, and cold-pressed lemon-herb vinaigrettes.',
    comparisonTitle: 'High-Protein Vegetarian Salad Menu & Macros in Kolkata',
    comparisonColumns: ['Protein Salad', 'Portion', 'Price', 'Protein Source & Dressing'],
    comparisonRows: [
      ['Paneer Protein Salad Classic', '250g bowl', '₹189', 'Fresh malai paneer, cucumber, tomato, mint, roasted jeera & lemon'],
      ['Cream Chia Paneer Salad', '250g bowl', '₹199', '28g protein malai paneer, organic chia seeds, bell peppers & olive vinaigrette'],
      ['High Protein Rajma Salad', '250g bowl', '₹289', 'Jammu red kidney beans, sweet corn, capsicum, coriander & lemon-olive oil'],
      ['Lettuce Paprika Paneer Salad', '250g bowl', '₹349', 'Paprika-marinated paneer, iceberg lettuce, Spanish olives & herb olive oil'],
    ],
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
    title: 'Cold-Pressed Juice Delivery Kolkata — Raw ₹99+ (6–9 AM)',
    description:
      '100% raw cold-pressed orange, pomegranate, watermelon juices & berry smoothies home delivered in Kolkata from ₹99. Zero water, zero sugar, 6–9 AM.',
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
    title: 'Lauki, Amla & Vegetable Detox Juices Kolkata — ₹89+',
    description:
      'Order raw bottle gourd (lauki) mint, amla anar, cucumber & carrot-beet-ginger vegetable juices in Kolkata from ₹89. Zero sugar, chilled 6–9 AM delivery.',
    h1: 'Lauki, Amla & Vegetable Detox Juice Delivery in Kolkata',
    lead: 'Fresh, diabetic-safe vegetable and Indian superfood blends — bottle gourd (lauki), wild amla, beetroot, carrot, ginger, and mint — cold-pressed every morning.',
    highlights: [
      'Low-calorie, diabetic-safe morning tonics starting at just ₹89 per 300 ml',
      'Signature blends: Loki Mint (Lauki), Amla Anar, Carrot Beet Ginger & Lemon Mint Cooler',
      'Supports digestion, liver wellness, immunity, and natural hydration',
      'Delivered chilled before breakfast across six Kolkata delivery zones',
    ],
    editorialHeading: 'Daily Ayurvedic & Vegetable Detox Juices Made Fresh',
    editorialCopy:
      'Looking for fresh lauki juice or raw vegetable juices near you in Kolkata? Our kitchen cold-presses tender bottle gourd (lauki), Indian gooseberry (amla), field cucumber, farm carrots, and ruby beetroot at dawn with zero added sugar, ice, or artificial preservatives.',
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
    title: 'Fresh Sprout Salad Delivery Kolkata (250g · ₹169) | FJ',
    description:
      'Order live organic green moong & kala chana sprout salad in Kolkata for ₹169 (250g). Triple-ozonated wash, zero oil, 6–9 AM chilled delivery.',
    h1: 'Fresh Sprout Salad Delivery in Kolkata',
    lead: 'Active organic green moong and desi black chana sprouts finished with crisp cucumber, Roma tomatoes, ruby pomegranate arils, lemon juice, and pink rock salt.',
    comparisonTitle: 'Morning Sprout & Plant Protein Options in Kolkata',
    comparisonColumns: ['Morning Option', 'Portion / Drops', 'Price', 'Nutrition Highlights'],
    comparisonRows: [
      ['Nutritious Sprout Salad', '250g single bowl', '₹169', 'Live green moong, kala chana, pomegranate, cucumber, tomato & lemon'],
      ['High Protein Rajma Salad', '250g single bowl', '₹289', 'Boiled Jammu rajma, sweet corn, capsicum, coriander & lemon-olive oil'],
      ['Health Routine Monthly Pass', '26 Mon–Sat drops', '₹3,000 (~₹115/day)', '1 Fresh Cut Fruit Bowl + 1 Sprout Salad or 300 ml Cold-Pressed Juice'],
    ],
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
    title: 'Office & Corporate Fruit Boxes Kolkata — Salt Lake & Sec V',
    description:
      'Sealed cut-fruit boxes, 28g salads & juices for Salt Lake Sector V, New Town & Park Street offices & gyms (10+ boxes). Custom weekly/monthly billing.',
    h1: 'Corporate Fruit Boxes & Bulk Delivery in Kolkata',
    lead: 'Upgrade team breakfasts, gym pantries, and event catering with sealed, date-stamped fruit bowls, protein salads, and cold-pressed juices across Salt Lake Sector V, New Town, and Central Kolkata.',
    comparisonTitle: 'Corporate & Office Pantry Plans in Kolkata (10+ Daily Boxes)',
    comparisonColumns: ['Team Size', 'Recommended Daily Mix', 'Delivery Slot', 'Billing & Support'],
    comparisonRows: [
      ['10–24 Boxes / Day', 'Mixed cut fruit bowls + 300 ml cold-pressed juices', '7:00–9:00 AM', 'Weekly invoice · WhatsApp coordinator'],
      ['25–49 Boxes / Day', 'Fruit bowls + 28g paneer/sprout salads + detox shots', '7:00–9:30 AM', 'Consolidated weekly/monthly GST/invoice'],
      ['50+ Boxes / Events', 'Custom curated wellness trays, nuts & juices', 'Custom office window', 'Dedicated Sector V / New Town route van'],
    ],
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
  {
    slug: 'mixed-fruit-box-kolkata',
    path: '/mixed-fruit-box-kolkata',
    eyebrow: 'Cut Fruits & Mixed Fruit Boxes',
    name: 'Mixed Fruit Boxes',
    catalogCategory: 'Fresh Fruit Bowls',
    includedCategories: ['Fresh Fruit Bowls', 'Healthy Dry Fruits & Nuts', 'Healthy Seeds'],
    title: 'Order Mixed Fruit Box & Cut Fruits Kolkata — ₹209+',
    description:
      'Order fresh cut fruits & mixed fruit boxes in Kolkata from ₹209 (300g–350g) or ₹77/day monthly. Triple-ozonated wash, zero sugar, 6–9 AM delivery.',
    h1: 'Mixed Fruit Box & Cut Fruits Delivery in Kolkata',
    lead: 'Ready-to-eat mixed fruit boxes packed before sunrise with Washington apples, Alphonso mango, kiwi, pink dragon fruit, blueberries, and pomegranate — zero chopping, zero added sugar.',
    comparisonTitle: 'Mixed Fruit Box Options, Weights & Pricing in Kolkata',
    comparisonColumns: ['Box / Pass', 'Portion / Drops', 'Price', 'What Is Inside'],
    comparisonRows: [
      ['Tropical Mango Fruit Bowl', '350g single box', '₹209', 'Alphonso mango, pineapple, papaya, watermelon, mint & chia'],
      ['Exotic Fruit Mix Bowl', '300g single box', '₹219', 'Pink dragon fruit, imported blueberries, kiwi, red grapes & apple'],
      ['Creamy Fruit Bowl Deluxe', '350g single box', '₹249', 'Apple, mango, kiwi, pomegranate & banana in Greek honey-yogurt'],
      ['7-Day Fresh Trial Pass', '7 Mon–Sat mornings', '₹799 (~₹114/day)', 'Rotating mixed cut-fruit boxes + cold-pressed juices (free delivery)'],
      ['Solo Morning Monthly', '26 Mon–Sat mornings', '₹1,999 (~₹77/day)', 'Daily cut-fruit box or 300 ml juice with 8 PM skip rollover'],
    ],
    highlights: [
      'Handpicked daily & cut between 4:30 AM and 6:00 AM — never stored overnight',
      'Triple-ozonated rinse for spotless hygiene instead of street-side fruit plates',
      'Single mixed fruit boxes from ₹209 or ₹799 7-Day Fresh Trial (~₹114/day)',
      'Free delivery across Salt Lake, New Town, Park Street, Ballygunge, Behala & Dum Dum above ₹299',
    ],
    editorialHeading: 'Fresh Cut Fruits Near You in Kolkata — Delivered Zero-Prep at Dawn',
    editorialCopy:
      'Searching for fresh cut fruits or a mixed fruit box near you in Kolkata? Instead of waiting on overnight supermarket trays or washing produce before work, Fruit Junction prepares Tropical Mango, Exotic Dragon Fruit & Blueberry, and Creamy Greek-Yogurt fruit boxes hours before delivery so every bite arrives crisp and chilled.',
    faqs: [
      {
        q: 'What comes in a Fruit Junction mixed fruit box?',
        a: 'Choose from our Exotic Fruit Mix Bowl (300g — dragon fruit, imported blueberries, kiwi, red grapes, Washington apple & chia), Tropical Mango Fruit Bowl (350g — mango, pineapple, papaya, watermelon), or Creamy Fruit Bowl Deluxe (350g with light Greek honey-yogurt).',
      },
      {
        q: 'How fast do cut fruits and mixed fruit boxes arrive in Kolkata?',
        a: 'All boxes are prepared at dawn and delivered Monday to Saturday between 6:00 AM and 9:00 AM across Salt Lake (700091), New Town (700156), Park Street (700016), Ballygunge (700019), Behala (700034), and Dum Dum (700028).',
      },
      {
        q: 'Can I order a daily mixed fruit box subscription?',
        a: 'Yes! Start with our 7-Day Fresh Trial for ₹799 (no auto-debit) or the Solo Morning plan at ₹1,999/month for 26 Mon–Sat deliveries (~₹77/day).',
      },
    ],
  },
  {
    slug: 'fruit-salad-delivery-kolkata',
    path: '/fruit-salad-delivery-kolkata',
    eyebrow: 'Hygienic Fruit & Protein Salads',
    name: 'Fruit Salad Delivery',
    catalogCategory: 'Fresh Fruit Bowls',
    includedCategories: ['Fresh Fruit Bowls', 'Healthy Sprouts', 'Healthy Salads'],
    title: 'Fruit Salad Online Order & Price Kolkata — ₹169+ (6–9 AM)',
    description:
      'Order hygienic fresh fruit salads, sprout bowls & paneer salads online in Kolkata from ₹169–₹349. Cleaner than street fruit chaat, zero sugar, 6–9 AM.',
    h1: 'Fresh Fruit Salad Delivery in Kolkata',
    lead: 'Clean, ready-to-eat fruit salads, living sprout salads, and high-protein vegetarian salads prepared before sunrise — a safe, sugar-free upgrade over street-side fruit chaat.',
    comparisonTitle: 'Kolkata Fruit Salad & Protein Salad Price List (6–9 AM Delivery)',
    comparisonColumns: ['Salad Bowl', 'Portion', 'Price', 'Prep & Dressing'],
    comparisonRows: [
      ['Nutritious Sprout Salad', '250g bowl', '₹169', 'Live green moong, kala chana, pomegranate & fresh lemon'],
      ['Paneer Protein Salad Classic', '250g bowl', '₹189', 'Fresh malai paneer, cucumber, tomato, mint & roasted jeera'],
      ['Cream Chia Paneer Salad', '250g bowl', '₹199', '28g protein paneer, chia seeds, bell peppers & lemon-herb olive dressing'],
      ['Tropical Mango Fruit Bowl', '350g bowl', '₹209', 'Fresh cut mango, pineapple, papaya, watermelon & chia'],
      ['Exotic Fruit Mix Bowl', '300g bowl', '₹219', 'Dragon fruit, blueberries, kiwi, red grapes & Washington apple'],
      ['Creamy Fruit Bowl Deluxe', '350g bowl', '₹249', 'Seasonal cut fruit medley in probiotic Greek honey-yogurt'],
    ],
    highlights: [
      'Triple-ozonated wash with sealed, date-stamped food-grade bowls',
      'Zero chaat-syrup dilution, zero artificial sweeteners, zero preservatives',
      'Fruit salads, live moong/chana sprouts & 28g protein paneer salads in one menu',
      'Morning delivery Mon–Sat (6–8 AM & 8–9 AM) across 6 major Kolkata zones',
    ],
    editorialHeading: 'Why Kolkata Swapped Street Fruit Chaat for Dawn-Sealed Fruit Salads',
    editorialCopy:
      'Whether you want a chilled mixed fruit salad for breakfast or a high-protein paneer and sprout salad for lunch, water quality and same-morning prep matter in Kolkata’s weather. Fruit Junction washes every fruit and green in ozonated water, dices fresh at 4:30 AM, and delivers sealed bowls straight to your doorstep.',
    faqs: [
      {
        q: 'Do you deliver fruit salads near Salt Lake, New Town, and South Kolkata?',
        a: 'Yes! We deliver Mon–Sat (6:00–9:00 AM) across Salt Lake (700091), New Town (700156), Park Street (700016), Ballygunge (700019), Behala (700034), and Dum Dum (700028).',
      },
      {
        q: 'Do your fruit salads contain added sugar or chaat masala?',
        a: 'Our fruit salads are 100% pure fruit (or light probiotic Greek yogurt in the Creamy Deluxe bowl) with zero added sugar, syrups, or preservatives.',
      },
    ],
  },
  {
    slug: 'order-fresh-juice-online-kolkata',
    path: '/order-fresh-juice-online-kolkata',
    eyebrow: 'Order Juice Online · Kolkata',
    name: 'Order Fresh Juice Online',
    catalogCategory: 'Fresh & Healthy Juices',
    includedCategories: ['Fresh & Healthy Juices', 'Detox & Wellness Drinks'],
    title: 'Order Fresh Juice Online Near You in Kolkata — ₹89+ Raw',
    description:
      'Order 100% raw orange, anar, watermelon, lauki & vegetable juices online in Kolkata from ₹89 (300 ml). Zero water or sugar, 6–9 AM doorstep delivery.',
    h1: 'Order Fresh Cold-Pressed Juice Online in Kolkata',
    lead: '100% raw Nagpur orange, ruby pomegranate, watermelon, and Ayurvedic lauki-amla detox juices pressed at 5 AM and delivered chilled across Kolkata with zero water or sugar.',
    comparisonTitle: 'Order Fresh Juice Online: 300 ml Menu & Prices in Kolkata',
    comparisonColumns: ['Cold-Pressed Juice', 'Size', 'Price', 'Main Ingredients'],
    comparisonRows: [
      ['Lemon Mint Green Cooler', '300 ml', '₹89', 'Field cucumber, peppermint, yellow lemon & pink salt'],
      ['Loki (Lauki) Mint Detox', '300 ml', '₹99', 'Tender bottle gourd (lauki), fresh mint, ginger & lemon'],
      ['Watermelon Fresh Juice', '300 ml', '₹99', 'Ripe Indian watermelon, lemon hint & mint'],
      ['Carrot Beet Ginger Detox', '300 ml', '₹119', 'Sweet farm carrots, ruby beetroot, ginger & lemon'],
      ['Pure Cold Pressed Orange Juice', '300 ml', '₹129', '100% Nagpur oranges with natural citrus pulp'],
      ['Amla Anar Detox Juice', '300 ml', '₹129', 'Wild Indian gooseberry (amla), pomegranate & ginger'],
      ['Fresh Pomegranate Juice', '300 ml', '₹149', '100% pure Maharashtra anar arils (zero water)'],
    ],
    highlights: [
      'Pure single-fruit juices & diabetic-safe detox blends starting at ₹89 (300 ml)',
      'Zero water dilution, zero added sugar, never pasteurized',
      'Order single bottles online or save up to 20% with monthly juice plans',
      'Chilled morning doorstep delivery across 6 Kolkata pincodes (free above ₹299)',
    ],
    editorialHeading: 'Fresh Juice Delivery Near You in Kolkata — No Ice, Water, or Sugar',
    editorialCopy:
      'When you order fresh juice online from Fruit Junction, every 300 ml bottle is cold-pressed the same morning from Nagpur oranges, Maharashtra anar, watermelon, lauki, amla, or beetroot—never diluted with ice or sweetened with sugar syrup. Ideal before work, post-workout, or as part of a daily ₹1,999/month Solo Morning subscription.',
    faqs: [
      {
        q: 'How can I order fresh juice online in Kolkata?',
        a: 'Add your favorite cold-pressed juices or detox drinks on fruitjunction.in/menu, pick a 6–8 AM or 8–9 AM slot, and pay securely online (free delivery above ₹299 and on all plans) or order via WhatsApp at +91 7890437011.',
      },
      {
        q: 'Are Fruit Junction juices diluted with water or sugar?',
        a: 'Never. Every bottle is 100% raw cold-pressed fruit or vegetable extract with zero added water, sugar, or preservatives.',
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
    title: 'Fruit Bowl & Salad Delivery Salt Lake (700091)',
    description:
      'Prepared in Salt Lake before dawn. Cut fruit bowls, 28g paneer salads & juices delivered 6–9 AM across Sectors I–V. Try 7 days for ₹799.',
    h1: 'Fresh Fruit Bowl & Salad Delivery in Salt Lake, Kolkata',
    lead: 'Our primary morning hub serving Salt Lake Sectors I–V, Karunamoyee, City Centre, and Sector V offices between 6:00 AM and 9:00 AM (Mon–Sat).',
    coverage: 'Salt Lake Sectors I, II, III, IV & V · Karunamoyee · BF/BG/CD/EC Blocks · City Centre 1 · IT Hub Offices',
    perk: 'Free insulated doorstep delivery bag included on Health Routine monthly plans.',
    editorialCopy:
      'Because our fruits are prepared in Salt Lake before sunrise, Salt Lake (700091) residents and Sector V professionals receive the shortest farm-to-doorstep window in Kolkata — crisp, chilled, and ready for breakfast or your gym bag with zero prep.',
    dispatchHub:
      'Dispatched first-wave from our Salt Lake dawn prep kitchen starting 6:00 AM IST. Orders travel less than 20 minutes from ozonated washing and cutting to Blocks BA–FE, Karunamoyee, and Sector V corporate campuses.',
    localHighlights: [
      'Direct block-by-block doorstep drop across Sectors I, II, III & IV before morning walks or school buses',
      '8:00–9:00 AM office arrival slot tailored for Sector V IT hubs, Godrej Waterside, and Technopolis commutes',
      'Complimentary insulated doorstep bag included on Health Routine & Family Basket plans in 700091',
    ],
    faqs: [
      {
        q: 'Do you deliver to Salt Lake Sector V offices and residential blocks?',
        a: 'Yes! We cover all blocks across Sectors I–V, Karunamoyee, and Sector V corporate offices in both 6:00–8:00 AM and 8:00–9:00 AM slots.',
      },
      {
        q: 'Is there an insulated bag option for early morning drops in Salt Lake?',
        a: 'Yes — Health Routine monthly subscribers in Salt Lake (700091) receive a complimentary insulated doorstep delivery bag so bowls stay chilled if you are still asleep.',
      },
      {
        q: 'Can Salt Lake fitness enthusiasts get high-protein paneer salads before work?',
        a: 'Yes. Pair our 28g protein Cream Chia Paneer Salad or Nutritious Sprout Salad with any morning fruit bowl or order single bowls with free delivery above ₹299.',
      },
    ],
  },
  {
    slug: 'new-town',
    path: '/delivery/new-town',
    name: 'New Town',
    pincode: '700156',
    title: 'Fruit Bowl & Salad Delivery New Town (700156)',
    description:
      'Cut fruit bowls, protein salads & detox juices delivered 6–9 AM across New Town Action Areas I–III & Rajarhat. Free delivery above ₹299.',
    h1: 'Fresh Fruit Bowl & Salad Delivery in New Town, Kolkata',
    lead: 'Daily morning doorstep drops across Action Areas I, II & III, Eco Park vicinity, and Rajarhat residential complexes between 6:00 AM and 9:00 AM (Mon–Sat).',
    coverage: 'Action Areas I, II & III · Eco Park vicinity · Unitech / DLF IT Parks · Rajarhat gated societies',
    perk: 'Free insulated doorstep delivery bag included on Health Routine monthly plans.',
    editorialCopy:
      'Busy IT commuters and families across New Town Action Areas I–III rely on Fruit Junction for consistent, sugar-free morning nutrition delivered straight to gated society gates or apartment doors before work begins.',
    dispatchHub:
      'Our dedicated New Town morning van runs straight along Major Arterial Road and Biswa Bangla Sarani, reaching high-rise gated societies and DLF / Unitech / Candor IT corridors in both 6:00–8:00 AM and 8:00–9:00 AM windows.',
    localHighlights: [
      'Society-friendly morning handover at apartment towers, MyGate/NoBrokerhood checkpoints, or insulated door bags',
      'Zero-prep breakfast & post-gym protein bowls popular across Action Areas I, II & III and Eco Park complexes',
      'Free insulated doorstep bag for Health Routine monthly subscribers in New Town (700156)',
    ],
    faqs: [
      {
        q: 'Which New Town Action Areas do you deliver to?',
        a: 'We deliver across Action Areas I, II, and III, Rajarhat residential complexes, and Eco Park vicinity (pincode 700156).',
      },
      {
        q: 'Can I pause deliveries when traveling out of New Town?',
        a: 'Yes. Pause or skip any morning drop before 8:00 PM IST the evening before, and your unused delivery day rolls over automatically.',
      },
      {
        q: 'Do you leave boxes with society security if my phone is silent at 6:30 AM?',
        a: 'Yes — add a delivery note at checkout to leave your sealed insulated box at tower security or outside your flat door.',
      },
    ],
  },
  {
    slug: 'park-street',
    path: '/delivery/park-street',
    name: 'Park Street',
    pincode: '700016',
    title: 'Fruit Bowl & Juice Delivery Park Street (700016)',
    description:
      'Freshly cut fruit bowls, paneer protein salads & cold-pressed juices delivered 6–9 AM in Park Street & Camac Street. Zero added sugar.',
    h1: 'Fresh Fruit Bowl & Salad Delivery in Park Street, Kolkata',
    lead: 'Hygienic morning fruit bowls, detox drinks, and high-protein salads delivered to homes and offices along Park Street, Camac Street, and Free School Street.',
    coverage: 'Park Street · Camac Street · Free School Street · Mirza Ghalib Street · Nearby Central Kolkata offices',
    perk: 'Reliable 6:00–8:00 AM & 8:00–9:00 AM delivery slots for homes and corporate offices.',
    editorialCopy:
      'Skip greasy street snacks and expensive cafe bowls. Our Park Street (700016) morning route brings chilled, triple-ozonated cut fruits, pure cold-pressed juices, and paneer salads directly to central Kolkata offices and residences.',
    dispatchHub:
      'Routed ahead of central Kolkata peak traffic between 6:00 AM and 9:00 AM IST, reaching heritage residences, commercial towers along Camac Street, and clinics near Park Circus on schedule.',
    localHighlights: [
      'Clean single-person morning subscriptions (~₹77–₹115/day) plus 10+ corporate office tray deliveries',
      '100% raw Nagpur orange, ruby anar, and lauki-mint detox bottles pressed at 5:00 AM — zero added water or sugar',
      'Tamper-evident sealed bowls ideal for busy central Kolkata executives and clinic teams',
    ],
    faqs: [
      {
        q: 'Do you deliver to Camac Street and Park Street offices?',
        a: 'Yes — we deliver both individual morning subscriptions and bulk corporate office fruit boxes across Park Street and Camac Street (700016).',
      },
      {
        q: 'What time do office fruit boxes reach Park Street?',
        a: 'Choose the 6:00–8:00 AM slot for early-morning home breakfast or the 8:00–9:00 AM slot timed cleanly for morning desk arrivals.',
      },
      {
        q: 'Is delivery free in Park Street (700016)?',
        a: 'Delivery is free on all subscription plans (7-Day Trial, Solo Morning, Health Routine, Family Basket) and on single menu orders above ₹299.',
      },
    ],
  },
  {
    slug: 'ballygunge',
    path: '/delivery/ballygunge',
    name: 'Ballygunge',
    pincode: '700019',
    title: 'Fruit Bowl & Salad Delivery Ballygunge (700019)',
    description:
      'Dawn-cut fruit bowls, exotic mixes, paneer salads & cold-pressed juices delivered 6–9 AM across Ballygunge, Gariahat & Dover Lane.',
    h1: 'Fresh Fruit Bowl & Salad Delivery in Ballygunge, Kolkata',
    lead: 'Serving South Kolkata households across Ballygunge, Gariahat, Dover Lane, and Hindustan Park with sugar-free morning bowls and juices (Mon–Sat).',
    coverage: 'Ballygunge Circular Road · Gariahat · Dover Lane · Hindustan Park · Nearby South Kolkata lanes',
    perk: 'Family Basket plans ideal for 3–4 member households with priority 6:00–8:00 AM drops.',
    editorialCopy:
      'From exotic dragon fruit & blueberry bowls to diabetic-safe lauki mint detox drinks, Ballygunge (700019) families trust Fruit Junction for effortless daily freshness without washing, peeling, or chopping.',
    dispatchHub:
      'Our South Kolkata dawn route enters Ballygunge Circular Road, Gariahat, and Hindustan Park early every Mon–Sat morning in chilled packs, keeping delicate blueberries, kiwis, and cold-pressed juices cool.',
    localHighlights: [
      'Family Basket morning drops portioned for multi-generation Ballygunge households (kids, parents, seniors)',
      'Zero-added-sugar diabetic-friendly detox juices including Loki Mint, Amla Anar, and Carrot Beet Ginger',
      'Triple-ozonated produce safety — cleaner and more consistent than wet-market cutting',
    ],
    faqs: [
      {
        q: 'Do you cover Gariahat and Dover Lane under Ballygunge delivery?',
        a: 'Yes! Both Gariahat and Dover Lane fall within our Ballygunge (700019) morning route, Mon–Sat between 6:00 AM and 9:00 AM.',
      },
      {
        q: 'Can families customize fruits for seniors or diabetics in Ballygunge?',
        a: 'Yes. Mention no-sugar or low-glycemic preferences at checkout, or choose our Loki Mint / Amla Anar detox drinks and Nutritious Sprout Salad.',
      },
      {
        q: 'How long do Ballygunge morning cut-fruit bowls stay fresh?',
        a: 'Prepared around 4:30 AM and packed chilled, bowls stay crisp all morning when refrigerated between 4°C and 8°C for same-day enjoyment.',
      },
    ],
  },
  {
    slug: 'behala',
    path: '/delivery/behala',
    name: 'Behala',
    pincode: '700034',
    title: 'Fruit Bowl & Juice Delivery Behala (700034)',
    description:
      'Morning cut fruit bowls, sprout salads & cold-pressed juices delivered 6–9 AM across Behala, Parnasree & James Long Sarani. Zero sugar.',
    h1: 'Fresh Fruit Bowl & Salad Delivery in Behala, Kolkata',
    lead: 'Fresh, chilled morning drops across Behala, Parnasree, and James Long Sarani between 6:00 AM and 9:00 AM (Mon–Sat).',
    coverage: 'Behala Chowrasta · Parnasree · James Long Sarani · Manton & nearby residential lanes',
    perk: 'Free morning delivery on orders above ₹299 and all prepaid subscription plans.',
    editorialCopy:
      'Behala (700034) residents can now enjoy the same dawn-cut, zero-preservative fruit bowls, sprout salads, and cold-pressed juices as Salt Lake and South Kolkata — delivered right on schedule before breakfast.',
    dispatchHub:
      'Dispatched in insulated morning totes covering James Long Sarani, Behala Chowrasta, and Parnasree lanes between 6:00 AM and 9:00 AM so residential apartments receive cold fruit bowls well before school or office departure.',
    localHighlights: [
      '7-Day Fresh Trial (₹799) available across Behala & Parnasree with zero automatic renewal charges',
      'Live green moong & desi kala chana sprout bowls plus fresh paneer protein salads delivered same morning',
      'Flexible 8:00 PM IST skip/pause rollover whenever your household travels',
    ],
    faqs: [
      {
        q: 'What are the delivery slots for Behala (700034)?',
        a: 'We deliver Monday to Saturday in two slots: 6:00–8:00 AM and 8:00–9:00 AM. You can pick your preferred slot at checkout.',
      },
      {
        q: 'Are single orders available in Behala or only subscriptions?',
        a: 'Both! Order individual fruit bowls, paneer salads, or juices anytime from /menu (free delivery above ₹299), or save with weekly/monthly passes.',
      },
      {
        q: 'What happens if a Behala box arrives warm or damaged?',
        a: 'Send a photo on WhatsApp (+91 7890437011) within 4 hours of delivery under our Quality Guarantee for a replacement drop, credit, or refund.',
      },
    ],
  },
  {
    slug: 'dum-dum',
    path: '/delivery/dum-dum',
    name: 'Dum Dum',
    pincode: '700028',
    title: 'Fruit Bowl & Salad Delivery Dum Dum (700028)',
    description:
      'Morning-fresh cut fruit bowls, high-protein salads & detox juices delivered 6–9 AM across Dum Dum & North Kolkata. Zero added sugar.',
    h1: 'Fresh Fruit Bowl & Salad Delivery in Dum Dum, Kolkata',
    lead: 'Morning deliveries across Dum Dum, Cantonment, and nearby North Kolkata neighborhoods between 6:00 AM and 9:00 AM (Mon–Sat).',
    coverage: 'Dum Dum · Dum Dum Cantonment · Motijheel · Nearby North Kolkata residential areas',
    perk: 'Try a 7-Day Fresh Trial for ₹799 with zero auto-debit before committing monthly.',
    editorialCopy:
      'Start your mornings healthier in Dum Dum (700028) with ready-to-eat tropical fruit bowls, fresh pomegranate juice, and protein-packed paneer salads delivered chilled to your door.',
    dispatchHub:
      'Early North Kolkata morning dispatch reaches Dum Dum, Cantonment, and Motijheel residential pockets smoothly via VIP Road & Jessore Road feeders before daytime traffic builds.',
    localHighlights: [
      'Pure seasonal cut fruit boxes from ₹209 and cold-pressed fruit/detox bottles starting at ₹89',
      'Triple-ozonated produce wash and sealed food-grade containers — zero roadside dust or watered-down syrups',
      'One-time prepaid 7-day or 26-drop Mon–Sat passes with free doorstep delivery in 700028',
    ],
    faqs: [
      {
        q: 'Can I check if my exact street near Dum Dum is serviceable?',
        a: 'Yes! Message your pincode and landmark on WhatsApp (+91 7890437011) and our route team will confirm within minutes.',
      },
      {
        q: 'Do Dum Dum subscribers get the 6–8 AM early morning delivery slot?',
        a: 'Yes — both 6:00–8:00 AM and 8:00–9:00 AM morning slots operate Monday through Saturday across Dum Dum (700028).',
      },
      {
        q: 'Which products are most popular in Dum Dum?',
        a: 'Tropical Fruit Bowl (350g), Exotic Fruit Mix Bowl with kiwi & blueberries, Cream Chia Paneer Salad, and 100% pure Pomegranate (Anar) Juice.',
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
  {
    q: 'Where can I order fresh cut fruits and mixed fruit boxes near me in Kolkata?',
    aText:
      'Order fresh cut fruits, mixed fruit boxes, and fruit salads online directly at fruitjunction.in/mixed-fruit-box-kolkata or start a 7-Day Fresh Trial (₹799) with 6–9 AM delivery across Salt Lake, New Town, Park Street, Ballygunge, Behala, and Dum Dum.',
  },
  {
    q: 'Can I order fresh cold-pressed juice online for morning delivery in Kolkata?',
    aText:
      'Yes — order 100% raw cold-pressed orange, pomegranate, watermelon, and detox juices starting at ₹89 per 300 ml bottle at fruitjunction.in/order-fresh-juice-online-kolkata with zero added water or sugar.',
  },
];

export const DELIVERY_AREAS_FAQS = [
  {
    q: 'What are the morning delivery slots across Kolkata?',
    a: 'We deliver Monday to Saturday in two morning slots: 6:00–8:00 AM (ideal for early risers and family breakfast) and 8:00–9:00 AM (ideal for office commutes). Sundays are automatically off.',
  },
  {
    q: 'Which pincodes currently qualify for free morning delivery?',
    a: 'All six serviceable zones — Salt Lake (700091), New Town (700156), Park Street (700016), Ballygunge (700019), Behala (700034), and Dum Dum (700028) — enjoy free delivery on orders above ₹299 and on every morning subscription pass.',
  },
  {
    q: 'Can I request delivery to a nearby Kolkata pincode not listed here?',
    a: 'Yes! Message your exact street and pincode on WhatsApp (+91 7890437011). We actively onboard adjacent Kolkata complexes and corporate offices with 10+ daily boxes.',
  },
];

export const POLICY_PAGES = [
  {
    path: '/privacy-policy',
    h1: 'Privacy Policy',
    title: 'Privacy Policy | Fruit Junction Kolkata',
    description:
      'Learn how Fruit Junction Kolkata collects, secures, and uses your account, delivery address, and payment order information safely.',
    lead: 'How Fruit Junction collects, uses, and protects your order, address, and payment details across fruitjunction.in.',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'When you place an order, subscribe to a morning plan, or create an account on fruitjunction.in, we collect only what is needed to fulfill your delivery: your name, phone number, email address, delivery address, Kolkata pincode, and order history.',
      },
      {
        heading: '2. Payments & Security',
        body: 'Online payments are processed securely through Razorpay. Fruit Junction does not store your card number, CVV, UPI PIN, or net-banking credentials on our servers.',
      },
      {
        heading: '3. How We Use & Protect Data',
        body: 'Your information is used strictly to prepare fresh bowls, coordinate 6–9 AM deliveries, share WhatsApp or email order updates, and prevent fraud. We never sell your personal information to third parties.',
      },
      {
        heading: '4. Contact & Deletion Requests',
        body: 'To update or delete your Fruit Junction account data, write to fruitjunction.in@gmail.com or reach us on +91 7890437011.',
      },
    ],
    changefreq: 'yearly',
    priority: '0.3',
  },
  {
    path: '/terms',
    h1: 'Terms & Conditions',
    title: 'Terms & Conditions | Fruit Junction Kolkata',
    description:
      'Read the terms governing daily fruit bowl orders, Mon–Sat morning subscriptions, 8 PM skips, and doorstep deliveries across Kolkata.',
    lead: 'Service terms for single fruit bowl orders, morning subscription passes, pricing in INR, and same-day freshness across Kolkata.',
    sections: [
      {
        heading: '1. Fresh Daily Preparation & Pricing',
        body: 'Fruit Junction prepares perishable fruit bowls, protein salads, and raw cold-pressed juices daily using seasonal produce. Prices are listed in Indian Rupees (INR), with free delivery above ₹299 and on all subscription plans.',
      },
      {
        heading: '2. Morning Delivery Slots & Serviceable Areas',
        body: 'Deliveries operate Monday to Saturday (6:00–8:00 AM and 8:00–9:00 AM) across Salt Lake (700091), New Town (700156), Park Street (700016), Ballygunge (700019), Behala (700034), and Dum Dum (700028).',
      },
      {
        heading: '3. Prepaid Morning Subscription Rules',
        body: 'All subscription passes (7-Day Trial, Solo Morning, Health Routine, and Family Basket) are one-time prepaid passes with no automatic recurring card debits. Sundays are excluded automatically, and skips or pauses must be requested before 8:00 PM IST the evening prior.',
      },
      {
        heading: '4. Consumption & Refrigerated Storage',
        body: 'Our cut fruits, salads, and raw juices contain zero preservatives. Refrigerate between 4°C and 8°C upon arrival and consume the same day.',
      },
    ],
    changefreq: 'yearly',
    priority: '0.3',
  },
  {
    path: '/refund-policy',
    h1: 'Refund & Cancellation Policy',
    title: 'Refund & Cancellation Policy | Fruit Junction',
    description:
      'Skip, pause, cancellation, and refund rules for Fruit Junction single orders and prepaid morning subscriptions in Kolkata.',
    lead: 'Transparent rules for cancelling single orders, skipping Mon–Sat subscription drops before 8:00 PM IST, 4-hour quality replacements, and Razorpay refund timelines.',
    sections: [
      {
        heading: '1. Single Order Cancellations',
        body: 'You may cancel a single order before dawn kitchen preparation begins by calling or WhatsApping +91 7890437011. Because freshly cut fruits and raw cold-pressed juices are perishable, prepared or dispatched orders cannot be cancelled.',
      },
      {
        heading: '2. Morning Subscription Skips, Pauses & Automatic Rollover',
        body: 'Skip any delivery day, pause your plan while traveling, or switch between the 6:00–8:00 AM and 8:00–9:00 AM slots before 8:00 PM IST the previous evening from your dashboard. Every skipped drop rolls over automatically to extend your plan end date, and Sundays are excluded automatically on all Mon–Sat plans.',
      },
      {
        heading: '3. 4-Hour Freshness & Quality Guarantee',
        body: 'If any fruit bowl, protein salad, or juice bottle arrives damaged, spilled, missing, or below our freshness standard, share a quick photo on WhatsApp (+91 7890437011) within 4 hours of delivery. We will arrange a complimentary replacement drop, account credit, or full item refund immediately.',
      },
      {
        heading: '4. Prepaid Razorpay Refund Timelines & Unreachable Deliveries',
        body: 'Approved refunds for prepaid Razorpay UPI or card orders are initiated within 1–2 business days and typically credit back within 5–7 business days. If our rider cannot reach you at your gate or flat during the selected slot after calling, sealed boxes may be left with apartment security where permitted.',
      },
    ],
    changefreq: 'yearly',
    priority: '0.4',
  },
];
