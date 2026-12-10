import Link from 'next/link';
import ProductImage from '@/components/ui/ProductImage';

export default function CategoryCard({ category, index = 0 }) {
  return (
    <Link
      href={`/shop?category=${category.slug}`}
      className="group relative block aspect-[3/4] overflow-hidden rounded-3xl bg-cream-300"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <ProductImage
        src={category.image}
        alt={category.name}
        sizes="(min-width:1024px) 22vw, (min-width:640px) 33vw, 50vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
        <h3 className="font-display text-xl leading-tight text-cream-50 sm:text-2xl">{category.name}</h3>
        <p className="mt-1 text-xs tracking-wide text-cream-50/75 transition-all duration-300 group-hover:translate-x-1 sm:text-[13px]">
          Explore →
        </p>
      </div>
    </Link>
  );
}
