import SectionHeading from '@/components/ui/SectionHeading';
import CategoryCard from '@/components/store/CategoryCard';

export default function Categories({ categories }) {
  if (!categories?.length) return null;
  return (
    <section className="section-y">
      <div className="container-x">
        <SectionHeading eyebrow="Shop by category" title="A hamper for every occasion" text="From birthdays to boardrooms – find the right way to say it." />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {categories.map((c, i) => (
            <CategoryCard key={c._id} category={c} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
