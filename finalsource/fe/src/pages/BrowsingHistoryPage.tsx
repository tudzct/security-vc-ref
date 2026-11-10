import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { getCurrentSession, toSafeApiError } from '../api/auth';
import {
  getBrowsingHistory,
  MalformedBrowsingHistoryResponseError,
  setBrowsingHistoryPreference,
  type BrowsingHistoryEntry,
} from '../api/browsingHistory';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import { useAuth } from '../context/AuthContext';
import dashboardIcon from '../assets/clicon/4c7c7.svg';
import orderIcon from '../assets/clicon/a3686.svg';
import trackIcon from '../assets/clicon/d08ff.svg';
import cartIcon from '../assets/clicon/e3259.svg';
import wishlistIcon from '../assets/clicon/13dd3.svg';
import compareIcon from '../assets/clicon/5ef30.svg';
import addressIcon from '../assets/clicon/562c1.svg';
import historyIcon from '../assets/clicon/648f7.svg';
import settingsIcon from '../assets/clicon/ca5f6.svg';
import logoutIcon from '../assets/clicon/e7c66.svg';

type LoadState = 'loading' | 'ready' | 'failed';
type SwitchState = 'idle' | 'saving' | 'unresolved';
interface SidebarItem { readonly label: string; readonly icon: string; readonly to?: string; readonly active?: boolean }

const uuidDate = /^\d{4}-\d{2}-\d{2}$/;
const money = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);

const sidebar: readonly SidebarItem[] = [
  { label: 'Dashboard', icon: dashboardIcon, to: '/account/dashboard' },
  { label: 'Order History', icon: orderIcon, to: '/account/orders' },
  { label: 'Track Order', icon: trackIcon, to: '/track-order' },
  { label: 'Shopping Cart', icon: cartIcon, to: '/cart' },
  { label: 'Wishlist', icon: wishlistIcon, to: '/wishlist' },
  { label: 'Compare', icon: compareIcon, to: '/compare' },
  { label: 'Cards & Address', icon: addressIcon },
  { label: 'Browsing History', icon: historyIcon, to: '/account/browsing-history', active: true },
  { label: 'Setting', icon: settingsIcon, to: '/account/settings' },
  { label: 'Log-out', icon: logoutIcon },
];

export function BrowsingHistoryPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { setAuthenticated, clearAuthentication } = useAuth();
  const generation = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const query = normalizeQuery(searchParams.get('q'));
  const date = normalizeDate(searchParams.get('date'));
  const [draftQuery, setDraftQuery] = useState(query);
  const [entries, setEntries] = useState<readonly BrowsingHistoryEntry[]>([]);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [revision, setRevision] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [loadMorePending, setLoadMorePending] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState('');
  const [stale, setStale] = useState(false);
  const [message, setMessage] = useState('');
  const [switchState, setSwitchState] = useState<SwitchState>('idle');
  const [switchFeedback, setSwitchFeedback] = useState('');

  const leaveUnauthenticated = useCallback(() => {
    generation.current += 1;
    abortRef.current?.abort();
    setEntries([]);
    setEnabled(null);
    setRevision(null);
    clearAuthentication();
    navigate('/sign-in', { replace: true });
  }, [clearAuthentication, navigate]);

  const loadFirstPage = useCallback(async (purpose: 'normal' | 'preference-refresh' | 'reconcile' = 'normal'): Promise<boolean> => {
    const requestGeneration = ++generation.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoadState('loading');
    setMessage('');
    setLoadMoreError('');
    setStale(false);
    try {
      const session = await getCurrentSession();
      if (requestGeneration !== generation.current) return false;
      setAuthenticated(session.data);
      const response = await getBrowsingHistory({ q: query || undefined, date: date || undefined, page: 1 }, controller.signal);
      if (requestGeneration !== generation.current) return false;
      setEntries(response.data.entries);
      setEnabled(response.data.enabled);
      setRevision(response.data.revision);
      setPage(1);
      setHasMore(response.data.hasMore);
      setTotalItems(response.data.totalItems);
      setLoadState('ready');
      if (purpose === 'reconcile') { setSwitchState('idle'); setSwitchFeedback('Browsing history preference reconciled.'); }
      return true;
    } catch (error: unknown) {
      if (axios.isCancel(error) || requestGeneration !== generation.current) return false;
      const safe = toSafeApiError(error);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') { leaveUnauthenticated(); return false; }
      setLoadState('failed');
      setMessage(historyFailure(error));
      if (purpose === 'preference-refresh') setSwitchFeedback('Preference saved, but browsing history could not be refreshed. Retry the page load.');
      return false;
    }
  }, [date, leaveUnauthenticated, query, setAuthenticated]);

  useEffect(() => {
    setDraftQuery(query);
    void loadFirstPage();
    return () => { generation.current += 1; abortRef.current?.abort(); };
  }, [loadFirstPage, query]);

  const groups = useMemo(() => {
    const result: { date: string; entries: BrowsingHistoryEntry[] }[] = [];
    for (const entry of entries) {
      const last = result[result.length - 1];
      if (last?.date === entry.viewDate) last.entries.push(entry);
      else result.push({ date: entry.viewDate, entries: [entry] });
    }
    return result;
  }, [entries]);

  const applySearch = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const normalized = normalizeQuery(draftQuery);
    if ([...normalized].length > 100) { setMessage('Search must contain at most 100 characters.'); return; }
    setSearchParams(toParams(normalized, date));
  };

  const changeDate = (value: string): void => setSearchParams(toParams(query, normalizeDate(value)));
  const clearFilters = (): void => { setDraftQuery(''); setSearchParams({}); };

  const loadMore = async (): Promise<void> => {
    if (!hasMore || loadMorePending || revision === null || stale) return;
    setLoadMorePending(true);
    setLoadMoreError('');
    const nextPage = page + 1;
    try {
      const response = await getBrowsingHistory({ q: query || undefined, date: date || undefined, page: nextPage, revision });
      if (response.data.revision !== revision) throw new MalformedBrowsingHistoryResponseError();
      setEntries((current) => [...current, ...response.data.entries]);
      setPage(nextPage);
      setHasMore(response.data.hasMore);
      setTotalItems(response.data.totalItems);
    } catch (error: unknown) {
      const safe = toSafeApiError(error);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') leaveUnauthenticated();
      else if (safe.statusCode === 409 || safe.code === 'HISTORY_CHANGED') { setStale(true); setLoadMoreError('Your browsing history changed. Reload to see the latest entries.'); }
      else setLoadMoreError(historyFailure(error));
    } finally { setLoadMorePending(false); }
  };

  const savePreference = async (): Promise<void> => {
    if (enabled === null || switchState !== 'idle') return;
    const desired = !enabled;
    setSwitchState('saving');
    setSwitchFeedback('Saving preference…');
    try {
      const response = await setBrowsingHistoryPreference({ enabled: desired });
      setEnabled(response.data.enabled);
      setRevision(response.data.revision);
      setSwitchFeedback(`Browsing history turned ${response.data.enabled ? 'on' : 'off'}.`);
      setSwitchState('idle');
      await loadFirstPage('preference-refresh');
    } catch (error: unknown) {
      const safe = toSafeApiError(error);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') { leaveUnauthenticated(); return; }
      if (!safe.hasResponse || safe.code === 'MALFORMED_RESPONSE' || error instanceof MalformedBrowsingHistoryResponseError) {
        setSwitchState('unresolved');
        setSwitchFeedback('The preference result could not be confirmed. Reload it before trying again.');
      } else {
        setSwitchState('idle');
        setSwitchFeedback(safe.message);
      }
    }
  };

  return <CliconAuthLayout trail={[{ label: 'Home', to: '/' }, 'User Account', 'Browsing History']} mainClassName="browsing-history-main">
    <div className="browsing-history-shell">
      <aside className="account-sidebar" aria-label="Account navigation">{sidebar.map((item) => item.to ? <Link key={item.label} to={item.to} aria-current={item.active ? 'page' : undefined} className={item.active ? 'active' : ''}><img src={item.icon} alt="" />{item.label}</Link> : <button key={item.label} type="button" disabled><img src={item.icon} alt="" />{item.label}</button>)}</aside>
      <section className="history-content" aria-labelledby="history-heading">
        <header className="history-heading"><h1 id="history-heading">Browsing History</h1><div className="history-preference"><span>Turn Browsing History {enabled ? 'off' : 'on'}</span><button type="button" role="switch" aria-checked={enabled ?? false} aria-label={`Browsing history is ${enabled ? 'on' : 'off'}${switchState === 'saving' ? ', saving' : switchState === 'unresolved' ? ', unresolved' : ''}`} disabled={enabled === null || switchState !== 'idle'} className={enabled ? 'on' : ''} onClick={() => void savePreference()}><i /></button></div></header>
        <div className="history-feedback" aria-live="polite">{switchFeedback && <span>{switchFeedback}</span>}{switchState === 'unresolved' && <button type="button" onClick={() => void loadFirstPage('reconcile')}>Reload preference</button>}</div>
        <div className="history-filters"><form onSubmit={applySearch}><input value={draftQuery} onChange={(event) => setDraftQuery(event.target.value)} placeholder="Search in browsing history" aria-label="Search in browsing history" /><button type="submit" disabled={loadState === 'loading'} aria-label="Search browsing history">⌕</button></form><label><span>Date</span><input type="date" value={date} onChange={(event) => changeDate(event.target.value)} aria-label="Filter browsing history by date in UTC" /><small>Dates shown in UTC</small></label></div>
        {loadState === 'loading' && <div className="history-state" role="status">Loading browsing history…</div>}
        {loadState === 'failed' && <div className="history-state"><p role="alert">{message}</p><button type="button" onClick={() => void loadFirstPage()}>RETRY</button></div>}
        {loadState === 'ready' && entries.length === 0 && <div className="history-state history-empty"><p>{query || date ? 'No browsing history matches your filters.' : enabled === false ? 'Browsing history is off. Turn it on to save future product views.' : 'You have no browsing history yet.'}</p>{query || date ? <button type="button" onClick={clearFilters}>Clear filters</button> : <Link to="/shop">Browse products</Link>}</div>}
        {loadState === 'ready' && groups.map((group) => <section className="history-group" key={group.date}><h2>{formatUtcDate(group.date)}</h2><div className="history-grid">{group.entries.map((entry) => <HistoryCard key={entry.id} entry={entry} />)}</div></section>)}
        {loadState === 'ready' && entries.length > 0 && <footer className="history-pagination"><span>{totalItems} {totalItems === 1 ? 'item' : 'items'}</span>{loadMoreError && <p role="alert">{loadMoreError}</p>}{stale ? <button type="button" onClick={() => void loadFirstPage()}>RELOAD HISTORY</button> : hasMore ? <button type="button" disabled={loadMorePending} onClick={() => void loadMore()}>{loadMorePending ? 'LOADING…' : loadMoreError ? 'RETRY LOAD MORE' : 'LOAD MORE'}</button> : null}</footer>}
      </section>
    </div>
  </CliconAuthLayout>;
}

function HistoryCard({ entry }: { readonly entry: BrowsingHistoryEntry }) {
  const product = entry.product;
  const image = product?.imageUrl || entry.savedImageUrl;
  const content = <>{product?.badge && <span className="history-badge">{product.badge}</span>}<div className="history-card-image">{image ? <img src={image} alt="" onError={(event) => { event.currentTarget.hidden = true; }} /> : <span aria-label="Image unavailable">Image unavailable</span>}</div><h3>{product?.name ?? entry.savedName}</h3>{product ? <><div className="history-rating"><span aria-label={product.ratingAverage === null ? 'Not rated' : `${product.ratingAverage} out of 5 stars`}>★★★★★</span><small>({product.reviewCount.toLocaleString()})</small></div><div className="history-price"><strong>{money(product.price)}</strong>{product.compareAtPrice !== null && product.compareAtPrice > product.price && <del>{money(product.compareAtPrice)}</del>}</div></> : <span className="history-unavailable">Unavailable</span>}</>;
  return product ? <Link className="history-card" to={`/products/${encodeURIComponent(product.slug)}`}>{content}</Link> : <article className="history-card unavailable">{content}</article>;
}

function historyFailure(error: unknown): string {
  if (error instanceof MalformedBrowsingHistoryResponseError) return 'Unable to load browsing history. Please try again.';
  const safe = toSafeApiError(error);
  if (!safe.hasResponse) return 'Unable to connect. Please check your connection and try again.';
  if (safe.code === 'MALFORMED_RESPONSE') return 'Unable to load browsing history. Please try again.';
  return safe.message;
}

function normalizeQuery(value: string | null): string { return (value ?? '').trim(); }
function normalizeDate(value: string | null): string {
  if (!value || !uuidDate.test(value)) return '';
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value ? value : '';
}
function toParams(q: string, date: string): Record<string, string> { return { ...(q ? { q } : {}), ...(date ? { date } : {}) }; }
function formatUtcDate(value: string): string { return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(`${value}T00:00:00.000Z`)); }
