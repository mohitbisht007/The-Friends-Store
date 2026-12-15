export const metadata = {
  title: 'Gift Hampers in Delhi NCR',
  description:
    'Discover beautifully curated gift hampers in Delhi NCR by The Friends Store. Shop personalised gifts, customised hampers, birthday gifts and corporate gifting options.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Gift Hampers in Delhi NCR | The Friends Store',
    description:
      'Discover personalised gifts, customised hampers and thoughtful gifting options across Delhi NCR.',
    url: '/',
    type: 'website',
    images: [
      {
        url: '/images/hero.jpg',
        width: 941,
        height: 745,
        alt: 'The Friends Store gift hampers',
      },
    ],
  },
};


import Hero from '@/components/home/Hero';
import Categories from '@/components/home/Categories';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import WhyChooseUs from '@/components/home/WhyChooseUs';
import Reviews from '@/components/home/Reviews';
import InstagramGallery from '@/components/home/InstagramGallery';
import ErrorState from '@/components/ui/ErrorState';
import { serverGet } from '@/lib/serverApi';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [cats, featured, reviews, homepage] = await Promise.all([
    serverGet('/categories'),
    serverGet('/products?featured=true&limit=8'),
    serverGet('/reviews?limit=10&minRating=4'),
    serverGet('/settings/homepage'),
  ]);

  const apiDown = cats.status === 0 && featured.status === 0;

  const heroSettings = homepage.data?.settings?.hero;

  return (
    <>
      <Hero settings={heroSettings} />

      {apiDown ? (
        <ErrorState
          title="The shop is taking a short break"
          text="We could not reach our server. Please refresh in a moment."
        />
      ) : (
        <>
          <Categories categories={cats.data?.categories} />
          <FeaturedProducts products={featured.data?.products} />
        </>
      )}

      <WhyChooseUs />
      <Reviews reviews={reviews.data?.reviews} />
      <InstagramGallery />
    </>
  );
}
