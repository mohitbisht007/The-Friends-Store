// Public business details. Change them in frontend/.env (see .env.example) – no code changes needed.
export const SITE = {
  name: 'The Friends Store',
  tagline: 'Good things. Great feelings.',
  description:
    'Premium gifting, customised hampers and corporate gifting. Thoughtfully curated hampers for birthdays, anniversaries, festivals and every moment worth celebrating.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://thefriendsstore.in').replace(/\/$/, ''),
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919999999999').replace(/\D/g, ''),
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://www.instagram.com/thefriendsstore',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@thefriendsstore.in',
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || '+91 99999 99999',
  address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS || 'Your city, State, India',
};

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
];
