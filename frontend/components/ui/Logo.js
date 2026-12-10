import Link from 'next/link';
import Image from 'next/image';
import { SITE } from '@/lib/config';

export default function Logo({ light = false, className = 'h-12 w-auto', href = '/' }) {
  return (
    <Link href={href} aria-label={`${SITE.name} – home`} className="inline-flex shrink-0 items-center">
      <Image
        src={light ? '/images/logo-light.png' : '/images/logo.png'}
        alt={SITE.name}
        width={520}
        height={356}
        priority
        className={className}
      />
    </Link>
  );
}
