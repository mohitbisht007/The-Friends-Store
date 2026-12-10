import { SITE } from './config';

export const cn = (...classes) => classes.filter(Boolean).join(' ');

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const formatPrice = (value) => inr.format(Number(value) || 0);

export const discountPercent = (price, originalPrice) =>
  originalPrice && originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

export const formatDate = (value, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  value ? new Date(value).toLocaleDateString('en-IN', opts) : '';

export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'U';

export const slugify = (text = '') =>
  text
    .toString()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const truncate = (text = '', max = 155) => {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
};

// Product images are either "/uploads/…" (served through the Next.js proxy) or full Cloudinary URLs.
export const PLACEHOLDER_IMAGE = '/images/hero.jpg';
export const imageUrl = (src) => src || PLACEHOLDER_IMAGE;
export const absoluteUrl = (src) => (!src ? '' : /^https?:\/\//.test(src) ? src : `${SITE.url}${src.startsWith('/') ? '' : '/'}${src}`);

export const whatsappLink = (message = '') =>
  `https://wa.me/${SITE.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

export const productUrl = (product) => `/shop/${product.slug}`;
