
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import ProductImage from '@/components/ui/ProductImage';

const DEFAULT_SLIDE = {
  eyebrow: 'THOUGHTFUL GIFTING, MADE PERSONAL',
  title: 'Gift Hampers & Personalised Gifts',
  highlight: 'Made Special.',
  description:
    'Discover thoughtfully curated gift hampers, personalised gifts and corporate gifting options in Delhi NCR. Make every occasion memorable with The Friends Store.',
  desktopImage: '/images/hero.jpg',
  mobileImage: '',
  primaryButtonText: 'Shop Now',
  primaryButtonLink: '/shop',
  secondaryButtonText: 'Explore Hampers',
  secondaryButtonLink: '/shop?category=customized-hampers',
};

export default function Hero({ settings }) {
  const slides = (settings?.slides || [])
    .filter((slide) => slide.active && slide.desktopImage)
    .sort((a, b) => a.order - b.order);

  const carouselSlides = slides.length ? slides : [DEFAULT_SLIDE];

  const [current, setCurrent] = useState(0);

  const autoplay = settings?.autoplay ?? true;
  const interval = Math.max(3000, settings?.interval || 5000);

  useEffect(() => {
    setCurrent(0);
  }, [slides.length]);

  useEffect(() => {
    if (!autoplay || carouselSlides.length <= 1) return;

    const timer = setInterval(() => {
      setCurrent((previous) => (previous + 1) % carouselSlides.length);
    }, interval);

    return () => clearInterval(timer);
  }, [autoplay, interval, carouselSlides.length]);

  if (!carouselSlides.length) return null;

  const nextSlide = () => {
    setCurrent((previous) => (previous + 1) % carouselSlides.length);
  };

  const previousSlide = () => {
    setCurrent(
      (previous) =>
        (previous - 1 + carouselSlides.length) % carouselSlides.length
    );
  };

  const slide = carouselSlides[current];

  return (
    <section className="relative isolate overflow-hidden bg-ink-900">
      {/* Background images */}
      <div className="absolute inset-0 -z-20">
        <div className="hidden h-full w-full md:block">
          <ProductImage
            src={slide.desktopImage}
            alt=""
            priority
            sizes="100vw"
            className="object-cover object-[60%_center]"
          />
        </div>

        <div className="h-full w-full md:hidden">
          <ProductImage
            src={slide.mobileImage || slide.desktopImage}
            alt=""
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
      </div>

      {/* Image overlay */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink-900/90 via-ink-900/60 to-ink-900/10 max-md:bg-ink-900/65" />

      {/* Slide content */}
      <div
        key={current}
        className="container-x flex min-h-[78vh] items-center py-24 sm:min-h-[84vh]"
      >
        <div className="max-w-2xl">
          {slide.eyebrow && (
            <p className="eyebrow !text-blush-300 reveal">
              {slide.eyebrow}
            </p>
          )}

          <h1 className="reveal mt-5 text-[2.9rem] font-medium leading-[1.02] !text-cream-50 sm:text-7xl lg:text-[5.5rem]">
            {slide.title}{' '}
            {slide.highlight && (
              <em className="font-normal text-blush-200">
                {slide.highlight}
              </em>
            )}
          </h1>

          {slide.description && (
            <p className="reveal mt-6 max-w-lg text-base leading-relaxed text-cream-50/80 sm:text-lg">
              {slide.description}
            </p>
          )}

          <div className="reveal mt-9 flex flex-wrap gap-3">
            {slide.primaryButtonText && slide.primaryButtonLink && (
              <Link href={slide.primaryButtonLink} className="btn-light">
                {slide.primaryButtonText}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}

            {slide.secondaryButtonText && slide.secondaryButtonLink && (
              <Link
                href={slide.secondaryButtonLink}
                className="btn border border-cream-50/40 text-cream-50 hover:border-cream-50 hover:bg-cream-50/10"
              >
                {slide.secondaryButtonText}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Navigation arrows */}
      {carouselSlides.length > 1 && (
        <>
          <button
            type="button"
            onClick={previousSlide}
            aria-label="Previous banner"
            className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/20 text-white backdrop-blur-sm transition hover:bg-black/50 sm:left-6 sm:h-12 sm:w-12"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next banner"
            className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/20 text-white backdrop-blur-sm transition hover:bg-black/50 sm:right-6 sm:h-12 sm:w-12"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      {/* Navigation dots */}
      {carouselSlides.length > 1 && (
        <div className="absolute bottom-7 left-0 right-0 z-10 flex justify-center gap-2">
          {carouselSlides.map((item, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`Go to banner ${index + 1}`}
              aria-current={current === index ? 'true' : undefined}
              className={`h-2.5 rounded-full transition-all duration-300 ${current === index
                  ? 'w-8 bg-white'
                  : 'w-2.5 bg-white/50 hover:bg-white/80'
                }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
