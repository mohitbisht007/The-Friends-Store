
const BASE_URL = 'https://thefriendsstore.in';

export default function sitemap() {
  const pages = [
    '',
    '/shop',
    '/about',
    '/contact',
  ];

  return pages.map((page) => ({
    url: `${BASE_URL}${page}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: page === '' ? 1 : 0.8,
  }));
}
