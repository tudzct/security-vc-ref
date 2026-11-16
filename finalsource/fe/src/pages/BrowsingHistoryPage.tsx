import axios from 'axios';
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { getCurrentSession } from '../api';
import {
  fetchBrowsingHistory,
  isBrowsingHistoryUiError,
  saveBrowsingHistoryPreference,
  type BrowsingHistoryData,
  type BrowsingHistoryEntry,
  type BrowsingHistoryProduct,
  type BrowsingHistoryUiError,
} from '../api/browsingHistory';
import { useAuthStore } from '../store/authStore';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 });
const sidebarItems = [
  ['▱', 'Dashboard', '/account/dashboard'], ['▤', 'Order History', '/account/orders'], ['⌖', 'Track Order', '/track-order'],
  ['🛒', 'Shopping Cart', '/cart'], ['♡', 'Wishlist', '/wishlist'], ['⟳', 'Compare', '/compare'],
  ['▣', 'Cards & Address', '/account/settings'], ['◷', 'Browsing History', '/account/browsing-history'],
  ['⚙', 'Setting', '/account/settings'], ['⇥', 'Log-out', ''],
] as const;

export function BrowsingHistoryPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const apiDate = params.get('date') ?? '';
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [sessionReady, setSessionReady] = useState(false);
  const [history, setHistory] = useState<BrowsingHistoryData>();
  const [entries, setEntries] = useState<BrowsingHistoryEntry[]>([]);
  const [searchDraft, setSearchDraft] = useState(q);
  const [dateDraft, setDateDraft] = useState(apiDate ? fromApiDate(apiDate) : '');
  const [fieldError, setFieldError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [savingPreference, setSavingPreference] = useState(false);
  const [preferenceUnresolved, setPreferenceUnresolved] = useState(false);
  const [error, setError] = useState<BrowsingHistoryUiError>();
  const [pageError, setPageError] = useState<BrowsingHistoryUiError>();
  const [stale, setStale] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const requestSequence = useRef(0);

  const handleUnauthorized = useCallback(() => {
    clearSession();
    setHistory(undefined);
    setEntries([]);
    navigate('/sign-in', { replace: true });
  }, [clearSession, navigate]);

  useEffect(() => {
    const controller = new AbortController();
    void getCurrentSession(controller.signal)
      .then((response) => { setSession(response.data); setSessionReady(true); })
      .catch((caught: unknown) => {
        if (axios.isCancel(caught)) return;
        const status = axios.isAxiosError(caught) ? caught.response?.status : undefined;
        if (status === 401) handleUnauthorized();
        else { setError({ kind: 'service', message: 'Unable to load browsing history. Please try again.' }); setLoading(false); }
      });
    return () => controller.abort();
  }, [handleUnauthorized, setSession]);

  const loadFirstPage = useCallback(async (signal?: AbortSignal) => {
    if (!sessionReady) return;
    const sequence = ++requestSequence.current;
    setLoading(true); setError(undefined); setPageError(undefined); setStale(false);
    try {
      const result = await fetchBrowsingHistory({ q: q || undefined, date: apiDate || undefined, page: 1 }, signal);
      if (sequence !== requestSequence.current) return;
      setHistory(result); setEntries(result.entries); setPreferenceUnresolved(false);
    } catch (caught: unknown) {
      if (axios.isCancel(caught) || sequence !== requestSequence.current) return;
      const mapped = asHistoryError(caught);
      if (mapped.kind === 'unauthenticated') handleUnauthorized();
      else setError(mapped);
    } finally {
      if (sequence === requestSequence.current && !signal?.aborted) setLoading(false);
    }
  }, [apiDate, handleUnauthorized, q, sessionReady]);

  useEffect(() => {
    setSearchDraft(q); setDateDraft(apiDate ? fromApiDate(apiDate) : ''); setFieldError('');
    const controller = new AbortController();
    void loadFirstPage(controller.signal);
    return () => controller.abort();
  }, [apiDate, loadFirstPage, q, refreshKey]);

  const groups = useMemo(() => groupEntries(entries), [entries]);
  const filtered = Boolean(q || apiDate);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const next = searchDraft.trim();
    if (Array.from(next).length > 100) { setFieldError('Search must contain at most 100 characters.'); return; }
    setFieldError('');
    updateFilters(setParams, next, apiDate);
  };

  const changeDate = (value: string) => {
    setDateDraft(value);
    if (!value) { setFieldError(''); updateFilters(setParams, q, ''); return; }
    if (value.length < 10) return;
    const converted = toApiDate(value);
    if (!converted) { setFieldError('Enter a valid date as DD/MM/YYYY.'); return; }
    setFieldError(''); updateFilters(setParams, q, converted);
  };

  const loadMore = async () => {
    if (!history || loadingMore || stale || !history.hasMore) return;
    setLoadingMore(true); setPageError(undefined);
    try {
      const result = await fetchBrowsingHistory({ q: q || undefined, date: apiDate || undefined, page: history.page + 1, revision: history.revision });
      if (result.revision !== history.revision) throw { kind: 'changed', message: 'Your browsing history changed. Reload to see the latest entries.' } satisfies BrowsingHistoryUiError;
      setEntries((current) => [...current, ...result.entries]);
      setHistory(result);
    } catch (caught: unknown) {
      const mapped = asHistoryError(caught);
      if (mapped.kind === 'unauthenticated') handleUnauthorized();
      else if (mapped.kind === 'changed') { setStale(true); setPageError(mapped); }
      else setPageError(mapped);
    } finally { setLoadingMore(false); }
  };

  const togglePreference = async () => {
    if (!history || savingPreference || preferenceUnresolved) return;
    setSavingPreference(true); setError(undefined);
    try {
      const result = await saveBrowsingHistoryPreference(!history.enabled);
      setHistory((current) => current ? { ...current, enabled: result.enabled, revision: result.revision } : current);
      setRefreshKey((value) => value + 1);
    } catch (caught: unknown) {
      const mapped = asHistoryError(caught);
      if (mapped.kind === 'unauthenticated') handleUnauthorized();
      else { setError(mapped); if (mapped.inconclusive) setPreferenceUnresolved(true); }
    } finally { setSavingPreference(false); }
  };

  const clearFilters = () => { setSearchDraft(''); setDateDraft(''); setFieldError(''); setParams({}); };

  return <div className="font-public-sans">
    <nav className="bg-[#f2f4f5]" aria-label="Breadcrumb"><div className="mx-auto flex h-[72px] max-w-[1320px] items-center gap-3 px-4 text-sm text-[#5f6c72] xl:px-0"><Link to="/">⌂ Home</Link><span>›</span><span>User Account</span><span>›</span><span>Dashboard</span><span>›</span><span className="text-[#2da5f3]">Browsing History</span></div></nav>
    <main className="mx-auto grid max-w-[1320px] gap-10 px-4 py-10 lg:grid-cols-[264px_minmax(0,1fr)] xl:px-0">
      <aside className="h-fit overflow-hidden rounded-sm border border-[#e4e7e9] bg-white py-3 shadow-[0_8px_24px_rgba(25,28,31,.06)]" aria-label="Account navigation">
        {sidebarItems.map(([icon, label, to]) => to ? <NavLink key={label} to={to} className={({ isActive }) => `flex h-40px items-center gap-3 px-6 py-3 text-sm ${isActive ? 'bg-[#fa8232] font-medium text-white' : 'text-[#5f6c72] hover:bg-[#f2f4f5]'}`}><span aria-hidden className="w-5 text-center">{icon}</span>{label}</NavLink> : <span key={label} className="flex items-center gap-3 px-6 py-3 text-sm text-[#5f6c72]"><span aria-hidden className="w-5 text-center">{icon}</span>{label}</span>)}
      </aside>
      <section className="min-w-0">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-5"><div><h1 className="text-2xl font-semibold text-[#191c1f]">Browsing History</h1><p className="mt-1 text-xs text-[#77878f]">Dates shown in UTC</p></div><label className="flex items-center gap-3 text-sm text-[#191c1f]"><span>Turn Browsing History on/off</span><button type="button" role="switch" aria-checked={history?.enabled ?? false} aria-label={`Browsing history recording ${preferenceUnresolved ? 'state unresolved' : history?.enabled ? 'enabled' : 'disabled'}`} disabled={!history || savingPreference || preferenceUnresolved} onClick={() => void togglePreference()} className={`relative h-6 w-11 rounded-full transition ${history?.enabled ? 'bg-[#fa8232]' : 'bg-[#adb7bc]'} disabled:cursor-not-allowed disabled:opacity-50`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${history?.enabled ? 'left-6' : 'left-1'}`}/></button></label></div>
        <div className="mb-6 grid gap-3 md:grid-cols-[424px_312px]">
          <form onSubmit={submitSearch} className="relative"><label className="sr-only" htmlFor="history-search">Search in browsing history</label><input id="history-search" value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="Search in browsing history" className="h-11 w-full border border-[#e4e7e9] px-12 text-sm outline-none focus:border-[#fa8232]"/><button type="submit" aria-label="Search browsing history" className="absolute left-0 top-0 flex h-11 w-12 items-center justify-center text-xl text-[#fa8232]">⌕</button></form>
          <div className="relative"><label className="sr-only" htmlFor="history-date">Filter by UTC date</label><input id="history-date" inputMode="numeric" maxLength={10} value={dateDraft} onChange={(event) => changeDate(event.target.value)} onBlur={() => { if (dateDraft && !toApiDate(dateDraft)) setFieldError('Enter a valid date as DD/MM/YYYY.'); }} placeholder="DD/MM/YYYY" className="h-11 w-full border border-[#e4e7e9] px-12 text-sm outline-none focus:border-[#fa8232]"/><span aria-hidden className="absolute left-4 top-2.5 text-xl text-[#fa8232]">▣</span></div>
        </div>
        {fieldError && <p className="mb-5 text-sm text-red-700" role="alert">{fieldError}</p>}
        {preferenceUnresolved && (
          <Notice message="The saved preference could not be confirmed. Reload browsing history before trying again." action="Reload" onAction={() => setRefreshKey((value) => value + 1)}/>
        )}
        {error && (
          <Notice message={error.message} action="Retry" onAction={() => setRefreshKey((value) => value + 1)}/>
        )}
        {loading && entries.length === 0 ? <PanelState message="Loading browsing history…" busy /> : !loading && !error && entries.length === 0 ? <EmptyState enabled={history?.enabled ?? true} filtered={filtered} onClear={clearFilters}/> : <div className="space-y-6">{groups.map(([date, items]) => <HistoryGroup key={date} date={date} entries={items}/>)}</div>}
        {pageError && (
          <Notice message={pageError.message} action={stale ? 'Reload' : 'Retry'} onAction={() => stale ? setRefreshKey((value) => value + 1) : void loadMore()}/>
        )}
        {history?.hasMore && !stale && <div className="flex justify-center py-10"><button type="button" disabled={loadingMore} onClick={() => void loadMore()} className="border-2 border-[#ffe7d6] px-8 py-4 font-bold text-[#fa8232] disabled:cursor-not-allowed disabled:opacity-50"><span aria-hidden className="mr-3">☼</span>{loadingMore ? 'LOADING…' : 'LOAD MORE'}</button></div>}
      </section>
    </main>
  </div>;
}

function HistoryGroup({ date, entries }: { readonly date: string; readonly entries: BrowsingHistoryEntry[] }) {
  return <section className="overflow-hidden rounded-sm border border-[#e4e7e9]"><h2 className="border-b border-[#e4e7e9] px-6 py-4 text-sm font-medium">{formatHeading(date)}</h2><div className="grid sm:grid-cols-2 xl:grid-cols-4">{entries.map((entry) => <HistoryCard key={entry.id} entry={entry}/>)}</div></section>;
}

function HistoryCard({ entry }: { readonly entry: BrowsingHistoryEntry }) {
  const product = entry.product;
  const [imageFailed, setImageFailed] = useState(false);
  const image = product?.imageUrl || entry.savedImageUrl;
  const content = <><div className="relative mb-4 flex h-44 items-center justify-center">{product?.badge && <span className="absolute left-0 top-0 rounded-sm bg-[#2da5f3] px-2.5 py-1 text-xs font-semibold text-white">{product.badge}</span>}{image && !imageFailed ? <img src={image} alt={product?.name ?? entry.savedName} onError={() => setImageFailed(true)} className="h-full w-full object-contain"/> : <div className="flex h-full w-full items-center justify-center bg-[#f2f4f5] text-sm text-[#77878f]" role="img" aria-label="Image unavailable">Image unavailable</div>}</div>{product ? <ProductDetails product={product}/> : <><h3 className="line-clamp-2 min-h-10 text-sm leading-5">{entry.savedName}</h3><p className="mt-3 inline-block rounded bg-[#929fa5] px-2 py-1 text-xs font-semibold text-white">Unavailable</p></>}</>;
  return <article className="min-h-[320px] border-b border-[#e4e7e9] p-6 last:border-b-0 sm:border-r xl:border-b-0 xl:[&:nth-child(4n)]:border-r-0">{product ? <Link to={`/products/${encodeURIComponent(product.slug)}`} aria-label={`View ${product.name}`}>{content}</Link> : content}</article>;
}

function ProductDetails({ product }: { readonly product: BrowsingHistoryProduct }) {
  const stars = product.ratingAverage === null ? 0 : Math.round(product.ratingAverage);
  return <><div className="mb-2 flex items-center gap-1 text-xs"><span className="tracking-[-1px] text-[#fa8232]">{'★'.repeat(stars)}<span className="text-[#adb7bc]">{'★'.repeat(5 - stars)}</span></span><span className="text-[#77878f]">({product.reviewCount})</span></div><h3 className="line-clamp-2 min-h-10 text-sm leading-5">{product.name}</h3><div className="mt-3 flex items-center gap-2 font-semibold text-[#2da5f3]">{product.compareAtPrice !== null && <span className="text-sm font-normal text-[#929fa5] line-through">{money.format(product.compareAtPrice / 100)}</span>}<span>{money.format(product.price / 100)}</span></div></>;
}

function EmptyState({ enabled, filtered, onClear }: { readonly enabled: boolean; readonly filtered: boolean; readonly onClear: () => void }) {
  if (filtered) return <PanelState message="No browsing history matches your filters." action="Clear filters" onAction={onClear}/>;
  if (!enabled) return <PanelState message="Browsing history is off. Turn it on to save future product views."/>;
  return <PanelState message="You have no browsing history yet." action="Browse products" href="/shop"/>;
}
function PanelState({ message, action, onAction, href, busy = false }: { readonly message: string; readonly action?: string; readonly onAction?: () => void; readonly href?: string; readonly busy?: boolean }) { return <div className="rounded-sm border border-[#e4e7e9] bg-[#fafafa] p-12 text-center" role={busy ? 'status' : undefined} aria-busy={busy}><p>{message}</p>{action && href && <Link to={href} className="mt-5 inline-block bg-[#fa8232] px-6 py-3 font-semibold text-white">{action}</Link>}{action && onAction && <button type="button" onClick={onAction} className="mt-5 bg-[#fa8232] px-6 py-3 font-semibold text-white">{action}</button>}</div>; }
function Notice({ message, action, onAction }: { readonly message: string; readonly action: string; readonly onAction: () => void }) { return <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded border border-[#f5c2c7] bg-red-50 p-4 text-sm text-red-800" role="alert"><span>{message}</span><button type="button" onClick={onAction} className="font-semibold underline">{action}</button></div>; }

function groupEntries(entries: BrowsingHistoryEntry[]): Array<[string, BrowsingHistoryEntry[]]> { const groups = new Map<string, BrowsingHistoryEntry[]>(); for (const entry of entries) groups.set(entry.viewDate, [...(groups.get(entry.viewDate) ?? []), entry]); return [...groups.entries()]; }
function formatHeading(value: string): string { return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00.000Z`)).toUpperCase(); }
function updateFilters(setParams: ReturnType<typeof useSearchParams>[1], q: string, date: string): void { const next = new URLSearchParams(); if (q) next.set('q', q); if (date) next.set('date', date); setParams(next); }
function toApiDate(value: string): string | undefined { const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value); if (!match) return undefined; const result = `${match[3]}-${match[2]}-${match[1]}`; const date = new Date(`${result}T00:00:00.000Z`); return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === result ? result : undefined; }
function fromApiDate(value: string): string { const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value); return match ? `${match[3]}/${match[2]}/${match[1]}` : value; }
function asHistoryError(value: unknown): BrowsingHistoryUiError { return isBrowsingHistoryUiError(value) ? value : { kind: 'shape', message: 'Unable to load browsing history. Please try again.' }; }
