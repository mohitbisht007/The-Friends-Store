'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, X, Trash2, Plus } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import { PageHeader, Pagination, ConfirmDialog, Modal, TableSkeleton } from '@/components/admin/ui';
import Stars from '@/components/ui/Stars';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { Spinner } from '@/components/ui/Spinner';
import { cn, formatDate, initials } from '@/lib/utils';

const TABS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];
const STATUS_STYLE = { pending: 'bg-amber-50 text-amber-700', approved: 'bg-emerald-50 text-emerald-700', rejected: 'bg-red-50 text-red-700' };

export default function AdminReviews() {
  const toast = useToast();
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ reviewerName: '', rating: 5, comment: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const { data } = await api.get('/reviews', { params: { page, limit: 10, status: status || undefined } });
      setReviews(data.reviews);
      setPagination(data.pagination);
    } catch (_) {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  const setReviewStatus = async (review, next) => {
    setBusyId(review._id);
    try {
      await api.put(`/reviews/${review._id}`, { status: next });
      toast.success(next === 'approved' ? 'Review approved' : 'Review rejected');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/reviews/${toDelete._id}`);
      toast.success('Review deleted');
      setToDelete(null);
      if (reviews.length === 1 && page > 1) setPage(page - 1);
      else load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const addTestimonial = async (e) => {
    e.preventDefault();
    if (!form.reviewerName.trim()) return toast.error('Please enter the customer name.');
    if (form.comment.trim().length < 5) return toast.error('Please write the review text.');
    setSaving(true);
    try {
      await api.post('/reviews', { ...form, reviewerName: form.reviewerName.trim(), status: 'approved' });
      toast.success('Testimonial added');
      setAdding(false);
      setForm({ reviewerName: '', rating: 5, comment: '' });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Reviews"
        text="Approve, reject or remove customer reviews. Only approved reviews appear on the website."
        action={
          <button onClick={() => setAdding(true)} className="btn-outline">
            <Plus className="h-4 w-4" /> Add testimonial
          </button>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
        {TABS.map((t) => (
          <button
            key={t.value}
            role="tab"
            aria-selected={status === t.value}
            onClick={() => {
              setStatus(t.value);
              setPage(1);
            }}
            className={cn('rounded-full px-5 py-2 text-sm transition', status === t.value ? 'bg-ink text-cream-50' : 'bg-white text-ink-500 hover:text-ink')}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error ? (
        <ErrorState onRetry={load} />
      ) : loading && reviews.length === 0 ? (
        <TableSkeleton />
      ) : reviews.length === 0 ? (
        <div className="card">
          <EmptyState title="No reviews here" text={status ? 'Nothing with that status.' : 'Customer reviews will show up here.'} />
        </div>
      ) : (
        <>
          <ul className={cn('space-y-4', loading && 'opacity-60')}>
            {reviews.map((r) => {
              const name = r.reviewerName || r.user?.name || 'Customer';
              const busy = busyId === r._id;
              return (
                <li key={r._id} className="card p-5 sm:p-6">
                  <div className="flex flex-wrap items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blush-200 text-xs font-medium">
                      {r.reviewerImage || r.user?.profileImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={r.reviewerImage || r.user.profileImage} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                      ) : (
                        initials(name)
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <p className="font-medium">{name}</p>
                        <Stars value={r.rating} size={14} />
                        <span className={`badge capitalize ${STATUS_STYLE[r.status]}`}>{r.status}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-400">
                        {r.product?.name ? `on ${r.product.name}` : 'General testimonial'} · {formatDate(r.createdAt)}
                      </p>
                      <p className="mt-3 text-[15px] leading-relaxed text-ink-700">{r.comment}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      {r.status !== 'approved' && (
                        <button onClick={() => setReviewStatus(r, 'approved')} disabled={busy} className="btn-sm inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-white transition hover:bg-emerald-700 disabled:opacity-50">
                          {busy ? <Spinner className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />} Approve
                        </button>
                      )}
                      {r.status !== 'rejected' && (
                        <button onClick={() => setReviewStatus(r, 'rejected')} disabled={busy} className="btn-outline btn-sm">
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                      )}
                      <button onClick={() => setToDelete(r)} aria-label="Delete review" className="btn-ghost !p-2 hover:!bg-red-50 hover:!text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <Pagination pagination={pagination} onPage={setPage} />
        </>
      )}

      <ConfirmDialog open={!!toDelete} busy={deleting} title="Delete review?" message="This review will be permanently removed." onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />

      <Modal open={adding} onClose={() => !saving && setAdding(false)} title="Add testimonial">
        <form onSubmit={addTestimonial} className="space-y-5">
          <div>
            <label htmlFor="t-name" className="field-label">
              Customer name
            </label>
            <input id="t-name" value={form.reviewerName} onChange={(e) => setForm((f) => ({ ...f, reviewerName: e.target.value }))} className="field" autoFocus />
          </div>
          <div>
            <label htmlFor="t-rating" className="field-label">
              Rating
            </label>
            <select id="t-rating" value={form.rating} onChange={(e) => setForm((f) => ({ ...f, rating: Number(e.target.value) }))} className="field">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} star{n > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="t-comment" className="field-label">
              Review
            </label>
            <textarea id="t-comment" rows={4} maxLength={1000} value={form.comment} onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))} className="field" />
          </div>
          <p className="text-xs text-ink-400">Added testimonials are published straight away and appear on the homepage.</p>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setAdding(false)} disabled={saving} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary min-w-28">
              {saving ? <Spinner /> : 'Add'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
