import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import Instagram from '@/components/ui/InstagramIcon';
import ContactForm from '@/components/store/ContactForm';
import { SITE } from '@/lib/config';
import { whatsappLink } from '@/lib/utils';

export const metadata = {
  title: 'Contact Us',
  description: `Get in touch with ${SITE.name} for custom hampers, corporate gifting and order help.`,
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  const details = [
    { icon: MessageCircle, label: 'WhatsApp', value: 'Chat with us', href: whatsappLink('Hello! I have a question about your hampers.'), external: true },
    { icon: Phone, label: 'Phone', value: SITE.phone, href: `tel:${SITE.phone.replace(/\s/g, '')}` },
    { icon: Mail, label: 'Email', value: SITE.email, href: `mailto:${SITE.email}` },
    { icon: Instagram, label: 'Instagram', value: '@thefriendsstore', href: SITE.instagram, external: true },
    { icon: MapPin, label: 'Studio', value: SITE.address },
  ];

  return (
    <>
      <section className="bg-blush-50">
        <div className="container-x py-14 text-center sm:py-20">
          <p className="eyebrow">Contact</p>
          <h1 className="mt-3 text-5xl sm:text-6xl">Let&apos;s plan your gift</h1>
          <p className="mx-auto mt-4 max-w-xl text-ink-500">Custom hampers, bulk orders or just a question – we usually reply within a few hours.</p>
        </div>
      </section>

      <section className="section-y">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <ul className="space-y-4">
            {details.map(({ icon: Icon, label, value, href, external }) => {
              const body = (
                <>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blush-100 text-rose">
                    <Icon className="h-5 w-5" strokeWidth={1.5} />
                  </span>
                  <span>
                    <span className="block text-xs uppercase tracking-[0.2em] text-ink-400">{label}</span>
                    <span className="block text-[17px]">{value}</span>
                  </span>
                </>
              );
              return (
                <li key={label}>
                  {href ? (
                    <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
                      {body}
                    </a>
                  ) : (
                    <div className="card flex items-center gap-4 p-5">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
