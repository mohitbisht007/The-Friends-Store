import { Gift, PenLine, PackageCheck, Heart } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';

const BENEFITS = [
  { icon: Gift, title: 'Thoughtfully Curated Gifts', text: 'Every item is hand-picked to feel premium, useful and personal – never filler.' },
  { icon: PenLine, title: 'Personalised Hampers', text: 'Names, notes, colours and contents – tell us the story and we will build around it.' },
  { icon: PackageCheck, title: 'Premium Packaging', text: 'Elegant boxes, satin ribbons and careful wrapping, ready to hand over.' },
  { icon: Heart, title: 'Made With Love', text: 'A small team that cares about every detail, because gifting is about feelings.' },
];

export default function WhyChooseUs() {
  return (
    <section className="section-y bg-ink-900">
      <div className="container-x">
        <SectionHeading light eyebrow="Why choose us" title="Gifting, done with care" />
        <div className="grid gap-px overflow-hidden rounded-3xl bg-cream-50/10 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-ink-900 p-8 transition-colors duration-300 hover:bg-ink-800 sm:p-10">
              <Icon className="h-9 w-9 text-blush-300" strokeWidth={1.2} />
              <h3 className="mt-6 text-2xl !text-cream-50">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-cream-50/60">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
