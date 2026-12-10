import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import ProductDetail from '@/components/store/ProductDetail';
import ProductCard from '@/components/store/ProductCard';
import ProductReviews from '@/components/store/ProductReviews';
import ErrorState from '@/components/ui/ErrorState';
import SectionHeading from '@/components/ui/SectionHeading';
import { serverGet } from '@/lib/serverApi';
import { absoluteUrl, truncate } from '@/lib/utils';
import { SITE } from '@/lib/config';

export const dynamic = 'force-dynamic';

const load = (slug) => serverGet(`/products/${encodeURIComponent(slug)}`);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { ok, data } = await load(slug);
  if (!ok || !data?.product) return { title: 'Hamper not found' };

  const p = data.product;
  const description = truncate(p.shortDescription || p.description || SITE.description, 158);
  const image = absoluteUrl(p.images?.[0]);
  return {
    title: p.name,
    description,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: { type: 'website', title: `${p.name} | ${SITE.name}`, description, url: `/shop/${p.slug}`, images: image ? [{ url: image, alt: p.name }] : undefined },
    twitter: { card: 'summary_large_image', title: p.name, description, images: image ? [image] : undefined },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const { ok, status, data } = await load(slug);

  if (status === 404) notFound();
  if (!ok || !data?.product) return <ErrorState title="We could not load this hamper" text="Please refresh the page in a moment." />;

  const { product, related, rating } = data;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: truncate(product.description || product.shortDescription || '', 300),
    image: (product.images || []).map(absoluteUrl),
    category: product.category?.name,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.price,
      availability: product.isAvailable ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `${SITE.url}/shop/${product.slug}`,
    },
    ...(rating?.count ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: rating.average, reviewCount: rating.count } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="container-x pb-20 pt-6 sm:pt-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-ink-400">
          <Link href="/" className="hover:text-ink">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/shop" className="hover:text-ink">
            Shop
          </Link>
          {product.category && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link href={`/shop?category=${product.category.slug}`} className="hover:text-ink">
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-ink">{product.name}</span>
        </nav>

        <ProductDetail product={product} rating={rating} />
      </div>

      <ProductReviews productId={product._id} />

      {related?.length > 0 && (
        <section className="section-y bg-cream-50">
          <div className="container-x">
            <SectionHeading eyebrow="You may also love" title="Related hampers" />
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
