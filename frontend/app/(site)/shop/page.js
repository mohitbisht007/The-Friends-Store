import { Suspense } from 'react';
import ShopClient from '@/components/store/ShopClient';
import { ProductCardSkeleton } from '@/components/store/ProductCard';
import { serverGet } from '@/lib/serverApi';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Shop Hampers',
  description: 'Browse premium gift hampers for birthdays, anniversaries, festivals and corporate gifting. Filter by category and price, or build your own.',
  alternates: { canonical: '/shop' },
};

export default async function ShopPage() {
  const { data } = await serverGet('/categories');

  return (
    <>
      <section className="bg-blush-50">
        <div className="container-x py-14 text-center sm:py-20">
          <p className="eyebrow">The shop</p>
          <h1 className="mt-3 text-5xl sm:text-6xl">Hampers for every occasion</h1>
          <p className="mx-auto mt-4 max-w-xl text-ink-500">Browse our curated collection, or build one that is entirely your own.</p>
        </div>
      </section>
      <div className="pt-8">
        <Suspense
          fallback={
            <div className="container-x grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          }
        >
          <ShopClient categories={data?.categories || []} />
        </Suspense>
      </div>
    </>
  );
}
