'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Tags,
  MessageSquare,
  Users,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ShieldAlert,
  Megaphone,
} from 'lucide-react';import useRequireAuth from '@/hooks/useRequireAuth';
import { useAuth } from '@/context/AuthContext';
import Logo from '@/components/ui/Logo';
import { PageLoader } from '@/components/ui/Spinner';
import { cn, initials } from '@/lib/utils';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: Tags },
  { href: '/admin/homepage', label: 'Homepage Hero', icon: Megaphone },
  { href: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
  { href: '/admin/users', label: 'Users', icon: Users },
];

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, forbidden } = useRequireAuth({ admin: true });
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  if (loading) return <PageLoader label="Checking access…" />;

  if (forbidden) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <ShieldAlert className="h-12 w-12 text-rose" strokeWidth={1.3} />
        <h1 className="text-4xl">Admins only</h1>
        <p className="max-w-sm text-ink-500">Your account does not have access to the dashboard. If you should, ask the owner to make you an admin.</p>
        <Link href="/" className="btn-primary">
          Back to the store
        </Link>
      </div>
    );
  }

  const isActive = (item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href));
  const current = NAV.find(isActive);

  const handleLogout = async () => {
    await logout();
    router.push('/');
    router.refresh();
  };

  const Sidebar = (
    <div className="flex h-full flex-col bg-ink-900 text-cream-50/80">
      <div className="flex h-20 items-center justify-between px-6">
        <Logo light href="/admin" className="h-12 w-auto" />
        <button className="text-cream-50/70 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Admin">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn('flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] transition', isActive(item) ? 'bg-cream-50/10 text-white' : 'hover:bg-cream-50/5 hover:text-white')}
          >
            <item.icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="space-y-1 border-t border-cream-50/10 p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] hover:bg-cream-50/5 hover:text-white">
          <ExternalLink className="h-[18px] w-[18px]" strokeWidth={1.6} /> View store
        </Link>
        <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[15px] hover:bg-cream-50/5 hover:text-white">
          <LogOut className="h-[18px] w-[18px]" strokeWidth={1.6} /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream-100 lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">{Sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-ink/50" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 animate-fade-in shadow-lift">{Sidebar}</div>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink/5 bg-cream-50/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button className="btn-ghost !p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <p className="font-display text-2xl">{current?.label || 'Admin'}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight">{user.name}</p>
              <p className="text-xs text-ink-400">Administrator</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-blush-200 text-xs font-medium">
              {user.profileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.profileImage} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              ) : (
                initials(user.name)
              )}
            </span>
          </div>
        </header>
        <main className="p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
