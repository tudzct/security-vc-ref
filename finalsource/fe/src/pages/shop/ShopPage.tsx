import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getCatalogFilters, getProducts } from '../../api/catalog';
import type { FilterOptions, ProductCard, ProductQuery, ProductSort, ProductResults } from '../../api/catalog/types';

type ParseResult = { query: ProductQuery; error: string | null };
const DEFAULT_QUERY: ProductQuery = { brand: [], tag: [], sort: 'popular', page: 1 };

function parseInteger(value: string | null, minimum: number, maximum: number): number | undefined {
  if (value === null || !/^\d+$/.test(value)) return undefined;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= minimum && parsed <= maximum ? parsed : undefined;
}

function parseLocation(search: string): ParseResult {
  const params = new URLSearchParams(search);
  const allowed = new Set(['q', 'category', 'brand', 'tag', 'minPrice', 'maxPrice', 'rating', 'sort', 'page']);
  if ([...params.keys()].some((key) => !allowed.has(key))) return { query: DEFAULT_QUERY, error: 'Please correct the highlighted fields.' };
  const scalarKeys = ['q', 'category', 'minPrice', 'maxPrice', 'rating', 'sort', 'page'];
  if (scalarKeys.some((key) => params.getAll(key).length > 1)) return { query: DEFAULT_QUERY, error: 'Please correct the highlighted fields.' };
  const query: ProductQuery = { ...DEFAULT_QUERY };
  const phrase = params.get('q')?.trim();
  if (phrase && Array.from(phrase).length > 100) return { query, error: 'Please correct the highlighted fields.' };
  if (phrase) query.q = phrase;
  const category = params.get('category');
  if (category !== null) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category)) return { query, error: 'Please correct the highlighted fields.' };
    query.category = category;
  }
  for (const key of ['brand', 'tag'] as const) {
    const values = [...new Set(params.getAll(key))];
    if (values.some((value) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) || values.length > 20) {
      return { query, error: 'Please correct the highlighted fields.' };
    }
    query[key] = values;
  }
  const minText = params.get('minPrice');
  const maxText = params.get('maxPrice');
  if (minText !== null) {
    const minPrice = parseInteger(minText, 0, 100_000_000);
    if (minPrice === undefined) return { query, error: 'Please correct the highlighted fields.' };
    query.minPrice = minPrice;
  }
  if (maxText !== null) {
    const maxPrice = parseInteger(maxText, 0, 100_000_000);
    if (maxPrice === undefined) return { query, error: 'Please correct the highlighted fields.' };
    query.maxPrice = maxPrice;
  }
  if (query.minPrice !== undefined && query.maxPrice !== undefined && query.minPrice > query.maxPrice) {
    return { query, error: 'Please correct the highlighted fields.' };
  }
  const rating = params.get('rating');
  if (rating !== null) {
    if (rating !== '5') return { query, error: 'Please correct the highlighted fields.' };
    query.rating = '5';
  }
  const sort = params.get('sort');
  if (sort !== null) {
    if (!['popular', 'price_asc', 'price_desc', 'newest'].includes(sort)) return { query, error: 'Please correct the highlighted fields.' };
    query.sort = sort as ProductSort;
  }
  const pageText = params.get('page');
  if (pageText !== null) {
    const page = parseInteger(pageText, 1, 1_000_000);
    if (page === undefined) return { query, error: 'Please correct the highlighted fields.' };
    query.page = page;
  }
  return { query, error: null };
}

function serializeQuery(query: ProductQuery): string {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.category) params.set('category', query.category);
  [...query.brand].sort().forEach((value) => params.append('brand', value));
  [...query.tag].sort().forEach((value) => params.append('tag', value));
  if (query.minPrice !== undefined) params.set('minPrice', String(query.minPrice));
  if (query.maxPrice !== undefined) params.set('maxPrice', String(query.maxPrice));
  if (query.rating) params.set('rating', query.rating);
  if (query.sort !== 'popular') params.set('sort', query.sort);
  if (query.page !== 1) params.set('page', String(query.page));
  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
}

function moneyText(cents: number): string {
  return `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
}

function parseMoney(text: string): number | undefined {
  const trimmed = text.trim();
  if (!trimmed) return undefined;
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) return Number.NaN;
  const amount = Number(trimmed) * 100;
  return Number.isSafeInteger(amount) && amount <= 100_000_000 ? amount : Number.NaN;
}

function cardName(product: ProductCard): string {
  return product.name;
}

function PriceRange({ options, query, apply, controlsDisabled }: { options: FilterOptions | null; query: ProductQuery; apply: (min?: number, max?: number) => void; controlsDisabled: boolean }) {
  const [draftMin, setDraftMin] = useState(query.minPrice === undefined ? '' : String(query.minPrice / 100));
  const [draftMax, setDraftMax] = useState(query.maxPrice === undefined ? '' : String(query.maxPrice / 100));
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setDraftMin(query.minPrice === undefined ? '' : String(query.minPrice / 100));
    setDraftMax(query.maxPrice === undefined ? '' : String(query.maxPrice / 100));
  }, [query.minPrice, query.maxPrice]);

  const commit = useCallback(() => {
    const min = parseMoney(draftMin);
    const max = parseMoney(draftMax);
    if (Number.isNaN(min) || Number.isNaN(max) || (min !== undefined && max !== undefined && min > max)) {
      setError('Enter a valid range with up to two decimal places.');
      return;
    }
    setError(null);
    apply(min, max);
  }, [apply, draftMax, draftMin]);

  const range = options?.priceRange;
  const low = query.minPrice ?? range?.min ?? 0;
  const high = query.maxPrice ?? range?.max ?? 0;
  const disabled = !range || range.min === range.max;
  const presets: Array<{ label: string; min?: number; max?: number }> = [
    { label: 'All Price' }, { label: 'Under $20', max: 1999 }, { label: '$25 to $100', min: 2500, max: 10000 },
    { label: '$100 to $300', min: 10000, max: 30000 }, { label: '$300 to $500', min: 30000, max: 50000 },
    { label: '$500 to $1,000', min: 50000, max: 100000 }, { label: '$1,000 to $10,000', min: 100000, max: 1000000 },
  ];
  const selected = (min?: number, max?: number) => query.minPrice === min && query.maxPrice === max;
  const commitOnKey = (event: KeyboardEvent<HTMLInputElement>) => { if (event.key === 'Enter') commit(); };

  return <section className="border-b border-[#e4e7e9] py-6">
    <h2 className="mb-5 text-base font-semibold uppercase">Price Range</h2>
    <div className="relative mb-5 h-4">
      <input aria-label="Minimum price slider" type="range" min={range?.min ?? 0} max={range?.max ?? 0} value={Math.min(Math.max(low, range?.min ?? 0), range?.max ?? 0)} disabled={disabled || controlsDisabled} onChange={(event) => setDraftMin(String(Number(event.target.value) / 100))} onPointerUp={commit} onKeyUp={() => commit()} className="absolute inset-0 w-full accent-[#fa8232]" />
      <input aria-label="Maximum price slider" type="range" min={range?.min ?? 0} max={range?.max ?? 0} value={Math.min(Math.max(high, range?.min ?? 0), range?.max ?? 0)} disabled={disabled || controlsDisabled} onChange={(event) => setDraftMax(String(Number(event.target.value) / 100))} onPointerUp={commit} onKeyUp={() => commit()} className="absolute inset-0 w-full accent-[#fa8232]" />
    </div>
    <div className="mb-4 grid grid-cols-2 gap-3">
      <input aria-label="Min price" value={draftMin} placeholder="Min price" inputMode="decimal" onChange={(event) => setDraftMin(event.target.value)} disabled={controlsDisabled} onBlur={commit} onKeyDown={commitOnKey} className="h-10 min-w-0 border border-[#e4e7e9] px-3 text-sm placeholder:text-[#77878f]" />
      <input aria-label="Max price" value={draftMax} placeholder="Max price" inputMode="decimal" onChange={(event) => setDraftMax(event.target.value)} disabled={controlsDisabled} onBlur={commit} onKeyDown={commitOnKey} className="h-10 min-w-0 border border-[#e4e7e9] px-3 text-sm placeholder:text-[#77878f]" />
    </div>
    {error && <p className="mb-3 text-sm text-red-700" role="alert">{error}</p>}
    <div className="space-y-3">
      {presets.map((preset) => <label key={preset.label} className="flex cursor-pointer items-center gap-2 text-sm text-[#475156]">
        <input type="radio" name="price-preset" checked={selected(preset.min, preset.max)} disabled={controlsDisabled} onChange={() => { setError(null); setDraftMin(preset.min === undefined ? '' : String(preset.min / 100)); setDraftMax(preset.max === undefined ? '' : String(preset.max / 100)); apply(preset.min, preset.max); }} className="accent-[#fa8232]" />
        {preset.label}
      </label>)}
    </div>
  </section>;
}

function ProductCardView({ product }: { product: ProductCard }) {
  const [imageFailed, setImageFailed] = useState(false);
  const stars = product.ratingAverage ?? 0;
  return <article className="group relative min-w-0 overflow-hidden rounded-[3px] border border-[#e4e7e9] bg-white p-3 hover:shadow-md">
    {product.badge && <span className="absolute left-3 top-3 z-10 bg-[#fa8232] px-2 py-1 text-[11px] font-semibold uppercase text-white">{product.badge}</span>}
    <div className="mb-3 grid h-[164px] place-items-center bg-white">
      {imageFailed ? <div role="img" aria-label={`${cardName(product)} image unavailable`} className="grid h-full w-full place-items-center bg-[#f2f4f5] text-sm text-[#77878f]">Image unavailable</div> : <img src={product.imageUrl} alt={cardName(product)} onError={() => setImageFailed(true)} className="h-full w-full object-contain" />}
    </div>
    <div className="mb-2 flex items-center gap-1 text-xs" aria-label={product.ratingAverage === null ? 'No reviews' : `${stars.toFixed(1)} out of 5 stars`}>
      <span className="tracking-[1px] text-[#fa8232]" aria-hidden="true">{'★'.repeat(Math.max(0, Math.round(stars)))}{'☆'.repeat(5 - Math.max(0, Math.round(stars)))}</span>
      <span className="text-[#77878f]">({product.reviewCount})</span>
    </div>
    <h3 className="mb-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#191c1f]">{product.name}</h3>
    <div className="flex flex-wrap items-baseline gap-2">
      {product.compareAtPrice !== null && <span className="text-xs text-[#929fa5] line-through">{moneyText(product.compareAtPrice)}</span>}
      <span className="text-base font-semibold text-[#2da5f3]">{moneyText(product.price)}</span>
    </div>
    <div className="mt-3 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
      <button type="button" disabled title="Cart belongs to another use case" className="h-9 flex-1 bg-[#fa8232] text-xs font-semibold text-white disabled:cursor-not-allowed">Add to cart</button>
      <Link to={'/products/' + encodeURIComponent(product.slug)} aria-label={'View details for ' + product.name} className="h-9 flex flex-1 items-center justify-center border border-[#fa8232] text-xs font-semibold text-[#fa8232] hover:bg-[#fff3eb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fa8232]">View details</Link>
    </div>
  </article>;
}

function Pagination({ current, total, onChange }: { current: number; total: number; onChange: (page: number) => void }) {
  if (total === 0) return null;
  const first = Math.max(1, Math.min(current - 2, total - 5));
  const last = Math.min(total, first + 5);
  const pages = Array.from({ length: last - first + 1 }, (_, index) => first + index);
  return <nav aria-label="Product pages" className="mt-10 flex items-center justify-center gap-2">
    <button type="button" aria-label="Previous page" disabled={current <= 1} onClick={() => onChange(current - 1)} className="grid h-10 w-10 place-items-center rounded-full border border-[#fa8232] text-xl text-[#fa8232] disabled:opacity-40">‹</button>
    {pages.map((page) => <button type="button" key={page} aria-current={page === current ? 'page' : undefined} onClick={() => onChange(page)} className={`h-10 min-w-10 rounded-full border px-3 text-sm ${page === current ? 'border-[#fa8232] bg-[#fa8232] text-white' : 'border-[#e4e7e9] text-[#191c1f]'}`}>{String(page).padStart(2, '0')}</button>)}
    <button type="button" aria-label="Next page" disabled={current >= total} onClick={() => onChange(current + 1)} className="grid h-10 w-10 place-items-center rounded-full border border-[#fa8232] text-xl text-[#fa8232] disabled:opacity-40">›</button>
  </nav>;
}

export function ShopPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const parsed = useMemo(() => parseLocation(location.search), [location.search]);
  const query = parsed.query;
  const [options, setOptions] = useState<FilterOptions | null>(null);
  const [optionsError, setOptionsError] = useState(false);
  const [results, setResults] = useState<ProductResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [searchDraft, setSearchDraft] = useState(query.q ?? '');
  const skipNextFetch = useRef<string | null>(null);
  useEffect(() => setSearchDraft(query.q ?? ''), [query.q]);

  const loadOptions = useCallback(() => {
    const controller = new AbortController();
    setOptionsError(false);
    void getCatalogFilters(controller.signal).then(setOptions).catch(() => {
      if (!controller.signal.aborted) setOptionsError(true);
    });
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setOptionsError(false);
    void getCatalogFilters(controller.signal).then(setOptions).catch(() => {
      if (!controller.signal.aborted) setOptionsError(true);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (parsed.error) {
      setQueryError(parsed.error);
      setLoading(false);
      return;
    }
    if (skipNextFetch.current === location.search) {
      skipNextFetch.current = null;
      setQueryError(null);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setQueryError(null);
    void getProducts(query, controller.signal).then((next) => {
      if (controller.signal.aborted) return;
      setResults(next);
      setLoading(false);
      if (next.pagination.page !== query.page) {
        const adjusted = { ...query, page: next.pagination.page };
        const search = serializeQuery(adjusted);
        skipNextFetch.current = search;
        navigate({ pathname: '/shop', search }, { replace: true });
      }
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) {
        const apiMessage = axios.isAxiosError<{ message?: unknown; statusCode?: unknown }>(error)
          ? error.response?.data.message
          : undefined;
        const knownMessages = new Set([
          'Please correct the highlighted fields.',
          'The product catalog is temporarily unavailable. Please try again later.',
          'Unable to complete your request. Please try again later.',
        ]);
        const message = typeof apiMessage === 'string' && knownMessages.has(apiMessage)
          ? apiMessage
          : error instanceof Error && error.message === 'Unexpected catalog response'
            ? 'Unable to load products. Please try again.'
            : 'Unable to connect. Please check your connection and try again.';
        setQueryError(message);
        setLoading(false);
      }
    });
    return () => controller.abort();
  }, [location.search, navigate, parsed.error, query, retryCount]);

  const go = useCallback((next: ProductQuery, replace = false) => {
    navigate({ pathname: '/shop', search: serializeQuery(next) }, { replace });
  }, [navigate]);
  const applyPrice = useCallback((minPrice?: number, maxPrice?: number) => {
    go({ ...query, minPrice, maxPrice, page: 1 });
  }, [go, query]);
  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = searchDraft.trim();
    if (Array.from(q).length > 100) { setQueryError('Search must be 100 characters or fewer.'); return; }
    const next = { ...query, q: q || undefined, page: 1 };
    go(next);
  };
  const toggleValue = (key: 'brand' | 'tag', value: string) => {
    const current = query[key];
    const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
    go({ ...query, [key]: next, page: 1 });
  };
  const removeFilter = (key: 'q' | 'category' | 'price' | 'rating' | 'brand' | 'tag', value?: string) => {
    const next = { ...query, page: 1 };
    if (key === 'q') delete next.q;
    if (key === 'category') delete next.category;
    if (key === 'price') { delete next.minPrice; delete next.maxPrice; }
    if (key === 'rating') delete next.rating;
    if (key === 'brand' && value) next.brand = next.brand.filter((item) => item !== value);
    if (key === 'tag' && value) next.tag = next.tag.filter((item) => item !== value);
    go(next);
  };
  const reset = () => go({ ...DEFAULT_QUERY });
  const selectedChips = [
    ...(query.q ? [{ key: 'q' as const, label: `Search: ${query.q}` }] : []),
    ...(query.category ? [{ key: 'category' as const, label: options?.categories.find((item) => item.slug === query.category)?.name ?? query.category }] : []),
    ...(query.brand.map((slug) => ({ key: 'brand' as const, value: slug, label: options?.brands.find((item) => item.slug === slug)?.name ?? slug }))),
    ...(query.tag.map((slug) => ({ key: 'tag' as const, value: slug, label: options?.tags.find((item) => item.slug === slug)?.name ?? slug }))),
    ...(query.minPrice !== undefined || query.maxPrice !== undefined ? [{ key: 'price' as const, label: `${query.minPrice === undefined ? 'Any' : moneyText(query.minPrice)} - ${query.maxPrice === undefined ? 'Any' : moneyText(query.maxPrice)}` }] : []),
    ...(query.rating ? [{ key: 'rating' as const, label: '5 Star Rating' }] : []),
  ];
  const resultCount = results?.pagination.totalItems ?? 0;

  return <div className="mx-auto max-w-[1320px] px-5 py-10 xl:px-0" data-node-id="391:4117">
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[312px_minmax(0,1fr)]">
      <aside aria-label="Product filters" className="min-w-0">
        <section className="border-b border-[#e4e7e9] pb-6">
          <h2 className="mb-5 text-base font-semibold uppercase">Category</h2>
          {optionsError ? <p className="text-sm text-red-700">Unable to load filters. Retry to browse.</p> : !options ? <p className="text-sm text-[#77878f]">Loading filters…</p> : options.categories.length === 0 ? <p className="text-sm text-[#77878f]">No categories available.</p> : <div className="space-y-3">
            {options.categories.map((item) => <label key={item.slug} className="flex cursor-pointer items-center gap-2 text-sm text-[#475156]">
              <input type="radio" name="category" checked={query.category === item.slug} onChange={() => go({ ...query, category: item.slug, page: 1 })} className="accent-[#fa8232]" />{item.name}
            </label>)}
          </div>}
        </section>

        <PriceRange options={options} query={query} apply={applyPrice} controlsDisabled={!options || optionsError} />

        <section className="border-b border-[#e4e7e9] py-6">
          <h2 className="mb-5 text-base font-semibold uppercase">Popular Brands</h2>
          {options?.brands.length ? <div className="grid grid-cols-2 gap-x-2 gap-y-3">{options.brands.map((item) => <label key={item.slug} className="flex cursor-pointer items-center gap-2 text-sm text-[#475156]">
            <input type="checkbox" checked={query.brand.includes(item.slug)} onChange={() => toggleValue('brand', item.slug)} className="accent-[#fa8232]" />{item.name}
          </label>)}</div> : <p className="text-sm text-[#77878f]">No brands available.</p>}
        </section>

        <section className="py-6">
          <h2 className="mb-5 text-base font-semibold uppercase">Popular Tag</h2>
          {options?.tags.length ? <div className="flex flex-wrap gap-2">{options.tags.map((item) => <button type="button" key={item.slug} aria-pressed={query.tag.includes(item.slug)} onClick={() => toggleValue('tag', item.slug)} className={`border px-3 py-1.5 text-sm ${query.tag.includes(item.slug) ? 'border-[#fa8232] bg-[#fff3eb] text-[#fa8232]' : 'border-[#e4e7e9] text-[#191c1f]'}`}>{item.name}</button>)}</div> : <p className="text-sm text-[#77878f]">No tags available.</p>}
        </section>
        <aside className="rounded border border-[#fa8232]/30 bg-[#fff8f3] p-5 text-center">
          <p className="text-xs uppercase tracking-widest text-[#77878f]">Featured</p>
          <p className="mt-2 text-xl font-semibold">Technology for your day</p>
          <p className="mt-2 text-sm text-[#5f6c72]">Product actions are available in their owning use cases.</p>
          <button type="button" disabled title="Cart belongs to another use case" className="mt-4 h-10 w-full bg-[#fa8232] text-sm font-semibold text-white disabled:cursor-not-allowed">Add to cart</button>
          <button type="button" disabled title="Product details belong to another use case" className="mt-2 h-10 w-full border border-[#fa8232] bg-white text-sm font-semibold text-[#fa8232] disabled:cursor-not-allowed">View details</button>
        </aside>
      </aside>

      <main className="min-w-0">
        <div className="mb-4 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <form onSubmit={submitSearch} className="flex h-11 w-full max-w-[424px] border border-[#e4e7e9]">
            <label className="sr-only" htmlFor="shop-search">Search for anything</label>
            <input id="shop-search" disabled={!options || optionsError} value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="Search for anything..." className="min-w-0 flex-1 px-4 text-sm outline-none" />
            <button type="submit" aria-label="Submit search" disabled={!options || optionsError} className="w-12 text-xl disabled:opacity-40">⌕</button>
          </form>
          <label className="flex items-center justify-end gap-3 text-sm text-[#5f6c72]">Sort by:
            <select aria-label="Sort products" disabled={!options || optionsError} value={query.sort} onChange={(event) => go({ ...query, sort: event.target.value as ProductSort, page: 1 })} className="h-11 w-[180px] border border-[#e4e7e9] bg-white px-3 text-sm text-[#475156]">
              <option value="popular">Most Popular</option><option value="price_asc">Price: Low to High</option><option value="price_desc">Price: High to Low</option><option value="newest">Newest</option>
            </select>
          </label>
        </div>

        <section className="mb-6 flex min-h-11 flex-wrap items-center justify-between gap-3 bg-[#f2f4f5] px-4 py-3" aria-label="Active filters and results">
          <div className="flex flex-wrap items-center gap-2 text-sm"><span className="text-[#5f6c72]">Active Filters:</span>
            {selectedChips.map((chip) => <span key={`${chip.key}-${'value' in chip ? chip.value : chip.label}`} className="inline-flex items-center gap-1 bg-white px-2 py-1">
              {chip.label}<button type="button" onClick={() => removeFilter(chip.key, 'value' in chip ? chip.value : undefined)} aria-label={`Remove ${chip.label}`} className="text-[#77878f]">×</button>
            </span>)}
            {selectedChips.length === 0 && <span className="text-[#77878f]">None</span>}
          </div>
          <p aria-live="polite" className="text-sm"><strong>{resultCount.toLocaleString('en-US')}</strong> Results found.</p>
        </section>

        {queryError && <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <span>{queryError}</span><div className="flex gap-3"><button type="button" onClick={() => setRetryCount((value) => value + 1)} className="font-semibold underline">Retry</button><button type="button" onClick={reset} className="font-semibold underline">Reset filters</button></div>
        </div>}
        {optionsError && <div role="alert" className="mb-5 border border-red-200 bg-red-50 p-4 text-sm text-red-800">Unable to load filter options. <button type="button" onClick={loadOptions} className="font-semibold underline">Retry</button></div>}
        {loading && <p role="status" className="mb-4 text-sm text-[#5f6c72]">Loading products…</p>}
        {results && resultCount === 0 && !loading && !parsed.error && <section className="grid min-h-64 place-items-center text-center">
          <div><h2 className="text-lg font-semibold">No products match your search. Try changing your filters.</h2><button type="button" onClick={reset} className="mt-4 font-semibold text-[#fa8232] underline">Reset filters</button></div>
        </section>}
        {results && results.items.length > 0 && <>
          {(loading || queryError) && <p className="mb-3 text-xs text-[#77878f]">Showing previous results; the displayed count belongs to that earlier query.</p>}
          <section aria-label="Product results" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {results.items.map((product) => <ProductCardView key={product.id} product={product} />)}
          </section>
          <Pagination current={results.pagination.page} total={results.pagination.totalPages} onChange={(page) => go({ ...query, page })} />
        </>}
      </main>
    </div>
  </div>;
}
