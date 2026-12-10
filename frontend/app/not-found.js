import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream-100 px-6 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-3 text-6xl sm:text-7xl">We could not find that page</h1>
      <p className="mt-4 max-w-md text-ink-500">The hamper or page you are looking for may have moved. Let&apos;s get you back to something lovely.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn-primary">
          Go home
        </Link>
        <Link href="/shop" className="btn-outline">
          Browse hampers
        </Link>
      </div>
    </div>
  );
}
