'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

/**
 * Client-side guard (the server also enforces access). Redirects to /login when signed out.
 * Pass { admin: true } to additionally require the admin role – non-admins get `forbidden: true`.
 */
export default function useRequireAuth({ admin = false } = {}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);

  return {
    user,
    loading: loading || !user,
    forbidden: Boolean(admin && user && user.role !== 'admin'),
  };
}
