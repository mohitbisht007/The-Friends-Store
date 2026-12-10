
import Link from 'next/link';
import {
  Gift,
  HeartHandshake,
  Sparkles,
  Package,
  PartyPopper,
  Building2,
  ArrowRight,
  Star,
  HandHeart,
} from 'lucide-react';

import { SITE } from '@/lib/config';

export const metadata = {
  title: 'About Us | The Friends Store – Thoughtful Gifts & Hampers',
  description:
    'Meet The Friends Store, your destination for thoughtfully curated personalised gift hampers, customised gifts, birthday surprises, anniversary gifts and corporate gifting.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'Our Story | The Friends Store',
    description:
      'Good things. Great feelings. Discover the story behind The Friends Store and our love for thoughtful, personalised gifting.',
    url: '/about',
    type: 'website',
  },
};

const VALUES = [
  {
    icon: Gift,
    number: '01',
    title: 'Thoughtfully Curated',
    text: 'We believe a great gift is more than a collection of products. Every hamper is thoughtfully put together to create a meaningful gifting experience.',
  },
  {
    icon: Sparkles,
    number: '02',
    title: 'Personal By Design',
    text: 'Your gift should feel like yours. From product selection to personal notes and customised details, we help bring your gifting ideas to life.',
  },
  {
    icon: HeartHandshake,
    number: '03',
    title: 'Made With Care',
    text: 'We put care into the little things, from selecting the right items to the final packaging, because the details make all the difference.',
  },
];

const OCCASIONS = [
  {
    icon: PartyPopper,
    title: 'Birthdays & Celebrations',
    text: 'Make birthdays, milestones and special celebrations memorable with gifts that feel personal.',
  },
  {
    icon: HeartHandshake,
    title: 'Gifts For Someone Special',
    text: 'Thoughtful surprises for anniversaries, relationships, friendships and all the little moments worth celebrating.',
  },
  {
    icon: Package,
    title: 'Festive & Seasonal Hampers',
    text: 'Celebrate festivals and special seasons with beautifully presented hampers made to spread happiness.',
  },
  {
    icon: Building2,
    title: 'Corporate & Business Gifting',
    text: 'Customised gifting solutions for teams, clients, employees, celebrations and business occasions.',
  },
];

export default function AboutPage() {
  return (
    <main className="overflow-hidden">

      {/* Hero / Brand introduction */}
      <section className="relative bg-blush-50">
        <div className="container-x relative py-20 text-center sm:py-28 lg:py-32">

          <div className="mx-auto max-w-4xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-rose/20 bg-white/70 px-5 py-2 text-sm text-ink-700">
              <Sparkles className="h-4 w-4 text-rose" />
              A little story about us
            </div>

            <p className="eyebrow">WELCOME TO {SITE.name.toUpperCase()}</p>

            <h1 className="mt-5 text-5xl leading-[1.08] sm:text-6xl lg:text-7xl">
              Good things.
              <br />
              Great feelings.
              <span className="block mt-2 text-rose">
                Beautifully gifted.
              </span>
            </h1>

            <p className="mx-auto mt-8 max-w-2xl text-base leading-relaxed text-ink-600 sm:text-lg">
              We believe the best gifts do more than surprise people.
              They make them smile, feel appreciated and remind them
              how much they mean to us. That is the feeling we want
              every gift from {SITE.name} to create.
            </p>

            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link href="/shop" className="btn-primary">
                Explore Our Hampers
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>

              <Link href="/contact" className="btn-outline">
                Let's Create Something Special
              </Link>
            </div>
          </div>

          <div className="pointer-events-none absolute -left-20 top-20 h-56 w-56 rounded-full bg-rose/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-amber-200/20 blur-3xl" />
        </div>
      </section>

      {/* Brand story */}
      <section className="section-y bg-cream-50">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">

            <div>
              <p className="eyebrow">THE STORY BEHIND THE GIFT</p>
              <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">
                It started with friends.
                <span className="block text-rose">And a love for gifting.</span>
              </h2>
            </div>

            <div className="space-y-5 text-[16px] leading-relaxed text-ink-600">
              <p>
                {SITE.name} began with a simple thought: why should
                finding the perfect gift feel difficult when gifting
                itself should be joyful?
              </p>

              <p>
                We are a group of friends who share a love for thoughtful
                surprises, beautiful packaging and the happiness that
                comes from making someone feel special. What started as
                an idea between friends grew into a gifting brand built
                around creativity, personalisation and meaningful moments.
              </p>

              <p>
                Today, we bring together carefully selected products,
                creative hamper combinations and personalised touches
                to make gifting easier and more memorable. Whether it is
                a birthday hamper, an anniversary surprise, a festive
                gift box or a customised gift for someone special, we
                want every creation to tell a little story.
              </p>

              <p className="font-medium text-ink-900">
                Because to us, it has never been just about what is
                inside the box. It is about the feeling when someone
                opens it.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Brand values */}
      <section className="section-y bg-blush-50">
        <div className="container-x">

          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="eyebrow">WHAT MAKES US DIFFERENT</p>
            <h2 className="mt-4 text-4xl sm:text-5xl">
              The little things matter.
            </h2>
            <p className="mt-5 leading-relaxed text-ink-500">
              Every gift we create is guided by the same thought:
              make it personal, make it thoughtful and make it special.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, number, title, text }) => (
              <div
                key={number}
                className="group rounded-3xl border border-ink/5 bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-9"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blush-50 text-rose">
                    <Icon className="h-7 w-7" strokeWidth={1.5} />
                  </div>
                  <span className="text-sm tracking-widest text-ink/30">
                    {number}
                  </span>
                </div>

                <h3 className="mt-8 text-2xl">{title}</h3>
                <p className="mt-4 text-[15px] leading-relaxed text-ink-500">
                  {text}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Gifting occasions */}
      <section className="section-y bg-cream-50">
        <div className="container-x">

          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="eyebrow">MADE FOR EVERY OCCASION</p>
            <h2 className="mt-4 text-4xl sm:text-5xl">
              There is always a reason to gift.
            </h2>
            <p className="mt-5 leading-relaxed text-ink-500">
              From everyday surprises to once-in-a-lifetime celebrations,
              discover gifting ideas for the people who matter.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {OCCASIONS.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="flex gap-5 rounded-3xl border border-ink/5 bg-white p-6 sm:p-8"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blush-50 text-rose">
                  <Icon className="h-6 w-6" strokeWidth={1.5} />
                </div>

                <div>
                  <h3 className="text-xl">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">
                    {text}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Corporate gifting */}
      <section className="bg-ink-900 py-20 text-cream-50 sm:py-24">
        <div className="container-x">
          <div className="mx-auto max-w-3xl text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
              <Building2 className="h-8 w-8 text-amber-200" />
            </div>

            <p className="mt-7 text-sm tracking-[0.2em] text-amber-200">
              FOR BUSINESSES & TEAMS
            </p>

            <h2 className="mt-5 text-4xl leading-tight text-cream-50 sm:text-5xl">
              Make your business gifting feel personal.
            </h2>

            <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-cream-50/70">
              From employee welcome kits and festive gift hampers
              to client appreciation gifts and customised corporate
              gift boxes, we help businesses turn thoughtful gestures
              into lasting impressions.
            </p>

            <Link href="/contact" className="btn-light mt-9 inline-flex">
              Discuss Corporate Gifting
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>

          </div>
        </div>
      </section>

      {/* Closing message */}
      <section className="bg-blush-50 py-20 sm:py-24">
        <div className="container-x text-center">

          <HandHeart className="mx-auto h-10 w-10 text-rose" strokeWidth={1.4} />

          <h2 className="mt-6 text-4xl sm:text-5xl">
            Let's make someone smile.
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-ink-500">
            Have an occasion in mind or an idea for a completely
            personalised hamper? Tell us what you are imagining.
            We would love to create something special with you.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-primary">
              Find Your Perfect Gift
            </Link>

            <Link href="/contact" className="btn-outline">
              Get In Touch
            </Link>
          </div>

          <div className="mt-12 flex items-center justify-center gap-2 text-sm tracking-wide text-ink-500">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            GOOD THINGS. GREAT FEELINGS.
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          </div>

        </div>
      </section>

    </main>
  );
}
