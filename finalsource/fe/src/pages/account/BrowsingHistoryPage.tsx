import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import axios from 'axios';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getCurrentSession } from '../../api/auth';
import { getBrowsingHistory, setBrowsingHistoryPreference, type BrowsingHistoryEntry, type BrowsingHistoryPayload } from '../../api/browsingHistory';
import type { ApiError, CurrentSession } from '../../api/types';
import { AccountNavigation } from '../../components/account/AccountNavigation';

function apiMessage(error: unknown): { message: string; status?: number } {
  if (axios.isAxiosError<ApiError>(error)) {
    const message = error.response?.data.message;
    if (typeof message === 'string') return { message, status: error.response?.status };
  }
  return { message: 'Unable to load browsing history. Please try again.' };
}

function money(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value / 100);
}

function displayDate(value: string): string {
  if (value === new Date().toISOString().slice(0, 10)) return 'Today';
  const date = new Date(`${value}T00:00:00.000Z`);
  return new Intl.DateTimeFormat('en-US', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}

function dateInputValue(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : '';
}

function parseDateInput(value: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!match) return null;
  const isoDate = `${match[3]}-${match[2]}-${match[1]}`;
  const parsed = new Date(`${isoDate}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === isoDate ? isoDate : null;
}

function ProductHistoryCard({ entry }: { entry: BrowsingHistoryEntry }) {
  const product = entry.product;
  const image = product?.imageUrl || entry.savedImageUrl;
  const [imageUnavailable, setImageUnavailable] = useState(!image);
  useEffect(() => setImageUnavailable(!image), [image]);
  const card = <>
    <span className="relative flex h-[180px] items-center justify-center bg-white p-4">
      {image && !imageUnavailable ? <img src={image} alt="" loading="lazy" onError={() => setImageUnavailable(true)} className="h-full w-full object-contain" /> : <span role="img" aria-label="Product image unavailable" className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-[2px] bg-[#f2f4f5] text-[#77878f]"><span aria-hidden="true" className="text-4xl">▧</span><span className="text-xs">Image unavailable</span></span>}
      {product?.badge && <span className="absolute left-3 top-3 rounded-[2px] bg-[#ee5858] px-2 py-1 text-xs font-semibold text-white">{product.badge}</span>}
      {!product && <span className="absolute left-3 top-3 rounded-[2px] bg-[#77878f] px-2 py-1 text-xs font-semibold text-white">Unavailable</span>}
    </span>
    <span className="flex min-h-[142px] flex-col p-4">
      <span className="line-clamp-2 min-h-10 text-sm leading-5 text-[#191c1f]">{product?.name ?? entry.savedName}</span>
      {product ? <>
        <span className="mt-2 flex items-baseline gap-2"><span className="font-semibold text-[#2da5f3]">{money(product.price)}</span>{product.compareAtPrice !== null && <span className="text-xs text-[#77878f] line-through">{money(product.compareAtPrice)}</span>}</span>
        <span className="mt-2 text-xs text-[#77878f]">{product.ratingAverage === null ? 'No reviews' : `★ ${product.ratingAverage.toFixed(1)} (${product.reviewCount})`}</span>
        <span className="mt-auto pt-3 text-xs text-[#5f6c72]">Viewed {new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(entry.lastViewedAt))} UTC</span>
      </> : <span className="mt-auto pt-3 text-xs text-[#77878f]">Unavailable</span>}
    </span>
  </>;
  return product
    ? <Link to={`/products/${encodeURIComponent(product.slug)}`} className="group overflow-hidden rounded-[3px] border border-[#e4e7e9] transition-colors hover:border-[#fa8232] focus:outline-none focus:ring-2 focus:ring-[#fa8232]">{card}</Link>
    : <article aria-label={`${entry.savedName}, unavailable product`} className="overflow-hidden rounded-[3px] border border-[#e4e7e9]">{card}</article>;
}

export function BrowsingHistoryPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [session, setSession] = useState<CurrentSession | null>(null);
  const [payload, setPayload] = useState<BrowsingHistoryPayload | null>(null);
  const payloadRef = useRef<BrowsingHistoryPayload | null>(null);
  const [entries, setEntries] = useState<BrowsingHistoryEntry[]>([]);
  const [qDraft, setQDraft] = useState('');
  const [dateDraft, setDateDraft] = useState(dateInputValue(searchParams.get('date') ?? ''));
  const [dateInputError, setDateInputError] = useState('');
  const q = searchParams.get('q')?.trim() ?? '';
  const date = searchParams.get('date') ?? '';
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pageError, setPageError] = useState('');
  const [pageErrorNeedsReload, setPageErrorNeedsReload] = useState(false);
  const [preferenceBusy, setPreferenceBusy] = useState(false);
  const [preferenceUnresolved, setPreferenceUnresolved] = useState(false);
  const [error, setError] = useState('');
  const [preferenceError, setPreferenceError] = useState('');
  const requestId = useRef(0);

  const loadPage = useCallback(async (reset = true) => {
    const id = ++requestId.current;
    const currentPayload = payloadRef.current;
    const page = reset ? 1 : (currentPayload?.page ?? 1) + 1;
    if (reset) { setLoading(true); setError(''); } else setLoadingMore(true);
    setPageError('');
    setPageErrorNeedsReload(false);
    try {
      const current = await getCurrentSession();
      if (id !== requestId.current) return;
      setSession(current.data);
      const result = await getBrowsingHistory({ ...(q ? { q } : {}), ...(date ? { date } : {}), page, ...(page > 1 && currentPayload ? { revision: currentPayload.revision } : {}) });
      if (id !== requestId.current) return;
      const next = result.data;
      if (!next || typeof next.enabled !== 'boolean' || !Number.isSafeInteger(next.revision) || !Array.isArray(next.entries) || typeof next.hasMore !== 'boolean') throw new Error('Malformed browsing history response');
      setPayload(next);
      payloadRef.current = next;
      setPreferenceUnresolved(false);
      setPreferenceError('');
      setEntries((previous) => reset ? next.entries : [...previous, ...next.entries]);
    } catch (cause) {
      if (id !== requestId.current) return;
      const api = apiMessage(cause);
      if (api.status === 401) {
        setSession(null);
        setPayload(null);
        payloadRef.current = null;
        setEntries([]);
        navigate('/sign-in', { replace: true });
      } else if (reset) setError(api.message);
      else {
        setPageError(api.message);
        setPageErrorNeedsReload(api.status === 409);
      }
    } finally {
      if (id === requestId.current) { setLoading(false); setLoadingMore(false); }
    }
  }, [date, navigate, q]);

  useEffect(() => {
    setQDraft(q);
    setDateDraft(dateInputValue(date));
    setDateInputError('');
    void loadPage(true);
    return () => { requestId.current += 1; };
  }, [date, loadPage, q]);

  const groups = useMemo(() => {
    const byDate = new Map<string, BrowsingHistoryEntry[]>();
    for (const entry of entries) byDate.set(entry.viewDate, [...(byDate.get(entry.viewDate) ?? []), entry]);
    return [...byDate.entries()].sort(([left], [right]) => right.localeCompare(left));
  }, [entries]);

  async function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams(searchParams);
    const trimmed = qDraft.trim();
    if (trimmed) next.set('q', trimmed); else next.delete('q');
    setSearchParams(next);
  }

  function clearFilters() {
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    next.delete('date');
    setSearchParams(next);
  }

  async function togglePreference() {
    if (!payload || preferenceBusy || preferenceUnresolved) return;
    setPreferenceBusy(true);
    setPreferenceError('');
    try {
      const response = await setBrowsingHistoryPreference(!payload.enabled);
      setPayload((previous) => previous ? { ...previous, enabled: response.data.enabled, revision: response.data.revision } : previous);
      setPreferenceUnresolved(false);
    } catch (cause) {
      const api = apiMessage(cause);
      if (api.status === 401) {
        setSession(null);
        setPayload(null);
        payloadRef.current = null;
        setEntries([]);
        navigate('/sign-in', { replace: true });
      } else {
        setPreferenceUnresolved(true);
        setPreferenceError(api.message);
      }
    } finally { setPreferenceBusy(false); }
  }

  const authenticated = session !== null;
  return <main className="mx-auto max-w-[1320px] px-5 py-8 xl:px-0">
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[264px_minmax(0,1fr)]">
      <AccountNavigation active="browsing-history" />
      <section className="min-w-0 rounded-[4px] border border-[#e4e7e9] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e4e7e9] px-5 py-5 sm:px-6">
          <div><h1 className="text-lg font-semibold text-[#191c1f]">Browsing History</h1><p className="mt-1 text-sm text-[#77878f]">Products you viewed recently</p></div>
          {payload && <label className="flex cursor-pointer items-center gap-3 text-sm text-[#5f6c72]">Save browsing history
            <input type="checkbox" role="switch" aria-label="Save browsing history" checked={payload.enabled} disabled={preferenceBusy || preferenceUnresolved} onChange={() => void togglePreference()} className="peer sr-only" />
            <span aria-hidden="true" className={'relative h-6 w-11 rounded-full transition-colors after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform after:content-[\'\'] ' + (payload.enabled ? 'bg-[#fa8232] after:translate-x-5' : 'bg-[#aeb7bc]')} />
          </label>}
        </div>
        {preferenceError && <div role="alert" className="flex flex-wrap items-center gap-3 px-6 pt-4 text-sm text-[#d93025]"><span>{preferenceError} The saved value is unconfirmed.</span>{preferenceUnresolved && <button type="button" onClick={() => void loadPage(true)} className="font-semibold text-[#1b6392] underline">Check saved preference</button>}</div>}
        <div className="grid grid-cols-1 gap-3 border-b border-[#e4e7e9] p-5 sm:grid-cols-[minmax(0,1fr)_240px] sm:px-6">
          <form onSubmit={submitSearch} className="flex gap-2"><label className="sr-only" htmlFor="history-search">Search viewed products</label><input id="history-search" type="search" maxLength={100} value={qDraft} onChange={(event) => setQDraft(event.target.value)} placeholder="Search your history" className="min-w-0 flex-1 rounded-[3px] border border-[#e4e7e9] px-3 py-2.5 text-sm outline-none focus:border-[#fa8232]" /><button type="submit" className="rounded-[3px] bg-[#fa8232] px-4 text-sm font-semibold text-white hover:bg-[#e66d20]">Search</button></form>
          <div><label className="sr-only" htmlFor="history-date">Filter by date in DD/MM/YYYY format (UTC)</label><input id="history-date" type="text" inputMode="numeric" autoComplete="off" placeholder="DD/MM/YYYY" value={dateDraft} aria-describedby="history-date-help history-date-error" aria-invalid={Boolean(dateInputError)} onChange={(event) => { const value = event.target.value; setDateDraft(value); setDateInputError(''); const next = new URLSearchParams(searchParams); if (!value.trim()) next.delete('date'); else { const parsed = parseDateInput(value); if (parsed) next.set('date', parsed); } if (!value.trim() || parseDateInput(value)) setSearchParams(next); }} onBlur={() => { if (dateDraft.trim() && !parseDateInput(dateDraft)) setDateInputError('Enter a valid date as DD/MM/YYYY.'); }} className="w-full rounded-[3px] border border-[#e4e7e9] px-3 py-2.5 text-sm text-[#5f6c72] outline-none focus:border-[#fa8232]" /><p id="history-date-help" className="mt-1 text-xs text-[#77878f]">Dates shown in UTC</p>{dateInputError && <p id="history-date-error" role="alert" className="mt-1 text-xs text-[#d93025]">{dateInputError}</p>}</div>
        </div>
        {loading ? <p role="status" className="px-6 py-12 text-center text-sm text-[#77878f]">Loading browsing history…</p> : error ? <div className="px-6 py-12 text-center"><p role="alert" className="text-sm text-[#d93025]">{error}</p><button type="button" onClick={() => void loadPage(true)} className="mt-4 rounded-[3px] border border-[#e4e7e9] px-4 py-2 text-sm font-medium text-[#191c1f]">Try again</button></div> : !authenticated ? null : !payload?.enabled ? <div className="px-6 py-14 text-center"><h2 className="font-medium text-[#191c1f]">Browsing history is off</h2><p className="mt-2 text-sm text-[#77878f]">Turn on Save browsing history to record products you view.</p></div> : entries.length === 0 ? <div className="px-6 py-14 text-center"><h2 className="font-medium text-[#191c1f]">{q || date ? 'No matching products' : 'No browsing history yet'}</h2><p className="mt-2 text-sm text-[#77878f]">{q || date ? 'Try changing your search or date filter.' : 'Products you view will appear here.'}</p>{(q || date) && <button type="button" onClick={clearFilters} className="mt-4 rounded-[3px] font-semibold text-[#fa8232] underline focus:outline-none focus:ring-2 focus:ring-[#fa8232]">Clear filters</button>}</div> : <div className="space-y-8 p-5 sm:p-6">
          {groups.map(([day, items]) => <section key={day}><h2 className="mb-4 text-base font-semibold text-[#191c1f]">{displayDate(day)}</h2><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{items.map((entry) => <ProductHistoryCard key={entry.id} entry={entry} />)}</div></section>)}
          {pageError && <div role="alert" className="flex flex-wrap items-center justify-center gap-3 text-center text-sm text-[#d93025]"><span>{pageError}</span><button type="button" disabled={loadingMore} onClick={() => void loadPage(pageErrorNeedsReload)} className="font-semibold text-[#1b6392] underline disabled:opacity-60">{pageErrorNeedsReload ? 'Reload browsing history' : 'Retry Load more'}</button></div>}
          {payload.hasMore && !pageError && <div className="text-center"><button type="button" disabled={loadingMore} onClick={() => void loadPage(false)} className="rounded-[3px] border border-[#e4e7e9] px-6 py-3 text-sm font-semibold text-[#191c1f] hover:border-[#fa8232] disabled:opacity-60">{loadingMore ? 'Loading…' : 'Load more'}</button></div>}
        </div>}
      </section>
    </div>
  </main>;
}
