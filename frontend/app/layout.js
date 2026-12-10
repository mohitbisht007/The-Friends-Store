import { Cormorant_Garamond, Jost } from 'next/font/google';
import '@/styles/globals.css';
import Providers from '@/components/layout/Providers';
import { SITE } from '@/lib/config';

const display = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600', '700'], style: ['normal', 'italic'], variable: '--font-display', display: 'swap' });
const sans = Jost({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--font-sans', display: 'swap' });

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} – Premium Gifting & Customised Hampers`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: `${SITE.name} – Premium Gifting & Customised Hampers`,
    description: SITE.description,
    images: [{ url: '/images/hero.jpg', width: 941, height: 745, alt: SITE.name }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport = { themeColor: '#FBF7F0' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-cream-50">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
