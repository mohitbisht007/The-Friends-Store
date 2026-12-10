'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import api from '@/lib/api';
import useDebounce from '@/hooks/useDebounce';
import ProductImage from '@/components/ui/ProductImage';
import { formatPrice, productUrl } from '@/lib/utils';
import { Spinner } from '@/components/ui/Spinner';

export default function SearchOverlay({ open, onClose }) {
  const router = useRouter();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounced = useDebounce(query.trim(), 300);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setQuery('');
      setResults([]);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (debounced.length < 2) {
      setResults([]);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    api
      .get('/products', { params: { search: debounced, limit: 5 } })
      .then(({ data }) => !cancelled && setResults(data.products))
      .catch(() => !cancelled && setResults([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    onClose();
    router.push(`/shop?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="fixed inset-0 z-[70] animate-fade-in bg-ink/50 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label="Search products">
      <div className="bg-cream-50 shadow-lift" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={submit} className="container-x flex items-center gap-3 py-5">
          <Search className="h-5 w-5 shrink-0 text-ink-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search hampers…"
            className="w-full bg-transparent font-display text-2xl placeholder:text-ink-300 focus:outline-none sm:text-3xl"
            aria-label="Search hampers"
          />
          {loading && <Spinner className="h-5 w-5 text-ink-400" />}
          <button type="button" onClick={onClose} aria-label="Close search" className="btn-ghost !p-2">
            <X className="h-5 w-5" />
          </button>
        </form>

        {debounced.length >= 2 && !loading && (
          <div className="container-x border-t border-ink/5 pb-6 pt-3">
            {results.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-500">No hampers found for “{debounced}”.</p>
            ) : (
              <>
                <ul className="divide-y divide-ink/5">
                  {results.map((p) => (
                    <li key={p._id}>
                      <Link href={productUrl(p)} onClick={onClose} className="flex items-center gap-4 rounded-xl py-3 transition hover:bg-cream-200/60 sm:px-2">
                        <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-cream-200">
                          <ProductImage src={p.images?.[0]} alt="" sizes="60px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-lg">{p.name}</p>
                          <p className="text-xs text-ink-400">{p.category?.name}</p>
                        </div>
                        <span className="text-sm font-medium">{formatPrice(p.price)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <button onClick={submit} className="mt-3 text-sm font-medium text-rose hover:underline">
                  See all results →
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
