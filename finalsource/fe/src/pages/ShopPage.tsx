import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { loadCatalogFilters, loadProducts } from '../api/catalog';
import type { CatalogFilters, ProductPage } from '../api/catalog';

const presets = [ ['All Price', '', ''], ['Under $20', '', '1999'], ['$25 to $100', '2500', '10000'], ['$100 to $300', '10000', '30000'], ['$300 to $500', '30000', '50000'], ['$500 to $1,000', '50000', '100000'], ['$1,000 to $10,000', '100000', '1000000'] ];
const money = (cents: number) => `$${(cents / 100).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
const safeProductImage = (url: string) => /^\/images\/products\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(url) && !url.includes('..') ? url : '';
function ProductImage({ url, name }: { url: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const src = safeProductImage(url);
  return src && !failed ? <img src={src} alt={name} className="max-h-full max-w-full object-contain" onError={() => setFailed(true)} /> : <span role="img" aria-label={`Image unavailable: ${name}`} className="text-gray-400">Image unavailable</span>;
}
const cents = (text: string): string | null => { if (!text.trim()) return ''; if (!/^\d+(\.\d{1,2})?$/.test(text.trim())) return null; const [whole, fraction = ''] = text.trim().split('.'); const value = Number(whole) * 100 + Number(fraction.padEnd(2, '0')); return Number.isSafeInteger(value) && value <= 100000000 ? String(value) : null; };
const dollars = (value: string | null) => value === null ? '' : (Number(value) / 100).toFixed(2).replace(/\.00$/, '');
const message = (error: unknown) => axios.isAxiosError(error) && !error.response ? 'Unable to connect. Please check your connection and try again.' : 'Unable to load products. Please try again.';

export function ShopPage() {
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const [filters, setFilters] = useState<CatalogFilters | null>(null);
  const [filtersError, setFiltersError] = useState('');
  const [filterAttempt, setFilterAttempt] = useState(0);
  const [result, setResult] = useState<ProductPage | null>(null);
  const [resultError, setResultError] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const normalizedQuery = useRef<string | null>(null);
  const [draft, setDraft] = useState(params.get('q') ?? '');
  const [minimum, setMinimum] = useState(dollars(params.get('minPrice')));
  const [maximum, setMaximum] = useState(dollars(params.get('maxPrice')));
  const [priceError, setPriceError] = useState('');
  useEffect(() => { setDraft(params.get('q') ?? ''); setMinimum(dollars(params.get('minPrice'))); setMaximum(dollars(params.get('maxPrice'))); setPriceError(''); }, [query, params]);
  useEffect(() => { const controller = new AbortController(); setFiltersError(''); loadCatalogFilters(controller.signal).then(setFilters).catch((e: unknown) => { if (!controller.signal.aborted) setFiltersError(message(e)); }); return () => controller.abort(); }, [filterAttempt]);
  useEffect(() => {
    if (!filters) return;
    if (normalizedQuery.current === query) { normalizedQuery.current = null; setLoading(false); return; }
    normalizedQuery.current = null;
    const controller = new AbortController(); setLoading(true); setResultError(''); setInvalid(false);
    loadProducts(query, controller.signal).then((page) => { if (controller.signal.aborted) return; setResult(page); const requested = Number(params.get('page') ?? '1'); if (page.pagination.page !== requested) { const next = new URLSearchParams(params); if (page.pagination.page === 1) next.delete('page'); else next.set('page', String(page.pagination.page)); normalizedQuery.current = next.toString(); setParams(next, { replace: true }); } }).catch((e: unknown) => { if (controller.signal.aborted) return; setResult(null); setInvalid(axios.isAxiosError(e) && e.response?.status === 400); setResultError(axios.isAxiosError(e) && e.response?.status === 400 ? 'Please correct the highlighted fields.' : message(e)); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [filters, query, attempt, params, setParams]);
  const change = (key: string, values: string[]) => { const next = new URLSearchParams(params); next.delete(key); values.filter(Boolean).forEach((value) => next.append(key, value)); if (key !== 'page') next.delete('page'); setParams(next); };
  const toggle = (key: string, value: string) => { const values = params.getAll(key); change(key, values.includes(value) ? values.filter((x) => x !== value) : [...values, value]); };
  const applyPrice = () => { const lo = cents(minimum), hi = cents(maximum); if (lo === null || hi === null || (lo && hi && Number(lo) > Number(hi))) { setPriceError('Enter a valid range with up to two decimal places.'); return; } const next = new URLSearchParams(params); if (lo) next.set('minPrice', lo); else next.delete('minPrice'); if (hi) next.set('maxPrice', hi); else next.delete('maxPrice'); next.delete('page'); setPriceError(''); setParams(next); };
  const applyPreset = (lo: string, hi: string) => { const next = new URLSearchParams(params); if (lo) next.set('minPrice', lo); else next.delete('minPrice'); if (hi) next.set('maxPrice', hi); else next.delete('maxPrice'); next.delete('page'); setParams(next); };
  const chips = useMemo(() => { const out: { text: string; key: string; value?: string }[] = []; for (const key of ['q', 'category', 'brand', 'tag', 'rating']) for (const value of params.getAll(key)) { const options = key === 'category' ? filters?.categories : key === 'brand' ? filters?.brands : key === 'tag' ? filters?.tags : undefined; out.push({ key, value, text: key === 'rating' ? '5 Star Rating' : options?.find((option) => option.slug === value)?.name ?? value }); } if (params.has('minPrice') || params.has('maxPrice')) out.push({ key: 'price', text: `${params.has('minPrice') ? money(Number(params.get('minPrice'))) : 'Any'} – ${params.has('maxPrice') ? money(Number(params.get('maxPrice'))) : 'Any'}` }); return out; }, [params, filters]);
  const remove = (chip: { key: string; value?: string }) => { if (chip.key === 'price') applyPreset('', ''); else if (chip.value && ['brand', 'tag'].includes(chip.key)) toggle(chip.key, chip.value); else change(chip.key, []); };
  const totalPages = result?.pagination.totalPages ?? 0; const currentPage = result?.pagination.page ?? 1;
  const start = Math.max(1, Math.min(currentPage - 2, totalPages - 5));
  const pages = Array.from({ length: Math.min(6, totalPages) }, (_, i) => start + i);
  const range = filters?.priceRange;
  const position = (value: string, fallback: number) => {
    if (!range || range.min === range.max) return 0;
    const parsed = cents(value);
    const current = parsed === null || parsed === '' ? fallback : Number(parsed);
    return Math.max(0, Math.min(100, (current - range.min) / (range.max - range.min) * 100));
  };
  const lowerPosition = position(minimum, range?.min ?? 0);
  const upperPosition = position(maximum, range?.max ?? 0);
  if (filtersError && !filters) return <section role="alert"><p>{filtersError}</p><button onClick={() => setFilterAttempt((x) => x + 1)}>Retry</button></section>;
  if (!filters) return <p>Loading filters…</p>;
  return <div className="grid grid-cols-1 lg:grid-cols-[312px_1fr] gap-6">
    <aside className="shop-filter-sidebar text-sm space-y-7">
      <section><h2 className="font-semibold mb-4">CATEGORY</h2><div className="space-y-3"><label className="flex gap-2"><input type="radio" name="category" checked={!params.has('category')} onChange={() => change('category', [])} /> All Categories</label>{filters.categories.map((x) => <label className="flex gap-2" key={x.slug}><input type="radio" name="category" checked={params.get('category') === x.slug} onChange={() => change('category', [x.slug])} />{x.name}</label>)}</div></section>
      <section className="border-t pt-6"><h2 className="font-semibold mb-4">PRICE RANGE</h2><div className="shop-price-track" style={{ backgroundImage: `linear-gradient(to right, #e4e7e9 0%, #e4e7e9 ${lowerPosition}%, #fa8232 ${lowerPosition}%, #fa8232 ${upperPosition}%, #e4e7e9 ${upperPosition}%, #e4e7e9 100%)` }}><input className="shop-price-handle" aria-label="Minimum price slider" type="range" disabled={!range || range.min === range.max} min={range?.min ?? 0} max={range?.max ?? 0} value={Math.max(range?.min ?? 0, Math.min(range?.max ?? 0, Number(cents(minimum) || range?.min || 0)))} onChange={(e) => setMinimum(dollars(e.target.value))} onPointerUp={applyPrice} onKeyUp={applyPrice} /><input className="shop-price-handle" aria-label="Maximum price slider" type="range" disabled={!range || range.min === range.max} min={range?.min ?? 0} max={range?.max ?? 0} value={Math.max(range?.min ?? 0, Math.min(range?.max ?? 0, Number(cents(maximum) || range?.max || 0)))} onChange={(e) => setMaximum(dollars(e.target.value))} onPointerUp={applyPrice} onKeyUp={applyPrice} /></div><div className="flex gap-3 my-4" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) applyPrice(); }} onKeyDown={(e) => { if (e.key === 'Enter') applyPrice(); }}><input aria-label="Min price" placeholder="Min price" value={minimum} onChange={(e) => setMinimum(e.target.value)} className="border p-3 w-1/2" /><input aria-label="Max price" placeholder="Max price" value={maximum} onChange={(e) => setMaximum(e.target.value)} className="border p-3 w-1/2" /></div>{priceError && <p role="alert" className="text-red-700">{priceError}</p>}<div className="space-y-3">{presets.map(([name, lo, hi]) => <label className="flex gap-2" key={name}><input type="radio" name="price" checked={(params.get('minPrice') ?? '') === lo && (params.get('maxPrice') ?? '') === hi} onChange={() => applyPreset(lo, hi)} />{name}</label>)}</div></section>
      <section className="border-t pt-6"><h2 className="font-semibold mb-4">POPULAR BRANDS</h2><div className="grid grid-cols-2 gap-3">{filters.brands.map((x) => <label key={x.slug} className="flex gap-2"><input type="checkbox" checked={params.getAll('brand').includes(x.slug)} onChange={() => toggle('brand', x.slug)} />{x.name}</label>)}</div></section>
      <section className="border-t pt-6"><h2 className="font-semibold mb-4">POPULAR TAG</h2><div className="flex flex-wrap gap-2">{filters.tags.map((x) => <button key={x.slug} aria-pressed={params.getAll('tag').includes(x.slug)} onClick={() => toggle('tag', x.slug)} className="border px-3 py-2 aria-pressed:border-[#fa8232] aria-pressed:text-[#fa8232]">{x.name}</button>)}</div></section>
      <section className="border-4 border-[#ffe7d6] p-7 text-center"><img src="/design/uc004/watch-promo.png" alt="" className="w-[180px] h-[180px] object-contain mx-auto mb-6" /><img src="/design/uc004/watch-logo.png" alt="Watch Series 7" className="w-[132px] h-[51px] object-contain mx-auto" /><p className="text-xl font-semibold my-5">Heavy on Features.<br />Light on Price.</p><p>Only for: <strong className="bg-yellow-200 p-2">$299 USD</strong></p><button disabled title="Available in a separate feature" className="bg-[#fa8232] text-white w-full p-3 mt-6">ADD TO CART</button><button disabled title="Available in a separate feature" className="border border-[#fa8232] text-[#fa8232] w-full p-3 mt-3">VIEW DETAILS →</button></section>
    </aside>
    <section><div className="flex justify-between gap-4 mb-4"><form className="flex border w-full max-w-md" onSubmit={(e) => { e.preventDefault(); change('q', draft.trim() ? [draft.trim()] : []); }}><input aria-label="Search products" placeholder="Search for anything..." className="p-3 flex-1 min-w-0" value={draft} onChange={(e) => setDraft(e.target.value)} /><button aria-label="Submit search" className="px-4"><img src="/design/uc002/d10dc.svg" alt="" className="w-5 h-5" /></button></form><label className="flex items-center gap-3 whitespace-nowrap">Sort by: <select aria-label="Sort by" value={params.get('sort') ?? 'popular'} onChange={(e) => change('sort', e.target.value === 'popular' ? [] : [e.target.value])} className="border p-3"><option value="popular">Most Popular</option><option value="price_asc">Price: Low to High</option><option value="price_desc">Price: High to Low</option><option value="newest">Newest</option></select></label></div>
      <div className="bg-[#f2f4f5] p-4 flex flex-wrap gap-3 text-sm items-center"><span>Active Filters:</span>{chips.map((chip, i) => <button key={`${chip.key}-${chip.value}-${i}`} onClick={() => remove(chip)} aria-label={`Remove ${chip.text} filter`}>{chip.text} ×</button>)}<span className="ml-auto" aria-live="polite">{!resultError && result ? `${result.pagination.totalItems.toLocaleString()} Results found.` : ''}</span></div>
      {loading && <p className="py-5" role="status">Loading products…</p>}{resultError && <div role="alert" className="py-6"><p>{resultError}</p>{invalid ? <button onClick={() => setParams({})}>Reset filters</button> : <button onClick={() => setAttempt((x) => x + 1)}>Retry</button>}</div>}
      {!loading && !resultError && result && result.items.length === 0 && <div className="py-8"><p>No products match your search. Try changing your filters.</p><button onClick={() => setParams({})}>Reset filters</button></div>}
      {!loading && !resultError && result && <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">{result.items.map((item) => <article key={item.id} className="group relative border border-[#e4e7e9] p-4 h-80"><div className="relative h-44 flex items-center justify-center"><ProductImage key={item.imageUrl} url={item.imageUrl} name={item.name} /><div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2">{[["product-heart.svg", "Wishlist"], ["product-cart.svg", "Add to cart"], ["product-eye.svg", "View details"]].map(([icon, label], index) => <button key={icon} type="button" disabled title={`${label} is available in a separate feature`} aria-label={`${label} unavailable`} className={`p-3 rounded-full ${index === 2 ? "bg-[#fa8232]" : "bg-white"}`}><img src={`/design/uc004/${icon}`} alt="" className="w-6 h-6" /></button>)}</div></div>{item.badge && <span className="absolute top-3 left-3 bg-[#fa8232] text-white text-xs p-2">{item.badge}</span>}<div className="text-[#fa8232] mt-2">{Array.from({ length: Math.round(item.ratingAverage ?? 0) }, (_, i) => <img key={i} src="/design/uc004/rating-star.svg" alt="" className="inline-block w-4 h-4" />)}<span className="text-xs text-gray-500"> ({item.reviewCount})</span></div><Link to={`/products/${encodeURIComponent(item.slug)}`} title={item.name} className="block text-sm line-clamp-2 h-10">{item.name}</Link><p className="text-[#2da5f3] font-semibold">{item.compareAtPrice !== null && <span className="line-through text-gray-400 mr-1">{money(item.compareAtPrice)}</span>}{money(item.price)}</p></article>)}</div>}
      {totalPages > 0 && !resultError && <nav aria-label="Pagination" className="flex justify-center gap-2 mt-10"><button disabled={loading || currentPage <= 1} onClick={() => change('page', [String(currentPage - 1)])} aria-label="Previous page" className="border rounded-full w-10 h-10">←</button>{pages.map((page) => <button key={page} disabled={loading} aria-current={page === currentPage ? 'page' : undefined} onClick={() => { const next = new URLSearchParams(params); next.set('page', String(page)); setParams(next); }} className="border rounded-full w-10 h-10 aria-[current=page]:bg-[#fa8232] aria-[current=page]:text-white">{String(page).padStart(2, '0')}</button>)}<button disabled={loading || currentPage >= totalPages} onClick={() => { const next = new URLSearchParams(params); next.set('page', String(currentPage + 1)); setParams(next); }} aria-label="Next page" className="border rounded-full w-10 h-10">→</button></nav>}
    </section>
  </div>;
}
