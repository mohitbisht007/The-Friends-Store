'use client';

import { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { Spinner } from '@/components/ui/Spinner';

export function PageHeader({ title, text, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        {text && <p className="mt-1 text-ink-500">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide = false }) {
  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 animate-fade-in bg-ink/50 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative max-h-[92vh] w-full animate-fade-up overflow-y-auto rounded-t-3xl bg-cream-50 p-6 shadow-lift sm:rounded-3xl sm:p-8 ${wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'}`}>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-3xl">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="btn-ghost !p-2">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', busy, onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={busy ? () => {} : onCancel} title={title}>
      <div className="flex gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <p className="pt-1.5 text-[15px] leading-relaxed text-ink-700">{message}</p>
      </div>
      <div className="mt-8 flex justify-end gap-3">
        <button onClick={onCancel} disabled={busy} className="btn-outline">
          Cancel
        </button>
        <button onClick={onConfirm} disabled={busy} className="btn-danger min-w-28">
          {busy ? <Spinner /> : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages, total } = pagination;
  return (
    <div className="mt-6 flex items-center justify-between text-sm text-ink-500">
      <span>
        Page {page} of {pages} · {total} total
      </span>
      <div className="flex gap-2">
        <button onClick={() => onPage(page - 1)} disabled={page <= 1} className="btn-outline btn-sm" aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button onClick={() => onPage(page + 1)} disabled={page >= pages} className="btn-outline btn-sm" aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function TableCard({ children }) {
  return <div className="overflow-x-auto rounded-3xl border border-ink/5 bg-white shadow-soft">{children}</div>;
}

export const th = 'whitespace-nowrap px-5 py-3.5 text-left text-[11px] font-medium uppercase tracking-[0.18em] text-ink-400';
export const td = 'px-5 py-4 align-middle text-sm';

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-3 rounded-3xl border border-ink/5 bg-white p-5 shadow-soft">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton h-14 rounded-2xl" />
      ))}
    </div>
  );
}
