/**
 * Fills the database with sample categories, products and reviews so the site looks complete straight away.
 *
 *   npm run seed          → only runs on an EMPTY catalogue (safe)
 *   npm run seed:force    → deletes ALL categories, products and reviews first, then re-seeds
 *
 * Users are never touched.
 */
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Review = require('../models/Review');

const img = (name) => `/uploads/seed/${name}.jpg`;

const categories = [
  { name: 'Birthday Hampers', slug: 'birthday-hampers', description: 'Celebrate their day with something thoughtful, pretty and personal.', image: img('birthday-special-hamper-1') },
  { name: 'Gifts for Her', slug: 'gifts-for-her', description: 'Soft, elegant and made to make her smile.', image: img('pamper-her-hamper-1') },
  { name: 'Gifts for Him', slug: 'gifts-for-him', description: 'Well-chosen hampers that feel premium, not predictable.', image: img('gentlemans-hamper-1') },
  { name: 'Anniversary Hampers', slug: 'anniversary-hampers', description: 'Romantic, memorable and beautifully wrapped.', image: img('forever-together-anniversary-hamper-1') },
  { name: 'Corporate Hampers', slug: 'corporate-hampers', description: 'Polished gifting for clients, teams and milestones.', image: img('executive-corporate-hamper-1') },
  { name: 'Festival Hampers', slug: 'festival-hampers', description: 'Diwali, Christmas, Raksha Bandhan and every festive moment in between.', image: img('christmas-gift-hamper-1') },
  { name: 'Customized Hampers', slug: 'customized-hampers', description: 'Tell us the story – we will build a hamper around it.', image: img('build-your-own-hamper-1') },
];

// category slug → products (images are the demo files in backend/seed-assets)
const products = [
  {
    category: 'festival-hampers',
    name: 'Christmas Gift Hamper',
    slug: 'christmas-gift-hamper',
    shortDescription: 'A cheerful collection of festive favourites in a clear gift bag with a satin bow.',
    description:
      'Our signature Christmas hamper brings together a handful of festive favourites, arranged in a clear gift bag and finished with a sheer ribbon and a handwritten-style thank-you tag. It arrives gift-ready, so all you have to do is hand it over.\n\nPerfect for friends, family, neighbours and colleagues – and it is fully customisable, so we can swap items to suit your budget and the person you are gifting.',
    price: 1499,
    originalPrice: 1799,
    images: [img('christmas-gift-hamper-1'), img('christmas-gift-hamper-2')],
    hamperContents: ['Clear premium gift bag with sheer ribbon', 'Festive bell ornament', 'Mini Santa & snowman figurines', 'Mini Christmas tree decor', 'Red satin pouch', 'Thank-you gift tag'],
    customizationInfo: 'Swap items, change the colour theme, add a personal message card or a name tag at no extra cost. Please order 3 days ahead for customised hampers.',
    isFeatured: true,
    isAvailable: true,
  },
  {
    category: 'festival-hampers',
    name: 'Santa Plush Companion',
    slug: 'santa-plush-companion',
    shortDescription: 'A soft, huggable Santa to sit beside the tree – or inside a hamper.',
    description: 'A plush Santa with a velvety red suit, fluffy white trim and a cheerful face. Gift it on its own or add it to any hamper to make it extra special.',
    price: 799,
    originalPrice: null,
    images: [img('santa-plush-companion-1'), img('santa-plush-companion-2')],
    hamperContents: ['Plush Santa (approx. 30 cm)', 'Gift wrapping on request'],
    customizationInfo: 'Add this plush to any hamper, or ask us to gift-wrap it with a card.',
    isFeatured: true,
    isAvailable: true,
  },
  {
    category: 'festival-hampers',
    name: 'Festive Train & Ornament Set',
    slug: 'festive-train-ornament-set',
    shortDescription: 'A wooden train, Santa keychains and a snowflake ornament for the festive table.',
    description: 'A charming set of festive decor: a painted wooden train, Santa keychains, a snowflake ornament and more. Lovely for kids, collectors and anyone who decorates early.',
    price: 999,
    originalPrice: 1199,
    images: [img('festive-train-ornament-set-1'), img('festive-train-ornament-set-2')],
    hamperContents: ['Painted wooden festive train', 'Santa keychain', 'Gift-box Santa keychain', 'Snowflake wooden ornament'],
    customizationInfo: 'We can mix and match the pieces, or pack them inside a larger hamper.',
    isFeatured: false,
    isAvailable: true,
  },
  {
    category: 'festival-hampers',
    name: 'Diwali Lights Hamper',
    slug: 'diwali-lights-hamper',
    shortDescription: 'Diyas, dry fruits, sweets and a hand-finished card in a festive box.',
    description: 'A warm, glowing Diwali hamper with decorative diyas, a selection of dry fruits and sweets, and a handwritten card, packed in a keepsake gift box.',
    price: 1899,
    originalPrice: 2199,
    images: [img('diwali-lights-hamper-1'), img('diwali-lights-hamper-2')],
    hamperContents: ['Set of decorative diyas', 'Assorted dry fruits', 'Assorted sweets', 'Scented candle', 'Handwritten greeting card'],
    customizationInfo: 'Bulk and corporate Diwali orders welcome – ask us about logo cards and custom packaging.',
    isFeatured: true,
    isAvailable: true,
  },
  {
    category: 'birthday-hampers',
    name: 'Birthday Special Hamper',
    slug: 'birthday-special-hamper',
    shortDescription: 'A pastel box of treats, a candle and a personalised card for their big day.',
    description: 'Make their birthday feel properly special. This hamper arrives in a blush gift box tied with a satin ribbon, filled with treats, a scented candle and a personalised birthday card.',
    price: 1299,
    originalPrice: 1499,
    images: [img('birthday-special-hamper-1'), img('birthday-special-hamper-2')],
    hamperContents: ['Blush gift box with satin ribbon', 'Scented candle', 'Assorted chocolates', 'Mini plant or flower sprig', 'Personalised birthday card'],
    customizationInfo: 'Tell us their name, age and favourite colour – we will personalise the card and styling.',
    isFeatured: true,
    isAvailable: true,
  },
  {
    category: 'gifts-for-her',
    name: 'Pamper Her Hamper',
    slug: 'pamper-her-hamper',
    shortDescription: 'A soft self-care edit: candle, bath treats and sweet extras in a keepsake bag.',
    description: 'A little luxury for the woman who gives everything to everyone else. A cream gift bag filled with calming self-care treats and sweet extras.',
    price: 1799,
    originalPrice: null,
    images: [img('pamper-her-hamper-1'), img('pamper-her-hamper-2')],
    hamperContents: ['Cream keepsake gift bag', 'Scented soy candle', 'Bath salts', 'Hand cream', 'Chocolates', 'Handwritten note'],
    customizationInfo: 'Choose fragrance preferences and add a personal message.',
    isFeatured: true,
    isAvailable: true,
  },
  {
    category: 'gifts-for-her',
    name: 'Rose & Blush Hamper',
    slug: 'rose-blush-hamper',
    shortDescription: 'Blush-pink everything: a pretty box, treats and a keepsake jar.',
    description: 'A romantic, rose-toned hamper with pretty treats and a keepsake jar she can reuse long after the chocolates are gone.',
    price: 1399,
    originalPrice: 1599,
    images: [img('rose-blush-hamper-1'), img('rose-blush-hamper-2')],
    hamperContents: ['Blush gift box', 'Keepsake glass jar', 'Rose-flavoured treats', 'Dried flower sprig', 'Gift tag'],
    customizationInfo: 'Add her name on the tag or swap items for her favourites.',
    isFeatured: false,
    isAvailable: true,
  },
  {
    category: 'gifts-for-him',
    name: "The Gentleman's Hamper",
    slug: 'gentlemans-hamper',
    shortDescription: 'A matte black box with grooming and snacking essentials.',
    description: 'A classic, understated hamper for the man who has everything: a matte black box with gold ribbon, carefully chosen essentials and a handwritten card.',
    price: 1999,
    originalPrice: null,
    images: [img('gentlemans-hamper-1'), img('gentlemans-hamper-2')],
    hamperContents: ['Matte black gift box', 'Leather card holder', 'Grooming essentials', 'Gourmet snacks', 'Handwritten card'],
    customizationInfo: 'Add initials, change the contents or request a different colour box.',
    isFeatured: true,
    isAvailable: true,
  },
  {
    category: 'gifts-for-him',
    name: "Coffee Lover's Hamper",
    slug: 'coffee-lovers-hamper',
    shortDescription: 'Ground coffee, a ceramic mug and biscotti in a cocoa-brown bag.',
    description: 'For the one who cannot start the day without a cup. A cocoa-brown gift bag with coffee, a ceramic mug and something sweet on the side.',
    price: 1599,
    originalPrice: 1799,
    images: [img('coffee-lovers-hamper-1'), img('coffee-lovers-hamper-2')],
    hamperContents: ['Cocoa gift bag', 'Ground coffee pouch', 'Ceramic mug', 'Biscotti', 'Stirrer & note card'],
    customizationInfo: 'Choose the roast, add a name on the mug or include a thank-you card.',
    isFeatured: false,
    isAvailable: true,
  },
  {
    category: 'anniversary-hampers',
    name: 'Forever Together Anniversary Hamper',
    slug: 'forever-together-anniversary-hamper',
    shortDescription: 'Two boxes, one story: treats, a candle pair and a love-note card.',
    description: 'A romantic wine-red double box with a pair of candles, sweet treats and a love-note card to mark another year together.',
    price: 2499,
    originalPrice: 2899,
    images: [img('forever-together-anniversary-hamper-1'), img('forever-together-anniversary-hamper-2')],
    hamperContents: ['Large & mini gift boxes', 'Pair of candles', 'Chocolates', 'Dried roses', 'Love-note card'],
    customizationInfo: 'Add your year, names or a short message – we will print it on the card.',
    isFeatured: true,
    isAvailable: true,
  },
  {
    category: 'anniversary-hampers',
    name: 'Golden Anniversary Hamper',
    slug: 'golden-anniversary-hamper',
    shortDescription: 'Black and gold, wrapped for a milestone year.',
    description: 'A statement hamper in black and gold with premium gourmet treats and a keepsake photo frame.',
    price: 3299,
    originalPrice: null,
    images: [img('golden-anniversary-hamper-1'), img('golden-anniversary-hamper-2')],
    hamperContents: ['Black & gold gift box', 'Keepsake photo frame', 'Premium chocolates', 'Scented candle', 'Greeting card'],
    customizationInfo: 'Send us a photo and we will print and frame it for you.',
    isFeatured: false,
    isAvailable: false,
  },
  {
    category: 'corporate-hampers',
    name: 'Executive Corporate Hamper',
    slug: 'executive-corporate-hamper',
    shortDescription: 'A premium hamper for clients and leaders, with optional logo branding.',
    description: 'Make a lasting impression. A refined black-and-gold hamper with premium stationery and gourmet treats, available with your logo on the card and box.',
    price: 2999,
    originalPrice: null,
    images: [img('executive-corporate-hamper-1'), img('executive-corporate-hamper-2')],
    hamperContents: ['Black & gold gift boxes', 'Premium notebook & pen', 'Gourmet snacks', 'Desk plant or candle', 'Logo greeting card'],
    customizationInfo: 'Logo printing, bulk pricing and delivery to multiple addresses are available. Message us for a quote.',
    isFeatured: true,
    isAvailable: true,
  },
  {
    category: 'corporate-hampers',
    name: 'Team Appreciation Box',
    slug: 'team-appreciation-box',
    shortDescription: 'A warm thank-you box for employees – simple, thoughtful and easy to order in bulk.',
    description: 'A cocoa-brown box with snacks and a handwritten-style thank-you card. Ideal for onboarding, work anniversaries and festive gifting.',
    price: 899,
    originalPrice: 999,
    images: [img('team-appreciation-box-1'), img('team-appreciation-box-2')],
    hamperContents: ['Cocoa gift box', 'Assorted snacks', 'Notepad', 'Thank-you card'],
    customizationInfo: 'Minimum 10 boxes for bulk orders. Add a company logo and personalised notes.',
    isFeatured: false,
    isAvailable: true,
  },
  {
    category: 'customized-hampers',
    name: 'Build Your Own Hamper',
    slug: 'build-your-own-hamper',
    shortDescription: 'Pick the box, the items and the message – we will do the rest.',
    description: 'Start with a box, tell us who it is for and choose the items. We will style, wrap and deliver a hamper that is entirely yours.',
    price: 1499,
    originalPrice: null,
    images: [img('build-your-own-hamper-1'), img('build-your-own-hamper-2')],
    hamperContents: ['Your choice of box or bag', 'Up to 5 items of your choice', 'Personalised card', 'Premium wrapping'],
    customizationInfo: 'Message us on WhatsApp with the occasion, budget and ideas and we will send you a mock-up before we pack.',
    isFeatured: true,
    isAvailable: true,
  },
  {
    category: 'customized-hampers',
    name: 'Personalised Name Hamper',
    slug: 'personalised-name-hamper',
    shortDescription: 'Their name on the box, the card and a keepsake.',
    description: 'A hamper made to feel like it was made only for them – their name on the box, the card and a keepsake mug.',
    price: 1699,
    originalPrice: 1899,
    images: [img('personalised-name-hamper-1'), img('personalised-name-hamper-2')],
    hamperContents: ['Name-printed gift box', 'Personalised mug', 'Chocolates', 'Name card'],
    customizationInfo: 'Send us the name (and any short message) when you order.',
    isFeatured: false,
    isAvailable: true,
  },
];

// Sample testimonials – replace or delete these from Admin → Reviews once you have real ones.
const reviews = [
  { reviewerName: 'Ananya S.', rating: 5, comment: 'The hamper looked even better in person. Packaging was beautiful and my sister cried happy tears. Will order again!' },
  { reviewerName: 'Rohan M.', rating: 5, comment: 'Ordered a customised hamper for my wife’s birthday. They matched everything I asked for and delivered right on time.' },
  { reviewerName: 'Priya K.', rating: 5, comment: 'We gifted Diwali hampers to our whole team. Everyone loved them – so thoughtful and so well presented.' },
  { reviewerName: 'Meera & Aakash', rating: 4, comment: 'Our anniversary box was lovely. The personal card was a really sweet touch. Highly recommend.' },
  { reviewerName: 'Sanjay T.', rating: 5, comment: 'Very professional for corporate gifting. Logo cards, neat boxes and no last-minute stress.' },
  { reviewerName: 'Neha P.', rating: 5, comment: 'You can tell these hampers are made with love. The Christmas hamper was the star of our party.' },
];

async function run() {
  const force = process.argv.includes('--force');
  await connectDB();

  const [catCount, prodCount, revCount] = await Promise.all([Category.countDocuments(), Product.countDocuments(), Review.countDocuments()]);
  if ((catCount || prodCount || revCount) && !force) {
    console.log(`\nThe database already has data (${catCount} categories, ${prodCount} products, ${revCount} reviews).`);
    console.log('Nothing was changed. Run "npm run seed:force" if you really want to wipe and re-seed them.\n');
    await mongoose.disconnect();
    return;
  }

  if (force) {
    await Promise.all([Review.deleteMany({}), Product.deleteMany({}), Category.deleteMany({})]);
    console.log('Existing categories, products and reviews removed.');
  }

  const createdCategories = await Category.insertMany(categories);
  const bySlug = Object.fromEntries(createdCategories.map((c) => [c.slug, c._id]));

  const createdProducts = await Product.insertMany(products.map(({ category, ...rest }) => ({ ...rest, category: bySlug[category] })));
  const productBySlug = Object.fromEntries(createdProducts.map((p) => [p.slug, p._id]));

  // Attach a few testimonials to products, the rest stay general store reviews.
  const attach = [productBySlug['christmas-gift-hamper'], null, productBySlug['diwali-lights-hamper'], productBySlug['forever-together-anniversary-hamper'], productBySlug['executive-corporate-hamper'], productBySlug['christmas-gift-hamper']];
  await Review.insertMany(
    reviews.map((r, i) => ({ ...r, ...(attach[i] ? { product: attach[i] } : {}), status: 'approved' }))
  );

  console.log(`Seeded ${createdCategories.length} categories, ${createdProducts.length} products and ${reviews.length} sample reviews.`);
  await mongoose.disconnect();
}

if (require.main === module) {
  run().catch(async (err) => {
    console.error('Seeding failed:', err.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
}

module.exports = { categories, products, reviews };
