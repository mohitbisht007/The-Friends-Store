import Image from 'next/image';
import Instagram from '@/components/ui/InstagramIcon';
import SectionHeading from '@/components/ui/SectionHeading';
import { SITE } from '@/lib/config';

// Replace these files in /public/images/community with your own Instagram photos (keep the names, or edit this list).
const PHOTOS = [1, 2, 3, 4, 5, 6].map((n) => `/images/community/community-${n}.jpg`);

export default function InstagramGallery() {
  return (
    <section className="section-y bg-cream-50">
      <div className="container-x">
        <SectionHeading eyebrow="Instagram" title="A Little Love From Our Community" text="Tag us in your hamper moments and we may feature you." />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
          {PHOTOS.map((src, i) => (
            <a
              key={src}
              href={SITE.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open our Instagram"
              className="group relative aspect-square overflow-hidden rounded-2xl bg-cream-200"
            >
              <Image src={src} alt={`Community photo ${i + 1}`} fill sizes="(min-width:1024px) 16vw, (min-width:640px) 33vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute inset-0 flex items-center justify-center bg-ink/0 opacity-0 transition duration-300 group-hover:bg-ink/35 group-hover:opacity-100">
                <Instagram className="h-7 w-7 text-white" />
              </span>
            </a>
          ))}
        </div>
        <div className="mt-10 text-center">
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="btn-outline">
            <Instagram className="h-4 w-4" /> Follow us on Instagram
          </a>
        </div>
      </div>
    </section>
  );
}
