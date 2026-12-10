'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, Search, User, ShoppingBag, LogOut, LayoutDashboard, UserCircle } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import SearchOverlay from './SearchOverlay';
import { NAV_LINKS } from '@/lib/config';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { cn, initials } from '@/lib/utils';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAdmin, logout, loading } = useAuth();
  const { count, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onClick = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenuOpen(false);
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    router.push('/');
    router.refresh();
  };

  return (
    <>
      <header className={cn('sticky top-0 z-50 transition-all duration-300', scrolled ? 'bg-cream-50/90 shadow-[0_1px_0_rgba(35,28,25,.06)] backdrop-blur-md' : 'bg-cream-50')}>
        <div className="container-x flex h-[72px] items-center justify-between gap-6 sm:h-20">
          <button className="btn-ghost !p-2 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="h-6 w-6" />
          </button>

          <div className="max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2">
            <Logo className="h-12 w-auto sm:h-14" />
          </div>

          <nav className="hidden items-center gap-9 lg:flex" aria-label="Main">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  'relative py-2 text-[15px] tracking-wide transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-ink after:transition-transform hover:text-rose',
                  isActive(l.href) ? 'text-ink after:scale-x-100' : 'text-ink-500'
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <button className="btn-ghost !p-2.5" onClick={() => setSearchOpen(true)} aria-label="Search">
              <Search className="h-[22px] w-[22px]" strokeWidth={1.6} />
            </button>

            <div className="relative" ref={menuRef}>
              {user ? (
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-label="Account menu"
                  aria-expanded={menuOpen}
                  className="ml-1 flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-blush-200 text-xs font-medium text-ink ring-offset-2 transition hover:ring-2 hover:ring-blush-300"
                >
                  {user.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.profileImage} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                  ) : (
                    initials(user.name)
                  )}
                </button>
              ) : (
                <Link href="/login" className="btn-ghost !p-2.5" aria-label={loading ? 'Account' : 'Sign in'}>
                  <User className="h-[22px] w-[22px]" strokeWidth={1.6} />
                </Link>
              )}

              {menuOpen && user && (
                <div className="absolute right-0 top-12 w-60 animate-fade-in overflow-hidden rounded-2xl border border-ink/5 bg-white py-2 shadow-lift">
                  <div className="border-b border-ink/5 px-4 pb-3 pt-2">
                    <p className="truncate font-medium">{user.name}</p>
                    <p className="truncate text-xs text-ink-400">{user.email}</p>
                  </div>
                  <Link href="/account" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-cream-100">
                    <UserCircle className="h-4 w-4 text-ink-400" /> My account
                  </Link>
                  {isAdmin && (
                    <Link href="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-cream-100">
                      <LayoutDashboard className="h-4 w-4 text-ink-400" /> Admin dashboard
                    </Link>
                  )}
                  <button onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-cream-100">
                    <LogOut className="h-4 w-4 text-ink-400" /> Sign out
                  </button>
                </div>
              )}
            </div>

            <button className="btn-ghost relative !p-2.5" onClick={openCart} aria-label={`Open cart, ${count} items`}>
              <ShoppingBag className="h-[22px] w-[22px]" strokeWidth={1.6} />
              {count > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose px-1 text-[10px] font-medium text-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 animate-fade-in bg-ink/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 flex h-full w-[82%] max-w-sm animate-fade-in flex-col bg-cream-50 p-6 shadow-lift">
            <div className="flex items-center justify-between">
              <Logo className="h-12 w-auto" />
              <button className="btn-ghost !p-2" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X className="h-6 w-6" />
              </button>
            </div>
            <nav className="mt-10 flex flex-col" aria-label="Mobile">
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn('border-b border-ink/5 py-4 font-display text-3xl', isActive(l.href) ? 'text-rose' : 'text-ink')}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto space-y-3 pt-8">
              {user ? (
                <>
                  <Link href="/account" className="btn-outline w-full">
                    My account
                  </Link>
                  {isAdmin && (
                    <Link href="/admin" className="btn-outline w-full">
                      Admin dashboard
                    </Link>
                  )}
                  <button onClick={handleLogout} className="btn-ghost w-full">
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn-primary w-full">
                    Sign in
                  </Link>
                  <Link href="/register" className="btn-outline w-full">
                    Create account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
