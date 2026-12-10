import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import ProductCard from '@/components/store/ProductCard';

export default function FeaturedProducts({ products }) {
  if (!products?.length) return null;
  return (
    <section className="section-y bg-cream-50">
      <div className="container-x">
        <SectionHeading eyebrow="Featured" title="Our most-loved hampers" text="Thoughtfully curated, beautifully packed and ready to gift." />
        <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p._id} product={p} priority={i < 4} />
          ))}
        </div>
        <div className="mt-14 text-center">
          <Link href="/shop" className="btn-outline">
            View all hampers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
