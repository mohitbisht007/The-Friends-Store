'use client';

import Link from 'next/link';
import { ShoppingBag, ArrowUpRight } from 'lucide-react';
import ProductImage from '@/components/ui/ProductImage';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { formatPrice, productUrl } from '@/lib/utils';

export default function ProductCard({ product, showAdd = true, priority = false }) {
  const { addItem } = useCart();
  const toast = useToast();
  const { name, price, originalPrice, discountPercent, shortDescription, category, images, isAvailable } = product;

  const handleAdd = () => {
    addItem(product, 1);
    toast.success(`${name} added to your cart`);
  };

  return (
    <article className="group flex flex-col">
      <Link href={productUrl(product)} className="relative block aspect-[4/5] overflow-hidden rounded-3xl bg-cream-200" aria-label={`View ${name}`}>
        <ProductImage
          src={images?.[0]}
          alt={name}
          priority={priority}
          className={`object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] ${isAvailable ? '' : 'opacity-70 grayscale-[35%]'}`}
        />
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {discountPercent > 0 && <span className="badge bg-rose text-white">{discountPercent}% off</span>}
          {!isAvailable && <span className="badge bg-ink/85 text-cream-50">Out of stock</span>}
        </div>
        <span className="absolute bottom-3 right-3 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-white/95 text-ink opacity-0 shadow-soft transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </Link>

      <div className="flex flex-1 flex-col px-1 pt-4">
        {category?.name && <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink-400">{category.name}</p>}
        <h3 className="mt-1 font-display text-[22px] leading-snug">
          <Link href={productUrl(product)} className="transition-colors hover:text-rose">
            {name}
          </Link>
        </h3>
        {shortDescription && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-500">{shortDescription}</p>}

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-[17px] font-medium">{formatPrice(price)}</span>
          {originalPrice > price && <span className="text-sm text-ink-400 line-through">{formatPrice(originalPrice)}</span>}
        </div>

        <div className="mt-4 flex gap-2">
          <Link href={productUrl(product)} className="btn-outline btn-sm flex-1">
            View Details
          </Link>
          {showAdd && (
            <button
              onClick={handleAdd}
              disabled={!isAvailable}
              className="btn-primary btn-sm flex-1"
              aria-label={`Add ${name} to cart`}
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div>
      <div className="skeleton aspect-[4/5] rounded-3xl" />
      <div className="space-y-2 px-1 pt-4">
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-6 w-3/4 rounded" />
        <div className="skeleton h-4 w-1/4 rounded" />
        <div className="skeleton mt-3 h-9 w-full rounded-full" />
      </div>
    </div>
  );
}
