'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Pencil, Trash2, Search, Star, ExternalLink } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import useDebounce from '@/hooks/useDebounce';
import { useToast } from '@/context/ToastContext';
import { PageHeader, TableCard, TableSkeleton, Pagination, ConfirmDialog, th, td } from '@/components/admin/ui';
import ProductImage from '@/components/ui/ProductImage';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { formatPrice } from '@/lib/utils';

export default function AdminProducts() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const debounced = useDebounce(search.trim(), 400);

  useEffect(() => setPage(1), [debounced]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const { data } = await api.get('/products', { params: { page, limit: 10, search: debounced || undefined } });
      setProducts(data.products);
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

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/products/${toDelete._id}`);
      toast.success(`“${toDelete.name}” deleted`);
      setToDelete(null);
      // if that was the last item on the page, go back one page
      if (products.length === 1 && page > 1) setPage(page - 1);
      else load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Products"
        text="Add, edit and remove hampers."
        action={
          <Link href="/admin/products/new" className="btn-primary">
            <Plus className="h-4 w-4" /> Add product
          </Link>
        }
      />

      <div className="relative mb-5 max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products…" aria-label="Search products" className="field !rounded-full !pl-11" />
      </div>

      {error ? (
        <ErrorState onRetry={load} />
      ) : loading && products.length === 0 ? (
        <TableSkeleton />
      ) : products.length === 0 ? (
        <div className="card">
          <EmptyState
            title={debounced ? 'No matching products' : 'No products yet'}
            text={debounced ? 'Try a different search.' : 'Add your first hamper to see it in the shop.'}
            action={
              !debounced && (
                <Link href="/admin/products/new" className="btn-primary">
                  Add product
                </Link>
              )
            }
          />
        </div>
      ) : (
        <>
          <TableCard>
            <table className="w-full min-w-[720px]">
              <thead className="border-b border-ink/5 bg-cream-50">
                <tr>
                  <th className={th}>Product</th>
                  <th className={th}>Category</th>
                  <th className={th}>Price</th>
                  <th className={th}>Status</th>
                  <th className={`${th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-ink/5 ${loading ? 'opacity-60' : ''}`}>
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-cream-50/70">
                    <td className={td}>
                      <div className="flex items-center gap-4">
                        <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-cream-200">
                          <ProductImage src={p.images?.[0]} alt="" sizes="48px" className="object-cover" />
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 font-medium">
                            <span className="truncate">{p.name}</span>
                            {p.isFeatured && <Star className="h-3.5 w-3.5 shrink-0 fill-[#C9A24E] text-[#C9A24E]" aria-label="Featured" />}
                          </p>
                          <p className="truncate text-xs text-ink-400">/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className={td}>{p.category?.name || '—'}</td>
                    <td className={td}>
                      <span className="font-medium">{formatPrice(p.price)}</span>
                      {p.originalPrice > p.price && <span className="ml-2 text-xs text-ink-400 line-through">{formatPrice(p.originalPrice)}</span>}
                    </td>
                    <td className={td}>
                      <span className={`badge ${p.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{p.isAvailable ? 'Available' : 'Out of stock'}</span>
                    </td>
                    <td className={`${td} text-right`}>
                      <div className="inline-flex gap-1">
                        <Link href={`/shop/${p.slug}`} target="_blank" aria-label={`View ${p.name} in shop`} className="btn-ghost !p-2">
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <Link href={`/admin/products/${p._id}`} aria-label={`Edit ${p.name}`} className="btn-ghost !p-2">
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button onClick={() => setToDelete(p)} aria-label={`Delete ${p.name}`} className="btn-ghost !p-2 hover:!bg-red-50 hover:!text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableCard>
          <Pagination pagination={pagination} onPage={setPage} />
        </>
      )}

      <ConfirmDialog
        open={!!toDelete}
        busy={deleting}
        title="Delete product?"
        message={toDelete ? `“${toDelete.name}” and its images and reviews will be permanently removed. This cannot be undone.` : ''}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
