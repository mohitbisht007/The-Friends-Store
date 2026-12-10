'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Minus, Plus, ShoppingBag, MessageCircle, Check, Sparkles, Truck, ShieldCheck } from 'lucide-react';
import ProductImage from '@/components/ui/ProductImage';
import Stars from '@/components/ui/Stars';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { cn, formatPrice, whatsappLink } from '@/lib/utils';
import { SITE } from '@/lib/config';

export default function ProductDetail({ product, rating }) {
  const { addItem } = useCart();
  const toast = useToast();
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);

  const images = product.images?.length ? product.images : [''];
  const { name, price, originalPrice, discountPercent, isAvailable } = product;

  const add = () => {
    addItem(product, qty);
    toast.success(`${name} added to your cart`);
  };

  const enquiry = whatsappLink(`Hello ${SITE.name}! I am interested in "${name}" (${formatPrice(price)}). ${typeof window !== 'undefined' ? window.location.href : ''}\n\nCould you share more details?`);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      {/* gallery */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-cream-200">
          <ProductImage key={active} src={images[active]} alt={name} priority sizes="(min-width:1024px) 55vw, 100vw" className="animate-fade-in object-cover" />
          {discountPercent > 0 && <span className="badge absolute left-4 top-4 bg-rose px-3 py-1 text-xs text-white">{discountPercent}% off</span>}
        </div>
        {images.length > 1 && (
          <div className="mt-4 grid grid-cols-5 gap-3">
            {images.map((img, i) => (
              <button
                key={img + i}
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === active}
                className={cn('relative aspect-square overflow-hidden rounded-2xl bg-cream-200 ring-offset-2 transition', i === active ? 'ring-2 ring-ink' : 'opacity-70 hover:opacity-100')}
              >
                <ProductImage src={img} alt="" sizes="100px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* info */}
      <div>
        {product.category && (
          <Link href={`/shop?category=${product.category.slug}`} className="eyebrow hover:underline">
            {product.category.name}
          </Link>
        )}
        <h1 className="mt-3 text-4xl leading-[1.05] sm:text-5xl">{name}</h1>

        {rating?.count > 0 && (
          <div className="mt-3 flex items-center gap-2 text-sm text-ink-500">
            <Stars value={rating.average} />
            <span>
              {rating.average} · {rating.count} {rating.count === 1 ? 'review' : 'reviews'}
            </span>
          </div>
        )}

        <div className="mt-5 flex items-baseline gap-3">
          <span className="font-display text-4xl">{formatPrice(price)}</span>
          {originalPrice > price && (
            <>
              <span className="text-lg text-ink-400 line-through">{formatPrice(originalPrice)}</span>
              <span className="text-sm font-medium text-rose">Save {formatPrice(originalPrice - price)}</span>
            </>
          )}
        </div>

        <p className={cn('mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium', isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700')}>
          <span className={cn('h-1.5 w-1.5 rounded-full', isAvailable ? 'bg-emerald-500' : 'bg-red-500')} />
          {isAvailable ? 'In stock – ready to gift' : 'Currently out of stock'}
        </p>

        {product.shortDescription && <p className="mt-6 text-lg leading-relaxed text-ink-700">{product.shortDescription}</p>}

        {/* actions */}
        <div className="mt-8 space-y-3 border-y border-ink/10 py-7">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-ink/20 bg-white">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="p-3.5 hover:text-rose">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center font-medium" aria-live="polite">
                {qty}
              </span>
              <button onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase quantity" className="p-3.5 hover:text-rose">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button onClick={add} disabled={!isAvailable} className="btn-primary min-w-0 flex-1 !py-3.5">
              <ShoppingBag className="h-4 w-4" /> {isAvailable ? 'Add to Cart' : 'Sold out'}
            </button>
          </div>
          <a href={enquiry} target="_blank" rel="noopener noreferrer" className="btn-outline w-full !py-3.5">
            <MessageCircle className="h-4 w-4" /> Enquire on WhatsApp
          </a>
        </div>

        <ul className="mt-6 grid gap-3 text-sm text-ink-500 sm:grid-cols-3">
          <li className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-rose" /> Gift-ready packaging
          </li>
          <li className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-rose" /> Careful delivery
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-rose" /> Made with love
          </li>
        </ul>

        {product.description && (
          <section className="mt-10">
            <h2 className="text-2xl">About this hamper</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-ink-700">
              {product.description.split(/\n{2,}/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </section>
        )}

        {product.hamperContents?.length > 0 && (
          <section className="mt-10 rounded-3xl bg-cream-50 p-6 sm:p-8">
            <h2 className="text-2xl">What&apos;s inside</h2>
            <ul className="mt-4 space-y-2.5">
              {product.hamperContents.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-rose" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        )}

        {product.customizationInfo && (
          <section className="mt-6 rounded-3xl border border-blush-200 bg-blush-50 p-6 sm:p-8">
            <h2 className="text-2xl">Make it yours</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-700">{product.customizationInfo}</p>
          </section>
        )}
      </div>
    </div>
  );
}
