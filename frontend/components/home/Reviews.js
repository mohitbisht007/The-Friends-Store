'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import Stars from '@/components/ui/Stars';
import { initials } from '@/lib/utils';

function reviewerName(r) {
  return r.reviewerName || r.user?.name || 'Happy customer';
}
function reviewerImage(r) {
  return r.reviewerImage || r.user?.profileImage || '';
}

export default function Reviews({ reviews }) {
  const track = useRef(null);
  if (!reviews?.length) return null;

  const scroll = (dir) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.85, 420), behavior: 'smooth' });
  };

  return (
    <section className="section-y overflow-hidden">
      <div className="container-x">
        <div className="flex items-end justify-between gap-6">
          <SectionHeading align="left" eyebrow="Customer reviews" title="Kind words from our customers" />
          <div className="mb-10 hidden gap-2 sm:mb-14 sm:flex">
            <button onClick={() => scroll(-1)} aria-label="Previous reviews" className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 transition hover:bg-ink hover:text-cream-50">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button onClick={() => scroll(1)} aria-label="Next reviews" className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 transition hover:bg-ink hover:text-cream-50">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div ref={track} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0">
          {reviews.map((r) => (
            <figure key={r._id} className="flex w-[84%] shrink-0 snap-start flex-col rounded-3xl border border-ink/5 bg-white p-7 shadow-soft sm:w-[22rem]">
              <Quote className="h-7 w-7 text-blush-300" strokeWidth={1.4} />
              <Stars value={r.rating} className="mt-4" />
              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ink-700">“{r.comment}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-ink/5 pt-5">
                <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-blush-200 text-sm font-medium">
                  {reviewerImage(r) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={reviewerImage(r)} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                  ) : (
                    initials(reviewerName(r))
                  )}
                </span>
                <span>
                  <span className="block text-sm font-medium">{reviewerName(r)}</span>
                  {r.product?.name && <span className="block text-xs text-ink-400">on {r.product.name}</span>}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
