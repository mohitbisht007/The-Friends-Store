'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, Tags, Users, MessageSquare, ArrowRight } from 'lucide-react';
import api from '@/lib/api';
import { PageHeader, TableSkeleton } from '@/components/admin/ui';
import ErrorState from '@/components/ui/ErrorState';
import ProductImage from '@/components/ui/ProductImage';
import { formatDate, formatPrice, initials } from '@/lib/utils';

function StatCard({ icon: Icon, label, value, href, note }) {
  return (
    <Link href={href} className="group card flex items-center gap-5 p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blush-100 text-rose">
        <Icon className="h-6 w-6" strokeWidth={1.5} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs uppercase tracking-[0.18em] text-ink-400">{label}</p>
        <p className="font-display text-4xl leading-tight">{value}</p>
        {note && <p className="text-xs text-rose">{note}</p>}
      </div>
      <ArrowRight className="h-4 w-4 text-ink-300 transition group-hover:translate-x-1 group-hover:text-ink" />
    </Link>
  );
}

// Sign-ups per day: simple SVG bars
function SignupChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((n, d) => n + d.count, 0);
  const W = 560;
  const H = 150;
  const bw = W / data.length;
  return (
    <div>
      <p className="mb-4 text-sm text-ink-500">
        <span className="font-display text-3xl text-ink">{total}</span> new {total === 1 ? 'user' : 'users'} in the last {data.length} days
      </p>
      <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full" role="img" aria-label="New user registrations per day">
        {[0.5, 1].map((f) => (
          <line key={f} x1="0" x2={W} y1={H - H * f} y2={H - H * f} style={{ stroke: 'rgba(35,28,25,.07)' }} />
        ))}
        {data.map((d, i) => {
          const h = (d.count / max) * (H - 10);
          return (
            <g key={d.date}>
              <rect x={i * bw + bw * 0.18} y={H - h} width={bw * 0.64} height={Math.max(h, d.count ? 2 : 0)} rx="4" fill="#A64B55" opacity={d.count ? 1 : 0}>
                <title>{`${formatDate(d.date, { day: 'numeric', month: 'short' })}: ${d.count}`}</title>
              </rect>
              {(data.length - 1 - i) % 3 === 0 && (
                <text x={i * bw + bw / 2} y={H + 17} textAnchor="middle" fontSize="11" fill="#8C8078">
                  {formatDate(d.date, { day: 'numeric', month: 'short' })}
                </text>
              )}
            </g>
          );
        })}
        <line x1="0" x2={W} y1={H} y2={H} style={{ stroke: 'rgba(35,28,25,.18)' }} />
      </svg>
    </div>
  );
}

function CategoryBars({ data }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  if (!data.length) return <p className="text-sm text-ink-500">No products yet.</p>;
  return (
    <ul className="space-y-3.5">
      {data.map((d) => (
        <li key={d.name}>
          <div className="mb-1 flex justify-between text-sm">
            <span>{d.name}</span>
            <span className="text-ink-500">{d.count}</span>
          </div>
          <div className="h-2 rounded-full bg-cream-200">
            <div className="h-full rounded-full bg-ink" style={{ width: `${(d.count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
    } catch (_) {
      setError(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <ErrorState title="Could not load the dashboard" onRetry={load} />;
  if (!stats)
    return (
      <>
        <PageHeader title="Dashboard" />
        <TableSkeleton rows={4} />
      </>
    );

  const { counts } = stats;

  return (
    <>
      <PageHeader title="Dashboard" text="A quick look at your store." />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Package} label="Products" value={counts.products} href="/admin/products" />
        <StatCard icon={Tags} label="Categories" value={counts.categories} href="/admin/categories" />
        <StatCard icon={Users} label="Registered users" value={counts.users} href="/admin/users" />
        <StatCard icon={MessageSquare} label="Reviews" value={counts.reviews} href="/admin/reviews" note={counts.pendingReviews ? `${counts.pendingReviews} awaiting approval` : undefined} />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <section className="card p-6 sm:p-8">
          <h2 className="mb-5 text-2xl">New registrations</h2>
          <SignupChart data={stats.usersByDay} />
        </section>
        <section className="card p-6 sm:p-8">
          <h2 className="mb-5 text-2xl">Products by category</h2>
          <CategoryBars data={stats.productsByCategory} />
        </section>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="card p-6 sm:p-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl">Recently added products</h2>
            <Link href="/admin/products" className="text-sm text-rose hover:underline">
              View all
            </Link>
          </div>
          {stats.recentProducts.length === 0 ? (
            <p className="text-sm text-ink-500">No products yet.</p>
          ) : (
            <ul className="divide-y divide-ink/5">
              {stats.recentProducts.map((p) => (
                <li key={p._id}>
                  <Link href={`/admin/products/${p._id}`} className="flex items-center gap-4 py-3 hover:opacity-80">
                    <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-cream-200">
                      <ProductImage src={p.images?.[0]} alt="" sizes="48px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{p.name}</span>
                      <span className="block text-xs text-ink-400">
                        {p.category?.name} · {formatDate(p.createdAt)}
                      </span>
                    </span>
                    <span className="text-sm">{formatPrice(p.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-6 sm:p-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl">Recent registrations</h2>
            <Link href="/admin/users" className="text-sm text-rose hover:underline">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-ink/5">
            {stats.recentUsers.map((u) => (
              <li key={u._id} className="flex items-center gap-4 py-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blush-200 text-xs font-medium">
                  {u.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={u.profileImage} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                  ) : (
                    initials(u.name)
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{u.name}</span>
                  <span className="block truncate text-xs text-ink-400">{u.email}</span>
                </span>
                <span className="text-xs text-ink-400">{formatDate(u.createdAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
