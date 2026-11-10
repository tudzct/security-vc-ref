import { useCallback, useEffect, useMemo, useRef, useState, type FocusEvent, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loadCatalogFilters, loadProducts, toSafeCatalogError, type CatalogFilters, type ProductQuery, type ProductResults, type ProductSort } from '../api/catalog';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';

const defaults: ProductQuery = { brand: [], tag: [], sort: 'popular', page: 1 };
const knownKeys = new Set(['q','category','brand','tag','minPrice','maxPrice','rating','sort','page']);
const scalarKeys = ['q','category','minPrice','maxPrice','rating','sort','page'] as const;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
interface PricePreset { readonly label: string; readonly minPrice?: number; readonly maxPrice?: number }
const pricePresets: readonly PricePreset[] = [
  { label: 'All Price' }, { label: 'Under $20', maxPrice: 1999 }, { label: '$25 to $100', minPrice: 2500, maxPrice: 10000 },
  { label: '$100 to $300', minPrice: 10000, maxPrice: 30000 }, { label: '$300 to $500', minPrice: 30000, maxPrice: 50000 },
  { label: '$500 to $1,000', minPrice: 50000, maxPrice: 100000 }, { label: '$1,000 to $10,000', minPrice: 100000, maxPrice: 1000000 },
];

function parseUrl(search: string): { query: ProductQuery; error: string } {
  const params = new URLSearchParams(search);
  for (const key of params.keys()) if (!knownKeys.has(key)) return { query: defaults, error: 'Please correct the highlighted fields.' };
  for (const key of scalarKeys) if (params.getAll(key).length > 1) return { query: defaults, error: 'Please correct the highlighted fields.' };
  const q = params.get('q')?.trim();
  const category = params.get('category') ?? undefined;
  const brand = [...new Set(params.getAll('brand'))];
  const tag = [...new Set(params.getAll('tag'))];
  const numberValue = (key: string): number | undefined => { const raw = params.get(key); return raw === null ? undefined : Number(raw); };
  const minPrice = numberValue('minPrice'); const maxPrice = numberValue('maxPrice'); const page = numberValue('page') ?? 1;
  const sort = (params.get('sort') ?? 'popular') as ProductSort; const ratingRaw = params.get('rating');
  const invalid = (q !== undefined && Array.from(q).length > 100) || (category !== undefined && !slugPattern.test(category)) || brand.length > 20 || tag.length > 20 ||
    [...brand, ...tag].some((value) => !slugPattern.test(value)) || [minPrice, maxPrice].some((value) => value !== undefined && (!Number.isSafeInteger(value) || value < 0 || value > 100000000)) ||
    (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) || !['popular','price_asc','price_desc','newest'].includes(sort) || !Number.isInteger(page) || page < 1 || page > 1000000 || (ratingRaw !== null && ratingRaw !== '5');
  if (invalid) return { query: defaults, error: 'Please correct the highlighted fields.' };
  return { query: { ...(q ? { q } : {}), ...(category ? { category } : {}), brand, tag, ...(minPrice !== undefined ? { minPrice } : {}), ...(maxPrice !== undefined ? { maxPrice } : {}), ...(ratingRaw === '5' ? { rating: 5 as const } : {}), sort, page }, error: '' };
}

function queryString(query: ProductQuery): string {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q); if (query.category) params.set('category', query.category);
  query.brand.forEach((value) => params.append('brand', value)); query.tag.forEach((value) => params.append('tag', value));
  if (query.minPrice !== undefined) params.set('minPrice', String(query.minPrice)); if (query.maxPrice !== undefined) params.set('maxPrice', String(query.maxPrice));
  if (query.rating) params.set('rating', '5'); if (query.sort !== 'popular') params.set('sort', query.sort); if (query.page !== 1) params.set('page', String(query.page));
  const value = params.toString(); return value ? `?${value}` : '';
}

const dollars = (cents: number): string => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);
const inputDollars = (cents?: number): string => cents === undefined ? '' : (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2);

export function ShopPage() {
  const location = useLocation(); const navigate = useNavigate();
  const parsed = useMemo(() => parseUrl(location.search), [location.search]);
  const query = parsed.query;
  const [filters, setFilters] = useState<CatalogFilters | null>(null); const [filterError, setFilterError] = useState(''); const [filterRetry, setFilterRetry] = useState(0);
  const [results, setResults] = useState<ProductResults | null>(null); const [resultError, setResultError] = useState(''); const [loading, setLoading] = useState(false); const [retry, setRetry] = useState(0);
  const [localSearch, setLocalSearch] = useState(query.q ?? ''); const [headerSearch, setHeaderSearch] = useState('');
  const [minDraft, setMinDraft] = useState(inputDollars(query.minPrice)); const [maxDraft, setMaxDraft] = useState(inputDollars(query.maxPrice)); const [priceError, setPriceError] = useState('');
  const latestRequest = useRef(0);

  useEffect(() => { setLocalSearch(query.q ?? ''); setMinDraft(inputDollars(query.minPrice)); setMaxDraft(inputDollars(query.maxPrice)); setPriceError(''); }, [location.search]);
  useEffect(() => {
    const controller = new AbortController(); setFilterError('');
    void loadCatalogFilters(controller.signal).then((response) => setFilters(response.data)).catch((error: unknown) => { const safe = toSafeCatalogError(error); if (safe.code !== 'CANCELLED') setFilterError(safe.message); });
    return () => controller.abort();
  }, [filterRetry]);
  useEffect(() => {
    if (parsed.error) { setResultError(parsed.error); setResults(null); setLoading(false); return; }
    const controller = new AbortController(); const requestId = ++latestRequest.current; setLoading(true); setResultError('');
    void loadProducts(query, controller.signal).then((response) => {
      if (requestId !== latestRequest.current) return;
      setResults(response.data);
      if (response.data.pagination.page !== query.page) navigate({ pathname: '/shop', search: queryString({ ...query, page: response.data.pagination.page }) }, { replace: true });
    }).catch((error: unknown) => { const safe = toSafeCatalogError(error); if (requestId === latestRequest.current && safe.code !== 'CANCELLED') setResultError(safe.message); }).finally(() => { if (requestId === latestRequest.current) setLoading(false); });
    return () => controller.abort();
  }, [location.search, navigate, retry]);

  const apply = useCallback((changes: Partial<ProductQuery>, replace = false) => {
    const next = { ...query, ...changes }; navigate({ pathname: '/shop', search: queryString(next) }, { replace });
  }, [navigate, query]);
  const applyCriterion = (changes: Partial<ProductQuery>) => apply({ ...changes, page: 1 });
  const toggleList = (key: 'brand' | 'tag', value: string) => applyCriterion({ [key]: query[key].includes(value) ? query[key].filter((item) => item !== value) : [...query[key], value] });
  const submitLocal = (event: FormEvent) => { event.preventDefault(); applyCriterion({ q: localSearch.trim() || undefined }); };
  const submitHeader = (event: FormEvent) => { event.preventDefault(); const q = headerSearch.trim(); navigate({ pathname: '/shop', search: q ? `?q=${encodeURIComponent(q)}` : '' }); };
  const parsePrice = (value: string): number | undefined | null => { const trimmed = value.trim(); if (!trimmed) return undefined; if (!/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(trimmed)) return null; const cents = Number(trimmed) * 100; return Number.isSafeInteger(cents) && cents <= 100000000 ? cents : null; };
  const commitPrice = () => { const minPrice = parsePrice(minDraft); const maxPrice = parsePrice(maxDraft); if (minPrice === null || maxPrice === null || (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice)) { setPriceError('Enter valid prices with up to two decimal places; minimum cannot exceed maximum.'); return; } setPriceError(''); applyCriterion({ minPrice, maxPrice }); };
  const priceBlur = (event: FocusEvent<HTMLDivElement>) => { if (!event.currentTarget.contains(event.relatedTarget)) commitPrice(); };
  const commitOnEnter = (event: KeyboardEvent<HTMLInputElement>) => { if (event.key === 'Enter') { event.preventDefault(); commitPrice(); } };

  const chips = [
    ...(query.q ? [{ key: 'q', label: query.q, remove: () => applyCriterion({ q: undefined }) }] : []),
    ...(query.category ? [{ key: 'category', label: filters?.categories.find((item) => item.slug === query.category)?.name ?? query.category, remove: () => applyCriterion({ category: undefined }) }] : []),
    ...query.brand.map((slug) => ({ key: `brand-${slug}`, label: filters?.brands.find((item) => item.slug === slug)?.name ?? slug, remove: () => toggleList('brand', slug) })),
    ...query.tag.map((slug) => ({ key: `tag-${slug}`, label: filters?.tags.find((item) => item.slug === slug)?.name ?? slug, remove: () => toggleList('tag', slug) })),
    ...(query.minPrice !== undefined || query.maxPrice !== undefined ? [{ key: 'price', label: `${query.minPrice === undefined ? 'Any' : dollars(query.minPrice)} – ${query.maxPrice === undefined ? 'Any' : dollars(query.maxPrice)}`, remove: () => applyCriterion({ minPrice: undefined, maxPrice: undefined }) }] : []),
    ...(query.rating === 5 ? [{ key: 'rating', label: '5 Star Rating', remove: () => applyCriterion({ rating: undefined }) }] : []),
  ];
  const pageButtons = useMemo(() => { const total = results?.pagination.totalPages ?? 0; if (!total) return []; const start = Math.max(1, Math.min(query.page - 2, Math.max(1, total - 5))); return Array.from({ length: Math.min(6, total) }, (_, index) => start + index); }, [query.page, results]);
  const selectedPreset = pricePresets.findIndex((preset) => preset.minPrice === query.minPrice && preset.maxPrice === query.maxPrice);
  const sliderMin = filters?.priceRange?.min ?? 0; const sliderMax = filters?.priceRange?.max ?? 0;

  return (
    <CliconAuthLayout trail={['Home','Shop','Shop Grid', query.category ? filters?.categories.find((item) => item.slug === query.category)?.name ?? query.category : 'All Products']} mainClassName="shop-main" headerSearch={{ value: headerSearch, onChange: setHeaderSearch, onSubmit: submitHeader }}>
      <div className="shop-shell">
        <aside className="shop-sidebar" aria-label="Product filters">
          {filterError ? <div className="shop-state"><p>{filterError}</p><button type="button" onClick={() => setFilterRetry((value) => value + 1)}>Retry filter options</button></div> : !filters ? <div className="shop-state" role="status">Loading filters…</div> : <>
            <FilterSection title="CATEGORY">{filters.categories.map((item) => <label className="filter-choice" key={item.slug}><input type="radio" name="category" checked={query.category === item.slug} onChange={() => applyCriterion({ category: item.slug })} /><span>{item.name}</span></label>)}</FilterSection>
            <FilterSection title="PRICE RANGE"><div className="range-track" aria-label="Price range sliders"><input type="range" min={sliderMin} max={sliderMax || 1} value={Math.min(query.minPrice ?? sliderMin, sliderMax || 1)} disabled={!filters.priceRange || sliderMin === sliderMax} onChange={(event) => setMinDraft(inputDollars(Number(event.target.value)))} onMouseUp={commitPrice} onKeyUp={commitPrice} aria-label="Minimum price" /><input type="range" min={sliderMin} max={sliderMax || 1} value={Math.max(query.maxPrice ?? sliderMax, sliderMin)} disabled={!filters.priceRange || sliderMin === sliderMax} onChange={(event) => setMaxDraft(inputDollars(Number(event.target.value)))} onMouseUp={commitPrice} onKeyUp={commitPrice} aria-label="Maximum price" /></div><div className="price-inputs" onBlur={priceBlur}><input value={minDraft} onChange={(event) => setMinDraft(event.target.value)} onKeyDown={commitOnEnter} inputMode="decimal" placeholder="Min price" aria-invalid={Boolean(priceError)} /><input value={maxDraft} onChange={(event) => setMaxDraft(event.target.value)} onKeyDown={commitOnEnter} inputMode="decimal" placeholder="Max price" aria-invalid={Boolean(priceError)} /></div>{priceError && <p className="shop-field-error">{priceError}</p>}{pricePresets.map((preset, index) => <label className="filter-choice" key={preset.label}><input type="radio" name="pricePreset" checked={selectedPreset === index} onChange={() => applyCriterion({ minPrice: preset.minPrice, maxPrice: preset.maxPrice })} /><span>{preset.label}</span></label>)}</FilterSection>
            <FilterSection title="POPULAR BRANDS"><div className="brand-grid">{filters.brands.map((item) => <label className="filter-choice" key={item.slug}><input type="checkbox" checked={query.brand.includes(item.slug)} onChange={() => toggleList('brand', item.slug)} /><span>{item.name}</span></label>)}</div></FilterSection>
            <FilterSection title="POPULAR TAG"><div className="filter-tags">{filters.tags.map((item) => <button type="button" key={item.slug} className={query.tag.includes(item.slug) ? 'selected' : ''} onClick={() => toggleList('tag', item.slug)}>{item.name}</button>)}</div></FilterSection>
            <div className="shop-banner"><img src="/images/products/raw-009.png" alt="Apple Watch Series 7" /><strong>WATCH</strong><span>Heavy on Features.<br />Light on Price.</span><small>Only for: <b>$299 USD</b></small><button type="button" disabled title="Cart belongs to a separate use case">🛒 ADD TO CART</button><button type="button" disabled title="Product details belong to a separate use case">VIEW DETAILS →</button></div>
          </>}
        </aside>
        <section className="shop-results" aria-label="Product results">
          <div className="shop-toolbar"><form onSubmit={submitLocal}><input value={localSearch} onChange={(event) => setLocalSearch(event.target.value)} placeholder="Search for anything..." maxLength={100} aria-label="Search products" /><button type="submit" aria-label="Submit product search">⌕</button></form><label>Sort by:<select value={query.sort} onChange={(event) => applyCriterion({ sort: event.target.value as ProductSort })}><option value="popular">Most Popular</option><option value="price_asc">Price: Low to High</option><option value="price_desc">Price: High to Low</option><option value="newest">Newest</option></select></label></div>
          <div className="active-filter-bar"><div><span>Active Filters:</span>{chips.map((chip) => <button type="button" key={chip.key} onClick={chip.remove} aria-label={`Remove ${chip.label} filter`}>{chip.label} ×</button>)}</div><strong aria-live="polite">{results?.pagination.totalItems.toLocaleString() ?? 0} <span>Results found.</span></strong></div>
          {parsed.error || resultError ? <div className="results-state error" role="alert"><p>{parsed.error || resultError}</p><div><button type="button" onClick={() => navigate('/shop')}>Reset filters</button>{!parsed.error && <button type="button" onClick={() => setRetry((value) => value + 1)}>Retry</button>}</div></div> : loading && !results ? <div className="results-state" role="status">Loading products…</div> : results?.items.length === 0 ? <div className="results-state"><p>No products match your search. Try changing your filters.</p><button type="button" onClick={() => navigate('/shop')}>Reset filters</button></div> : <>
            {loading && <div className="previous-results" role="status">Loading updated results… Previous results are shown below.</div>}
            <div className="product-grid">{results?.items.map((product) => <article className="product-card" key={product.id}>{product.badge && <span className={`product-badge ${product.badge.toLowerCase().replace(/\s+/g, '-')}`}>{product.badge}</span>}<Link to={`/products/${encodeURIComponent(product.slug)}`} aria-label={`View ${product.name}`}><img src={product.imageUrl} alt={product.name} onError={(event) => { event.currentTarget.src = '/images/products/raw-002.png'; event.currentTarget.alt = `${product.name} image unavailable`; }} /></Link><div className="rating" aria-label={`${product.ratingAverage ?? 0} out of 5 stars`}>{'★'.repeat(Math.round(product.ratingAverage ?? 0))}<span>{'☆'.repeat(5 - Math.round(product.ratingAverage ?? 0))}</span> <small>({product.reviewCount})</small></div><h2 title={product.name}><Link to={`/products/${encodeURIComponent(product.slug)}`}>{product.name}</Link></h2><p>{product.compareAtPrice && <del>{dollars(product.compareAtPrice)}</del>}<strong>{dollars(product.price)}</strong></p></article>)}</div>
            {pageButtons.length > 0 && <nav className="shop-pagination" aria-label="Product pages"><button type="button" disabled={loading || query.page <= 1} onClick={() => apply({ page: query.page - 1 })} aria-label="Previous page">←</button>{pageButtons.map((page) => <button type="button" key={page} disabled={loading} className={page === query.page ? 'active' : ''} onClick={() => apply({ page })} aria-label={`Page ${page}`}>{String(page).padStart(2,'0')}</button>)}<button type="button" disabled={loading || query.page >= (results?.pagination.totalPages ?? 0)} onClick={() => apply({ page: query.page + 1 })} aria-label="Next page">→</button></nav>}
          </>}
        </section>
      </div>
    </CliconAuthLayout>
  );
}

function FilterSection({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return <section className="filter-section"><h2>{title}</h2>{children}</section>;
}
