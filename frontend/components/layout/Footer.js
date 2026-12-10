import Link from 'next/link';
import { MessageCircle, Mail, Phone, MapPin } from 'lucide-react';
import Instagram from '@/components/ui/InstagramIcon';
import Logo from '@/components/ui/Logo';
import { SITE, NAV_LINKS } from '@/lib/config';
import { whatsappLink } from '@/lib/utils';
import { serverGet } from '@/lib/serverApi';

export default async function Footer() {
  const { data } = await serverGet('/categories');
  const categories = data?.categories?.slice(0, 7) || [];

  return (
    <footer className="bg-ink-900 text-cream-50/80">
      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo light className="h-16 w-auto" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream-50/60">
            Premium gifting, customised hampers and corporate gifting – thoughtfully curated and wrapped with love.
          </p>
          <div className="mt-6 flex gap-3">
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-50/20 transition hover:border-cream-50 hover:bg-cream-50 hover:text-ink">
              <Instagram className="h-[18px] w-[18px]" />
            </a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-50/20 transition hover:border-cream-50 hover:bg-cream-50 hover:text-ink">
              <MessageCircle className="h-[18px] w-[18px]" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-sans text-xs font-medium uppercase tracking-[0.25em] !text-cream-50">Quick links</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/login" className="transition hover:text-white">
                My account
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-medium uppercase tracking-[0.25em] !text-cream-50">Shop</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {categories.length === 0 && (
              <li>
                <Link href="/shop" className="transition hover:text-white">
                  All hampers
                </Link>
              </li>
            )}
            {categories.map((c) => (
              <li key={c._id}>
                <Link href={`/shop?category=${c.slug}`} className="transition hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-medium uppercase tracking-[0.25em] !text-cream-50">Get in touch</h3>
          <ul className="mt-5 space-y-3.5 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blush-300" />
              <span>{SITE.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-blush-300" />
              <a href={`tel:${SITE.phone.replace(/\s/g, '')}`} className="hover:text-white">
                {SITE.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blush-300" />
              <a href={`mailto:${SITE.email}`} className="hover:text-white">
                {SITE.email}
              </a>
            </li>
            <li className="flex gap-3">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-blush-300" />
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Chat on WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream-50/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-cream-50/50 sm:flex-row">
          <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          <p className="font-display text-base italic text-cream-50/60">{SITE.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
