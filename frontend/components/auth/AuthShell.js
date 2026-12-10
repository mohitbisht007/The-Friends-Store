import Image from 'next/image';
import Logo from '@/components/ui/Logo';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-[calc(100vh-5rem)] lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <Image src="/images/hero.jpg" alt="" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-ink-900/45" />
        <div className="absolute inset-x-0 bottom-0 p-14">
          <p className="font-display text-5xl italic leading-tight text-cream-50">Good things.
            <br />
            Great feelings.</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo className="h-14 w-auto" />
          </div>
          <h1 className="text-5xl">{title}</h1>
          {subtitle && <p className="mt-2 text-ink-500">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-8 text-center text-sm text-ink-500">{footer}</p>}
        </div>
      </div>
    </div>
  );
}
