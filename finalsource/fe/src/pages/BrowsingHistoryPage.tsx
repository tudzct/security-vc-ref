import { useCallback, useEffect, useMemo, useState } from 'react';
import { AxiosError } from 'axios';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../api/auth';
import { browsingHistoryApi, type BrowsingHistoryEntry, type BrowsingHistoryPage as HistoryPageData, type BrowsingHistoryProduct } from '../api/browsing-history';
import { Breadcrumb } from '../components/auth/Breadcrumb';
import { AccountSidebar } from '../components/account/AccountSidebar';
import { useAuth } from '../context/useAuth';
import './browsing-history.css';

type ApiErrorBody = { message?: unknown };

function safeError(error: unknown): string {
  if (error instanceof AxiosError) {
    const body = error.response?.data as ApiErrorBody | undefined;
    if (body && typeof body.message === 'string') return body.message;
  }
  return 'Unable to load browsing history. Please try again.';
}

function responseIsValid(value: unknown): value is HistoryPageData {
  if (typeof value !== 'object' || value === null) return false;
  const page = value as Record<string, unknown>;
  if (typeof page.enabled !== 'boolean' || typeof page.revision !== 'number' || !Number.isSafeInteger(page.revision) || page.revision < 0
    || page.timeZone !== 'UTC' || typeof page.page !== 'number' || !Number.isSafeInteger(page.page)
    || page.pageSize !== 20 || typeof page.totalItems !== 'number' || !Number.isSafeInteger(page.totalItems)
    || typeof page.hasMore !== 'boolean' || !Array.isArray(page.entries)) return false;
  return page.entries.every((entry) => {
    if (typeof entry !== 'object' || entry === null) return false;
    const item = entry as Record<string, unknown>;
    return typeof item.id === 'string' && typeof item.viewDate === 'string' && typeof item.lastViewedAt === 'string'
      && typeof item.productId === 'string' && typeof item.savedName === 'string'
      && (item.savedImageUrl === null || typeof item.savedImageUrl === 'string')
      && (item.product === null || isProduct(item.product));
  });
}

function isProduct(value: unknown): value is BrowsingHistoryProduct {
  if (typeof value !== 'object' || value === null) return false;
  const product = value as Record<string, unknown>;
  return typeof product.id === 'string' && typeof product.slug === 'string' && typeof product.name === 'string'
    && typeof product.imageUrl === 'string' && typeof product.price === 'number'
    && (product.compareAtPrice === null || typeof product.compareAtPrice === 'number')
    && product.currency === 'USD' && (product.ratingAverage === null || typeof product.ratingAverage === 'number')
    && typeof product.reviewCount === 'number' && (product.badge === null || typeof product.badge === 'string');
}

function validDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function formatHistoryDate(date: string): string {
  const instant = new Date(`${date}T00:00:00.000Z`);
  const month = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(instant).toUpperCase();
  return `${instant.getUTCDate()} ${month}, ${instant.getUTCFullYear()}`;
}

function formatPrice(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(cents / 100);
}

function groupByDate(entries: BrowsingHistoryEntry[]): Array<[string, BrowsingHistoryEntry[]]> {
  const groups = new Map<string, BrowsingHistoryEntry[]>();
  for (const entry of entries) {
    const group = groups.get(entry.viewDate) ?? [];
    group.push(entry);
    groups.set(entry.viewDate, group);
  }
  return [...groups.entries()];
}

function HistoryProductCard({ entry }: { entry: BrowsingHistoryEntry }) {
  const product = entry.product;
  const imageUrl = product?.imageUrl || entry.savedImageUrl || '/product-placeholder.svg';
  const title = product?.name ?? entry.savedName;
  const rating = product?.ratingAverage;
  const stars = rating === null || rating === undefined ? 0 : Math.max(0, Math.min(5, Math.round(rating)));
  const content = <>
    <div className="history-product-media">
      {product?.badge && <span className="history-product-badge">{product.badge}</span>}
      {!product && <span className="history-product-badge history-product-unavailable">Unavailable</span>}
      <img src={imageUrl} alt={title} onError={(event) => {
        if (!event.currentTarget.src.endsWith('/product-placeholder.svg')) event.currentTarget.src = '/product-placeholder.svg';
      }} />
    </div>
    {product ? <>
      <div className="history-product-rating" aria-label={rating === null ? 'No ratings' : `Rated ${rating} out of 5`}>
        <span aria-hidden="true">{'★'.repeat(stars)}<span className="history-empty-stars">{'☆'.repeat(5 - stars)}</span></span>
        <small>({product.reviewCount})</small>
      </div>
      <p className="history-product-name">{title}</p>
      <p className="history-product-price">
        {product.compareAtPrice !== null && product.compareAtPrice > product.price && <del>{formatPrice(product.compareAtPrice)}</del>}
        <span>{formatPrice(product.price)}</span>
      </p>
    </> : <p className="history-product-name history-unavailable-name">{title}</p>}
  </>;

  return product
    ? <Link className="history-product-card" to={`/products/${encodeURIComponent(product.slug)}`}>{content}</Link>
    : <div className="history-product-card history-product-card-unavailable">{content}</div>;
}

export function BrowsingHistoryPage() {
  const navigate = useNavigate();
  const { clearAuth, setAuth } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryText = searchParams.get('q')?.trim() ?? '';
  const date = searchParams.get('date') ?? '';
  const queryKey = useMemo(() => JSON.stringify([queryText, date]), [date, queryText]);
  const [searchText, setSearchText] = useState(queryText);
  const [sessionStatus, setSessionStatus] = useState<'checking' | 'ready' | 'error'>('checking');
  const [sessionRetry, setSessionRetry] = useState(0);
  const [history, setHistory] = useState<HistoryPageData | null>(null);
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState('');
  const [moreError, setMoreError] = useState('');
  const [stalePage, setStalePage] = useState(false);
  const [morePending, setMorePending] = useState(false);
  const [preferencePending, setPreferencePending] = useState(false);
  const [preferenceUnresolved, setPreferenceUnresolved] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => { setSearchText(queryText); }, [queryText]);

  useEffect(() => {
    let active = true;
    setSessionStatus('checking');
    void authApi.session().then((result) => {
      if (!active) return;
      setAuth({ user: result.data.user, session: result.data.session });
      setSessionStatus('ready');
    }).catch((error: unknown) => {
      if (!active) return;
      if (error instanceof AxiosError && error.response?.status === 401) {
        clearAuth();
        navigate('/sign-in', { replace: true });
        return;
      }
      setSessionStatus('error');
      setPageError(safeError(error));
    });
    return () => { active = false; };
  }, [clearAuth, navigate, sessionRetry, setAuth]);

  useEffect(() => {
    if (sessionStatus !== 'ready') return;
    const [q, selectedDate] = JSON.parse(queryKey) as [string, string];
    if (Array.from(q).length > 100 || (selectedDate !== '' && !validDate(selectedDate))) {
      setHistory(null);
      setLoading(false);
      setPageError('Please correct the highlighted fields.');
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setPageError('');
    setMoreError('');
    setStalePage(false);
    setHistory(null);
    void browsingHistoryApi.getPage({ q: q || undefined, date: selectedDate || undefined, page: 1 }, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        if (!responseIsValid(result) || result.page !== 1) throw new Error('Invalid browsing history response.');
        setHistory(result);
        setPreferenceUnresolved(false);
        setLoading(false);
      }).catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof AxiosError && error.response?.status === 401) {
          clearAuth();
          navigate('/sign-in', { replace: true });
          return;
        }
        setPageError(safeError(error));
        setLoading(false);
      });
    return () => controller.abort();
  }, [clearAuth, navigate, queryKey, refreshVersion, sessionStatus]);

  const updateFilters = useCallback((nextQ: string, nextDate: string) => {
    const params = new URLSearchParams();
    const q = nextQ.trim();
    if (q) params.set('q', q);
    if (nextDate) params.set('date', nextDate);
    setSearchParams(params, { replace: true });
  }, [setSearchParams]);

  const loadMore = useCallback(async () => {
    if (!history?.hasMore || morePending || stalePage) return;
    setMorePending(true);
    setMoreError('');
    try {
      const [q, selectedDate] = JSON.parse(queryKey) as [string, string];
      const next = await browsingHistoryApi.getPage({ q: q || undefined, date: selectedDate || undefined, page: history.page + 1, revision: history.revision }, new AbortController().signal);
      if (!responseIsValid(next) || next.page !== history.page + 1 || next.revision !== history.revision) throw new Error('Invalid browsing history response.');
      setHistory((current) => current ? { ...next, entries: [...current.entries, ...next.entries] } : next);
    } catch (error: unknown) {
      if (error instanceof AxiosError && error.response?.status === 401) {
        clearAuth();
        navigate('/sign-in', { replace: true });
      } else if (error instanceof AxiosError && error.response?.status === 409) {
        setStalePage(true);
        setMoreError('Your browsing history changed. Reload to see the latest entries.');
      } else {
        setMoreError(safeError(error));
      }
    } finally {
      setMorePending(false);
    }
  }, [clearAuth, history, morePending, navigate, queryKey, stalePage]);

  async function togglePreference() {
    if (!history || preferencePending || preferenceUnresolved) return;
    setPreferencePending(true);
    setPageError('');
    try {
      const result = await browsingHistoryApi.setPreference(!history.enabled);
      if (typeof result.enabled !== 'boolean' || !Number.isSafeInteger(result.revision) || result.revision < 0) throw new Error('Invalid preference response.');
      setHistory((current) => current ? { ...current, enabled: result.enabled, revision: result.revision } : current);
      setPreferenceUnresolved(false);
      setRefreshVersion((version) => version + 1);
    } catch (error: unknown) {
      if (error instanceof AxiosError && error.response?.status === 401) {
        clearAuth();
        navigate('/sign-in', { replace: true });
      } else {
        setPreferenceUnresolved(true);
        setPageError(safeError(error));
        setRefreshVersion((version) => version + 1);
      }
    } finally {
      setPreferencePending(false);
    }
  }

  const groups = history ? groupByDate(history.entries) : [];
  const noFilter = !queryText && !date;
  const emptyMessage = !history?.enabled && noFilter
    ? 'Browsing history is off. Turn it on to save future product views.'
    : noFilter ? 'You have no browsing history yet.' : 'No browsing history matches your filters.';

  return <>
    <Breadcrumb current="Browsing History" ancestors={[{ label: 'User Account', to: '/account/dashboard' }]} previous={{ label: 'Dashboard', to: '/account/dashboard' }} />
    <main className="account-settings-main history-main">
      <div className="history-layout">
        <AccountSidebar active="Browsing History" />
        <section className="history-content" aria-labelledby="history-heading">
          <div className="history-heading-row">
            <h1 id="history-heading">Browsing History</h1>
            <div className="history-preference">
              <span id="history-switch-label">Turn Browsing History on/off</span>
              <button className="history-switch" type="button" role="switch" aria-labelledby="history-switch-label" aria-checked={history?.enabled ?? false}
                disabled={!history || loading || preferencePending || preferenceUnresolved} onClick={() => void togglePreference()}>
                <span className="history-switch-thumb" />
              </button>
              {preferenceUnresolved && <span className="history-unresolved" role="status">Preference status unresolved</span>}
            </div>
          </div>
          <form className="history-filters" onSubmit={(event) => { event.preventDefault(); updateFilters(searchText, date); }}>
            <label className="history-search-field">
              <button className="history-search-icon" type="submit" aria-label="Search history">⌕</button>
              <span className="visually-hidden">Search in browsing history</span>
              <input value={searchText} onChange={(event) => setSearchText(event.target.value)} maxLength={200} placeholder="Search in browsing history" />
            </label>
            <label className="history-date-field">
              <span aria-hidden="true" className="history-date-icon">▦</span>
              <span className="visually-hidden">Filter by date (UTC)</span>
              <input type="date" value={date} onChange={(event) => updateFilters(queryText, event.target.value)} />
            </label>
            <span className="history-timezone">Dates shown in UTC</span>
          </form>

          {sessionStatus === 'checking' && <p className="history-feedback" role="status">Checking your session…</p>}
          {sessionStatus === 'error' && <div className="history-feedback history-error" role="alert"><p>{pageError}</p><button type="button" onClick={() => setSessionRetry((value) => value + 1)}>Retry</button></div>}
          {sessionStatus === 'ready' && loading && <p className="history-feedback" role="status">Loading your browsing history…</p>}
          {sessionStatus === 'ready' && pageError && !loading && <div className="history-feedback history-error" role="alert"><p>{pageError}</p><button type="button" onClick={() => setRefreshVersion((value) => value + 1)}>Retry</button></div>}
          {history && !loading && !pageError && history.entries.length === 0 && <div className="history-empty-state">
            <p>{emptyMessage}</p>
            {noFilter && !history.enabled ? <button className="history-empty-action" type="button" onClick={() => void togglePreference()}>Turn it on</button>
              : noFilter ? <Link className="history-empty-action" to="/shop">Browse products</Link>
                : <button className="history-empty-action" type="button" onClick={() => { setSearchText(''); updateFilters('', ''); }}>Clear filters</button>}
          </div>}

          {history && !loading && !pageError && history.entries.length > 0 && <div className="history-groups">
            {groups.map(([viewDate, entries]) => <section className="history-date-group" key={viewDate} aria-label={`Products viewed ${formatHistoryDate(viewDate)}`}>
              <h2>{formatHistoryDate(viewDate)}</h2>
              <div className="history-product-grid">{entries.map((entry) => <HistoryProductCard key={entry.id} entry={entry} />)}</div>
            </section>)}
          </div>}

          {moreError && <div className="history-more-error" role="alert"><p>{moreError}</p>
            {stalePage ? <button type="button" onClick={() => setRefreshVersion((value) => value + 1)}>Reload history</button>
              : <button type="button" disabled={morePending} onClick={() => void loadMore()}>Retry</button>}
          </div>}
          {history?.hasMore && <div className="history-load-more-row"><button className="history-load-more" type="button" disabled={morePending || stalePage} onClick={() => void loadMore()}>
            {morePending ? 'Loading…' : 'Load more'}
          </button></div>}
        </section>
      </div>
    </main>
  </>;
}
