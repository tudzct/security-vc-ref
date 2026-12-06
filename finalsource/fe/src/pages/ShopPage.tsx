import { AxiosError } from 'axios';
import { type FocusEvent, type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getCatalogFilters, getCatalogProducts, type CatalogFilterOptions, type CatalogOption, type CatalogProduct, type CatalogQuery, type CatalogResults } from '../api/catalog';
import './shop.css';

const DEFAULT_SORT: CatalogQuery['sort'] = 'popular';
const PRICE_PRESETS = [
  { label: 'All Price', min: undefined, max: undefined },
  { label: 'Under $20', min: undefined, max: '1999' },
  { label: '$25 to $100', min: '2500', max: '10000' },
  { label: '$100 to $300', min: '10000', max: '30000' },
  { label: '$300 to $500', min: '30000', max: '50000' },
  { label: '$500 to $1,000', min: '50000', max: '100000' },
  { label: '$1,000 to $10,000', min: '100000', max: '1000000' },
];

interface ParsedQuery {
  query: CatalogQuery;
  error: string | null;
}

function parseAppliedQuery(search: string): ParsedQuery {
  const params = new URLSearchParams(search);
  const allowed = new Set(['q', 'category', 'brand', 'tag', 'minPrice', 'maxPrice', 'rating', 'sort', 'page']);
  for (const key of params.keys()) {
    if (!allowed.has(key)) return { query: emptyQuery(), error: 'This URL contains unsupported filters.' };
  }
  const scalarKeys = ['q', 'category', 'minPrice', 'maxPrice', 'rating', 'sort', 'page'];
  if (scalarKeys.some((key) => params.getAll(key).length > 1)) {
    return { query: emptyQuery(), error: 'This URL repeats a filter that can only appear once.' };
  }
  const q = params.get('q')?.trim() ?? '';
  const category = params.get('category') ?? undefined;
  const minPrice = params.get('minPrice') ?? undefined;
  const maxPrice = params.get('maxPrice') ?? undefined;
  const rating = params.get('rating') ?? undefined;
  const sortValue = params.get('sort') ?? DEFAULT_SORT;
  const pageValue = params.get('page') ?? '1';
  const validPrice = (value: string | undefined) => value === undefined || /^(0|[1-9]\d*)$/.test(value) && Number(value) <= 100_000_000;
  if (Array.from(q).length > 100) return { query: emptyQuery(), error: 'Search phrases must be 100 characters or fewer.' };
  if (!validPrice(minPrice) || !validPrice(maxPrice)) return { query: emptyQuery(), error: 'Enter a valid price range.' };
  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) return { query: emptyQuery(), error: 'Minimum price must not exceed maximum price.' };
  if (rating !== undefined && rating !== '5') return { query: emptyQuery(), error: 'This URL contains an unsupported rating filter.' };
  if (!['popular', 'price_asc', 'price_desc', 'newest'].includes(sortValue)) return { query: emptyQuery(), error: 'This URL contains an unsupported sort order.' };
  if (!/^[1-9]\d*$/.test(pageValue) || Number(pageValue) > 1_000_000) return { query: emptyQuery(), error: 'Enter a valid result page.' };
  const brands = [...new Set(params.getAll('brand'))];
  const tags = [...new Set(params.getAll('tag'))];
  const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  if ([...brands, ...tags, ...(category ? [category] : [])].some((slug) => !slugPattern.test(slug))) {
    return { query: emptyQuery(), error: 'One or more filter values are invalid.' };
  }
  if (brands.length > 20 || tags.length > 20) return { query: emptyQuery(), error: 'Select no more than 20 brands or tags.' };
  return {
    query: {
      q: q || undefined,
      category: category || undefined,
      brand: brands,
      tag: tags,
      minPrice,
      maxPrice,
      rating: rating as '5' | undefined,
      sort: sortValue as CatalogQuery['sort'],
      page: Number(pageValue),
    },
    error: null,
  };
}

function emptyQuery(): CatalogQuery {
  return { brand: [], tag: [], sort: DEFAULT_SORT, page: 1 };
}

function queryToSearch(query: CatalogQuery): string {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.category) params.set('category', query.category);
  query.brand.forEach((slug) => params.append('brand', slug));
  query.tag.forEach((slug) => params.append('tag', slug));
  if (query.minPrice) params.set('minPrice', query.minPrice);
  if (query.maxPrice) params.set('maxPrice', query.maxPrice);
  if (query.rating) params.set('rating', query.rating);
  if (query.sort !== DEFAULT_SORT) params.set('sort', query.sort);
  if (query.page !== 1) params.set('page', String(query.page));
  return params.toString();
}

function optionName(options: CatalogOption[] | undefined, slug: string | undefined): string | undefined {
  return slug ? options?.find((option) => option.slug === slug)?.name ?? slug : undefined;
}

function amountFromCents(cents: string | undefined): string {
  if (!cents) return '';
  return (Number(cents) / 100).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
}

function centsFromAmount(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!/^(0|[1-9]\d*)(\.\d{1,2})?$/.test(trimmed)) return Number.NaN;
  const [whole, fraction = ''] = trimmed.split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : Number.NaN;
}

function formatPrice(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(cents / 100);
}

function errorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const body = error.response?.data as { message?: unknown } | undefined;
    if (typeof body?.message === 'string') return body.message;
    if (error.response?.status === 503) return 'The product catalog is temporarily unavailable. Please try again later.';
  }
  return 'Unable to load products. Please try again.';
}

function ProductCard({ product }: { product: CatalogProduct }) {
  const rating = product.ratingAverage ?? 0;
  return (
    <article className="catalog-card">
      <div className="catalog-card-image-wrap">
        {product.badge && <span className="catalog-badge">{product.badge}</span>}
        <Link aria-label={`View details for ${product.name}`} to={`/products/${encodeURIComponent(product.slug)}`}>
          <img
            className="catalog-card-image"
            src={product.imageUrl}
            alt={product.name}
            onError={(event) => {
              event.currentTarget.src = '/product-placeholder.svg';
              event.currentTarget.classList.add('catalog-image-fallback');
            }}
          />
        </Link>
      </div>
      <div className="catalog-rating" aria-label={`${rating.toFixed(1)} out of 5 stars, ${product.reviewCount} reviews`}>
        <span aria-hidden="true">{'★'.repeat(Math.floor(rating))}{rating % 1 >= 0.5 ? '½' : ''}{'☆'.repeat(5 - Math.ceil(rating))}</span>
        <small>({product.reviewCount.toLocaleString()})</small>
      </div>
      <h3 title={product.name}><Link to={`/products/${encodeURIComponent(product.slug)}`}>{product.name}</Link></h3>
      <div className="catalog-card-price">
        {product.compareAtPrice !== null && product.compareAtPrice > product.price && <del>{formatPrice(product.compareAtPrice)}</del>}
        <strong>{formatPrice(product.price)}</strong>
      </div>
    </article>
  );
}

function WatchBanner() {
  return (
    <aside className="shop-promo" aria-label="Promotional offer">
      <div className="shop-promo-art" aria-hidden="true"><span>◉</span><span>◷</span><span>⌚</span></div>
      <strong className="promo-brand">● WATCH</strong>
      <small>SERIES 7</small>
      <h3>Heavy on Features.<br />Light on Price.</h3>
      <p>Only for: <b>$299 USD</b></p>
      <button type="button" disabled title="Cart actions belong to another use case">＋ Add to Cart</button>
      <button type="button" disabled title="Product details belong to another use case">View Details →</button>
    </aside>
  );
}

function FilterChip({ children, label, onRemove }: { children: string; label: string; onRemove: () => void }) {
  return <span className="filter-chip">{children}<button type="button" aria-label={`Remove ${label} filter`} onClick={onRemove}>×</button></span>;
}

export function ShopPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const parsed = useMemo(() => parseAppliedQuery(location.search), [location.search]);
  const query = parsed.query;
  const [options, setOptions] = useState<CatalogFilterOptions | null>(null);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [results, setResults] = useState<CatalogResults | null>(null);
  const [resultsError, setResultsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [searchDraft, setSearchDraft] = useState(query.q ?? '');
  const [minDraft, setMinDraft] = useState(amountFromCents(query.minPrice));
  const [maxDraft, setMaxDraft] = useState(amountFromCents(query.maxPrice));
  const [priceError, setPriceError] = useState<string | null>(null);
  const [sliderMin, setSliderMin] = useState(0);
  const [sliderMax, setSliderMax] = useState(0);
  const [reload, setReload] = useState(0);
  const skipFetchSearch = useRef<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setOptionsLoading(true);
    setOptionsError(null);
    getCatalogFilters(controller.signal)
      .then((data) => {
        setOptions(data);
        setSliderMin(data.priceRange?.min ?? 0);
        setSliderMax(data.priceRange?.max ?? 0);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setOptionsError(errorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setOptionsLoading(false);
      });
    return () => controller.abort();
  }, [reload]);

  useEffect(() => {
    setSearchDraft(query.q ?? '');
    setMinDraft(amountFromCents(query.minPrice));
    setMaxDraft(amountFromCents(query.maxPrice));
    setPriceError(null);
  }, [location.search, query.maxPrice, query.minPrice, query.q]);

  useEffect(() => {
    const range = options?.priceRange;
    if (!range) return;
    const proposedMin = query.minPrice ? Number(query.minPrice) : range.min;
    const proposedMax = query.maxPrice ? Number(query.maxPrice) : range.max;
    setSliderMin(Math.max(range.min, Math.min(range.max, proposedMin)));
    setSliderMax(Math.max(range.min, Math.min(range.max, proposedMax)));
  }, [options?.priceRange, query.maxPrice, query.minPrice]);

  useEffect(() => {
    if (skipFetchSearch.current === location.search) {
      skipFetchSearch.current = null;
      return;
    }
    if (parsed.error) {
      setResults(null);
      setResultsError(parsed.error);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setResultsError(null);
    getCatalogProducts(query, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setResults(data);
        if (data.pagination.page !== query.page) {
          const corrected = { ...query, page: data.pagination.page };
          const nextSearch = queryToSearch(corrected);
          skipFetchSearch.current = nextSearch ? `?${nextSearch}` : '';
          navigate({ pathname: '/shop', search: nextSearch ? `?${nextSearch}` : '' }, { replace: true });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResults(null);
          setResultsError(errorMessage(error));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [location.search, navigate, parsed.error, query, reload]);

  const applyQuery = useCallback((next: CatalogQuery, replace = false) => {
    const search = queryToSearch(next);
    navigate({ pathname: '/shop', search: search ? `?${search}` : '' }, { replace });
  }, [navigate]);

  function submitLocalSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const phrase = searchDraft.trim();
    if (Array.from(phrase).length > 100) {
      setResultsError('Search phrases must be 100 characters or fewer.');
      return;
    }
    applyQuery({ ...query, q: phrase || undefined, page: 1 });
  }

  function applyPriceRange() {
    const min = centsFromAmount(minDraft);
    const max = centsFromAmount(maxDraft);
    if (Number.isNaN(min) || Number.isNaN(max) || (min !== null && min > 100_000_000) || (max !== null && max > 100_000_000) || (min !== null && max !== null && min > max)) {
      setPriceError('Enter valid USD amounts with no more than two decimal places; minimum must not exceed maximum.');
      return;
    }
    setPriceError(null);
    applyQuery({ ...query, minPrice: min === null ? undefined : String(min), maxPrice: max === null ? undefined : String(max), page: 1 });
  }

  function onPriceGroupBlur(event: FocusEvent<HTMLDivElement>) {
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) applyPriceRange();
  }

  function choosePricePreset(min: string | undefined, max: string | undefined) {
    setMinDraft(amountFromCents(min));
    setMaxDraft(amountFromCents(max));
    setPriceError(null);
    applyQuery({ ...query, minPrice: min, maxPrice: max, page: 1 });
  }

  function toggleArrayValue(key: 'brand' | 'tag', slug: string) {
    const values = query[key];
    const next = values.includes(slug) ? values.filter((value) => value !== slug) : [...values, slug];
    applyQuery({ ...query, [key]: next, page: 1 });
  }

  function resetFilters() {
    setSearchDraft('');
    setMinDraft('');
    setMaxDraft('');
    setPriceError(null);
    applyQuery(emptyQuery());
  }

  function commitSlider() {
    const min = sliderMin === (options?.priceRange?.min ?? 0) ? undefined : String(sliderMin);
    const max = sliderMax === (options?.priceRange?.max ?? 0) ? undefined : String(sliderMax);
    setMinDraft(amountFromCents(min));
    setMaxDraft(amountFromCents(max));
    applyQuery({ ...query, minPrice: min, maxPrice: max, page: 1 });
  }

  const selectedPricePreset = PRICE_PRESETS.find((preset) => preset.min === query.minPrice && preset.max === query.maxPrice)?.label ?? '';
  const totalPages = results?.pagination.totalPages ?? 0;
  const firstPage = Math.max(1, Math.min(query.page - 2, totalPages - 5));
  const pageButtons = Array.from({ length: Math.min(6, totalPages) }, (_, index) => firstPage + index);

  return (
    <>
      <div className="breadcrumb-bar">
        <div className="site-width breadcrumb-content"><span aria-hidden="true">⌂</span><span>Home</span><b>›</b><span>Shop</span><b>›</b><span>Shop Grid</span><b>›</b><span aria-current="page">Products</span></div>
      </div>
      <main className="shop-main site-width">
        <div className="shop-layout">
          <aside className="shop-sidebar" aria-label="Product filters">
            <section className="filter-section">
              <h2>Category</h2>
              <label className="radio-row"><input type="radio" name="category" checked={!query.category} onChange={() => applyQuery({ ...query, category: undefined, page: 1 })} /><span>All Categories</span></label>
              {options?.categories.map((option) => <label className="radio-row" key={option.slug}><input type="radio" name="category" checked={query.category === option.slug} onChange={() => applyQuery({ ...query, category: option.slug, page: 1 })} /><span>{option.name}</span></label>)}
            </section>

            <section className="filter-section price-section">
              <h2>Price Range</h2>
              <div className="dual-slider" aria-label="Price range slider">
                <input aria-label="Minimum price slider" type="range" min={options?.priceRange?.min ?? 0} max={options?.priceRange?.max ?? 0} value={Math.min(sliderMin, sliderMax)} disabled={!options?.priceRange || options.priceRange.min === options.priceRange.max} onChange={(event) => setSliderMin(Math.min(Number(event.target.value), sliderMax))} onPointerUp={commitSlider} onKeyUp={commitSlider} />
                <input aria-label="Maximum price slider" type="range" min={options?.priceRange?.min ?? 0} max={options?.priceRange?.max ?? 0} value={Math.max(sliderMax, sliderMin)} disabled={!options?.priceRange || options.priceRange.min === options.priceRange.max} onChange={(event) => setSliderMax(Math.max(Number(event.target.value), sliderMin))} onPointerUp={commitSlider} onKeyUp={commitSlider} />
              </div>
              <div className="price-input-group" onBlur={onPriceGroupBlur}>
                <label><span className="sr-only">Min price in USD</span><input inputMode="decimal" placeholder="Min price" value={minDraft} aria-invalid={Boolean(priceError)} onChange={(event) => setMinDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') applyPriceRange(); }} /></label>
                <label><span className="sr-only">Max price in USD</span><input inputMode="decimal" placeholder="Max price" value={maxDraft} aria-invalid={Boolean(priceError)} onChange={(event) => setMaxDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') applyPriceRange(); }} /></label>
              </div>
              {priceError && <p className="inline-filter-error" role="alert">{priceError}</p>}
              <div className="preset-list">
                {PRICE_PRESETS.map((preset) => <label className="radio-row" key={preset.label}><input type="radio" name="pricePreset" checked={selectedPricePreset === preset.label} onChange={() => choosePricePreset(preset.min, preset.max)} /><span>{preset.label}</span></label>)}
              </div>
            </section>

            <section className="filter-section">
              <h2>Popular Brands</h2>
              {options?.brands.map((option) => <label className="check-row" key={option.slug}><input type="checkbox" checked={query.brand.includes(option.slug)} onChange={() => toggleArrayValue('brand', option.slug)} /><span>{option.name}</span></label>)}
            </section>

            <section className="filter-section tag-section">
              <h2>Popular Tag</h2>
              <div className="shop-tag-list">{options?.tags.map((option) => <button type="button" className={query.tag.includes(option.slug) ? 'selected' : ''} key={option.slug} aria-pressed={query.tag.includes(option.slug)} onClick={() => toggleArrayValue('tag', option.slug)}>{option.name}</button>)}</div>
            </section>
            <WatchBanner />
          </aside>

          <section className="shop-results" aria-label="Products">
            <div className="shop-toolbar">
              <form className="shop-search" onSubmit={submitLocalSearch}>
                <label className="sr-only" htmlFor="shop-search-input">Search products</label>
                <input id="shop-search-input" placeholder="Search for anything..." value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} />
                <button type="submit" aria-label="Submit product search">⌕</button>
              </form>
              <label className="sort-control"><span>Sort by:</span><select value={query.sort} onChange={(event) => applyQuery({ ...query, sort: event.target.value as CatalogQuery['sort'], page: 1 })}><option value="popular">Most Popular</option><option value="price_asc">Price: Low to High</option><option value="price_desc">Price: High to Low</option><option value="newest">Newest</option></select></label>
            </div>

            <div className="active-filters" aria-live="polite">
              <span className="active-label">Active Filters:</span>
              <div className="active-chip-list">
                {query.q && <FilterChip label="search" onRemove={() => applyQuery({ ...query, q: undefined, page: 1 })}>{`“${query.q}”`}</FilterChip>}
                {query.category && <FilterChip label="category" onRemove={() => applyQuery({ ...query, category: undefined, page: 1 })}>{optionName(options?.categories, query.category) ?? query.category}</FilterChip>}
                {query.minPrice !== undefined || query.maxPrice !== undefined ? <FilterChip label="price" onRemove={() => applyQuery({ ...query, minPrice: undefined, maxPrice: undefined, page: 1 })}>{`${query.minPrice ? formatPrice(Number(query.minPrice)) : 'Any'} – ${query.maxPrice ? formatPrice(Number(query.maxPrice)) : 'Any'}`}</FilterChip> : null}
                {query.brand.map((slug) => <FilterChip key={`brand-${slug}`} label={optionName(options?.brands, slug) ?? slug} onRemove={() => toggleArrayValue('brand', slug)}>{optionName(options?.brands, slug) ?? slug}</FilterChip>)}
                {query.tag.map((slug) => <FilterChip key={`tag-${slug}`} label={optionName(options?.tags, slug) ?? slug} onRemove={() => toggleArrayValue('tag', slug)}>{optionName(options?.tags, slug) ?? slug}</FilterChip>)}
                {query.rating && <FilterChip label="rating" onRemove={() => applyQuery({ ...query, rating: undefined, page: 1 })}>5 Star Rating</FilterChip>}
              </div>
              <span className="result-count"><strong>{results?.pagination.totalItems.toLocaleString() ?? '—'}</strong> Results found.</span>
            </div>

            {optionsLoading && <div className="shop-message" role="status">Loading filter options…</div>}
            {optionsError && <div className="shop-message error-message" role="alert"><p>{optionsError}</p><button type="button" onClick={() => setReload((value) => value + 1)}>Retry</button></div>}
            {loading && <div className="shop-message" role="status">Loading products…</div>}
            {!loading && resultsError && <div className="shop-message error-message" role="alert"><p>{resultsError}</p><div><button type="button" onClick={() => setReload((value) => value + 1)}>Retry</button><button type="button" onClick={resetFilters}>Reset filters</button></div></div>}
            {!loading && !resultsError && results?.items.length === 0 && <div className="shop-message empty-message"><h2>No products match your search.</h2><p>Try changing your filters.</p><button type="button" onClick={resetFilters}>Reset filters</button></div>}
            {!loading && !resultsError && results && results.items.length > 0 && <div className="product-grid">{results.items.map((product) => <ProductCard product={product} key={product.id} />)}</div>}

            {results && results.pagination.totalPages > 0 && !resultsError && <nav className="pagination" aria-label="Product pages">
              <button type="button" aria-label="Previous page" disabled={query.page <= 1 || loading} onClick={() => applyQuery({ ...query, page: Math.max(1, query.page - 1) })}>←</button>
              {pageButtons.map((page) => <button type="button" key={page} aria-current={query.page === page ? 'page' : undefined} disabled={loading} onClick={() => applyQuery({ ...query, page })}>{String(page).padStart(2, '0')}</button>)}
              <button type="button" aria-label="Next page" disabled={query.page >= totalPages || loading} onClick={() => applyQuery({ ...query, page: Math.min(totalPages, query.page + 1) })}>→</button>
            </nav>}
          </section>
        </div>
      </main>
    </>
  );
}
