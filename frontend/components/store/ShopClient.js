'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X, PackageSearch } from 'lucide-react';
import api from '@/lib/api';
import useDebounce from '@/hooks/useDebounce';
import ProductCard, { ProductCardSkeleton } from './ProductCard';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 9;
const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];

export default function ShopClient({ categories = [] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  // The URL is the single source of truth, so filters can be shared / bookmarked / used with the back button.
  const filters = useMemo(
    () => ({
      category: params.get('category') || '',
      search: params.get('search') || '',
      minPrice: params.get('minPrice') || '',
      maxPrice: params.get('maxPrice') || '',
      sort: SORTS.some((s) => s.value === params.get('sort')) ? params.get('sort') : 'newest',
    }),
    [params]
  );

  const [searchText, setSearchText] = useState(filters.search);
  const [minText, setMinText] = useState(filters.minPrice);
  const [maxText, setMaxText] = useState(filters.maxPrice);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const requestId = useRef(0);

  const update = useCallback(
    (patch) => {
      const next = new URLSearchParams(params.toString());
      Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router]
  );

  // keep inputs in sync when the URL changes from elsewhere (header search, back button, "clear")
  useEffect(() => {
    setSearchText(filters.search);
    setMinText(filters.minPrice);
    setMaxText(filters.maxPrice);
  }, [filters.search, filters.minPrice, filters.maxPrice]);

  // search-as-you-type
  const debouncedSearch = useDebounce(searchText.trim(), 450);
  useEffect(() => {
    if (debouncedSearch !== filters.search) update({ search: debouncedSearch });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const fetchPage = useCallback(
    async (page, append) => {
      const id = ++requestId.current;
      append ? setLoadingMore(true) : setLoading(true);
      setError(false);
      try {
        const { data } = await api.get('/products', {
          params: {
            page,
            limit: PAGE_SIZE,
            sort: filters.sort,
            category: filters.category || undefined,
            search: filters.search || undefined,
            minPrice: filters.minPrice || undefined,
            maxPrice: filters.maxPrice || undefined,
          },
        });
        if (id !== requestId.current) return; // a newer request replaced this one
        setProducts((prev) => (append ? [...prev, ...data.products] : data.products));
        setPagination(data.pagination);
      } catch (_) {
        if (id === requestId.current) setError(true);
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [filters]
  );

  useEffect(() => {
    fetchPage(1, false);
  }, [fetchPage]);

  const applyPrice = (e) => {
    e?.preventDefault();
    let min = minText.trim();
    let max = maxText.trim();
    if (min && max && Number(min) > Number(max)) [min, max] = [max, min];
    update({ minPrice: min, maxPrice: max });
    setFiltersOpen(false);
  };

  const hasFilters = Boolean(filters.category || filters.search || filters.minPrice || filters.maxPrice);
  const clearAll = () => {
    setSearchText('');
    router.replace(pathname, { scroll: false });
  };
  const activeCategory = categories.find((c) => c.slug === filters.category);

  const FilterPanel = (
    <div className="space-y-8">
      <div>
        <h3 className="mb-3 font-sans text-xs font-medium uppercase tracking-[0.22em] text-ink-400">Category</h3>
        <ul className="space-y-1">
          <li>
            <button onClick={() => update({ category: '' })} className={cn('w-full rounded-xl px-3 py-2 text-left text-[15px] transition', !filters.category ? 'bg-ink text-cream-50' : 'hover:bg-cream-200')}>
              All hampers
            </button>
          </li>
          {categories.map((c) => (
            <li key={c._id}>
              <button
                onClick={() => {
                  update({ category: c.slug });
                  setFiltersOpen(false);
                }}
                className={cn('flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[15px] transition', filters.category === c.slug ? 'bg-ink text-cream-50' : 'hover:bg-cream-200')}
              >
                <span>{c.name}</span>
                <span className={cn('text-xs', filters.category === c.slug ? 'text-cream-50/70' : 'text-ink-300')}>{c.productCount}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={applyPrice}>
        <h3 className="mb-3 font-sans text-xs font-medium uppercase tracking-[0.22em] text-ink-400">Price (₹)</h3>
        <div className="flex items-center gap-2">
          <input type="number" min="0" inputMode="numeric" value={minText} onChange={(e) => setMinText(e.target.value)} placeholder="Min" aria-label="Minimum price" className="field !px-3 !py-2.5" />
          <span className="text-ink-300">–</span>
          <input type="number" min="0" inputMode="numeric" value={maxText} onChange={(e) => setMaxText(e.target.value)} placeholder="Max" aria-label="Maximum price" className="field !px-3 !py-2.5" />
        </div>
        <button type="submit" className="btn-outline btn-sm mt-3 w-full">
          Apply price
        </button>
      </form>
    </div>
  );

  return (
    <div className="container-x pb-20">
      {/* toolbar */}
      <div className="flex flex-col gap-3 border-y border-ink/10 py-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search hampers by name…" aria-label="Search products" className="field !rounded-full !pl-11" />
          {searchText && (
            <button onClick={() => setSearchText('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-400 hover:text-ink">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex gap-3">
          <button onClick={() => setFiltersOpen(true)} className="btn-outline flex-1 lg:hidden">
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
          <label className="flex flex-1 items-center gap-2 sm:flex-none">
            <span className="sr-only">Sort by</span>
            <select value={filters.sort} onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })} className="field !w-full !rounded-full !py-2.5 sm:!w-56">
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[250px_1fr] lg:gap-14">
        <aside className="hidden lg:block">
          <div className="sticky top-28">{FilterPanel}</div>
        </aside>

        <div>
          <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-ink-500">
            {!loading && !error && (
              <span>
                {pagination.total} {pagination.total === 1 ? 'hamper' : 'hampers'}
                {activeCategory ? ` in ${activeCategory.name}` : ''}
              </span>
            )}
            {hasFilters && (
              <button onClick={clearAll} className="ml-2 inline-flex items-center gap-1 rounded-full bg-blush-100 px-3 py-1 text-xs font-medium text-rose hover:bg-blush-200">
                <X className="h-3 w-3" /> Clear filters
              </button>
            )}
          </div>

          {error ? (
            <ErrorState onRetry={() => fetchPage(1, false)} />
          ) : loading ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No hampers found"
              text="Nothing matches those filters just yet. Try a different search, widen the price range – or tell us what you have in mind and we will make it."
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  {hasFilters && (
                    <button onClick={clearAll} className="btn-primary">
                      Clear filters
                    </button>
                  )}
                  <a href="/contact" className="btn-outline">
                    Request a custom hamper
                  </a>
                </div>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((p, i) => (
                  <ProductCard key={p._id} product={p} priority={i < 3} />
                ))}
              </div>
              {pagination.page < pagination.pages && (
                <div className="mt-14 text-center">
                  <button onClick={() => fetchPage(pagination.page + 1, true)} disabled={loadingMore} className="btn-outline min-w-44">
                    {loadingMore ? <Spinner /> : 'Load more'}
                  </button>
                  <p className="mt-3 text-xs text-ink-400">
                    Showing {products.length} of {pagination.total}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* mobile filters sheet */}
      {filtersOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 animate-fade-in bg-ink/50 backdrop-blur-sm" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] animate-fade-up overflow-y-auto rounded-t-3xl bg-cream-50 p-6 shadow-lift">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-3xl">Filters</h2>
              <button onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="btn-ghost !p-2">
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}
