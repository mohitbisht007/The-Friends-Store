'use client';

import { useCallback, useEffect, useState } from 'react';
import { Search, Eye } from 'lucide-react';
import api from '@/lib/api';
import useDebounce from '@/hooks/useDebounce';
import { PageHeader, TableCard, TableSkeleton, Pagination, Modal, th, td } from '@/components/admin/ui';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { formatDate, initials } from '@/lib/utils';

function Avatar({ user, size = 'h-10 w-10', text = 'text-xs' }) {
  return (
    <span className={`flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-full bg-blush-200 ${text} font-medium`}>
      {user.profileImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.profileImage} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
      ) : (
        initials(user.name)
      )}
    </span>
  );
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState(null);
  const debounced = useDebounce(search.trim(), 400);

  useEffect(() => setPage(1), [debounced]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const { data } = await api.get('/users', { params: { page, limit: 15, search: debounced || undefined } });
      setUsers(data.users);
      setPagination(data.pagination);
    } catch (_) {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, debounced]);

  useEffect(() => {
    load();
  }, [load]);

  const method = (u) => [u.hasGoogle && 'Google', u.hasPassword && 'Email & password'].filter(Boolean).join(' + ') || '—';

  return (
    <>
      <PageHeader title="Users" text="Everyone who has registered on your store." />

      <div className="relative mb-5 max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…" aria-label="Search users" className="field !rounded-full !pl-11" />
      </div>

      {error ? (
        <ErrorState onRetry={load} />
      ) : loading && users.length === 0 ? (
        <TableSkeleton />
      ) : users.length === 0 ? (
        <div className="card">
          <EmptyState title="No users found" />
        </div>
      ) : (
        <>
          <TableCard>
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-ink/5 bg-cream-50">
                <tr>
                  <th className={th}>User</th>
                  <th className={th}>Role</th>
                  <th className={th}>Sign-in</th>
                  <th className={th}>Registered</th>
                  <th className={`${th} text-right`}>Details</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-ink/5 ${loading ? 'opacity-60' : ''}`}>
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-cream-50/70">
                    <td className={td}>
                      <div className="flex items-center gap-3">
                        <Avatar user={u} />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{u.name}</p>
                          <p className="truncate text-xs text-ink-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className={td}>
                      <span className={`badge capitalize ${u.role === 'admin' ? 'bg-ink text-cream-50' : 'bg-cream-200 text-ink-700'}`}>{u.role}</span>
                    </td>
                    <td className={td}>{method(u)}</td>
                    <td className={td}>{formatDate(u.createdAt)}</td>
                    <td className={`${td} text-right`}>
                      <button onClick={() => setSelected(u)} aria-label={`View ${u.name}`} className="btn-ghost !p-2">
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableCard>
          <Pagination pagination={pagination} onPage={setPage} />
        </>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title="User details">
        {selected && (
          <div>
            <div className="flex items-center gap-4">
              <Avatar user={selected} size="h-16 w-16" text="text-lg" />
              <div className="min-w-0">
                <p className="truncate font-display text-2xl">{selected.name}</p>
                <p className="truncate text-sm text-ink-500">{selected.email}</p>
              </div>
            </div>
            <dl className="mt-6 divide-y divide-ink/5 text-sm">
              {[
                ['Role', <span key="r" className="capitalize">{selected.role}</span>],
                ['Sign-in method', method(selected)],
                ['Registered', formatDate(selected.createdAt, { day: 'numeric', month: 'long', year: 'numeric' })],
                ['Last updated', formatDate(selected.updatedAt, { day: 'numeric', month: 'long', year: 'numeric' })],
                ['User ID', <code key="i" className="text-xs">{selected._id}</code>],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-3">
                  <dt className="text-ink-400">{k}</dt>
                  <dd className="text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </Modal>
    </>
  );
}
