import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import { orderHistoryApi, orderHistoryError, type OrderHistoryItem, type OrderHistoryPage as OrderHistoryData } from '../api/order-history';
import { Breadcrumb } from '../components/auth/Breadcrumb';
import { AccountSidebar } from '../components/account/AccountSidebar';
import { useAuth } from '../context/useAuth';
import './order-history.css';

function readPage(locationSearch: string): { page: number } | { invalid: true } {
  const params = new URLSearchParams(locationSearch);
  if ([...params.keys()].some((key) => key !== 'page') || params.getAll('page').length > 1) return { invalid: true };
  const raw = params.get('page');
  if (raw === null) return { page: 1 };
  if (!/^[1-9][0-9]{0,5}$/.test(raw)) return { invalid: true };
  const page = Number(raw);
  return page <= 1_000_000 ? { page } : { invalid: true };
}
function money(cents: number): string { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100); }
function date(value: string): string { return new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'America/Los_Angeles' }).format(new Date(value)); }
function pages(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const values: Array<number | 'ellipsis'> = [1];
  if (current > 3) values.push('ellipsis');
  for (const value of [current - 1, current, current + 1]) if (value > 1 && value < total && !values.includes(value)) values.push(value);
  if (current < total - 2) values.push('ellipsis');
  values.push(total);
  return values;
}

function Status({ item }: { item: OrderHistoryItem }) { return <span className={`order-status order-status-${item.displayStatus.toLowerCase()}`}>{item.displayStatus === 'COMPLETED' ? 'COMPLETED' : 'IN PROGRESS'}</span>; }

export function OrderHistoryPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { clearAuth, setAuth } = useAuth();
  const parsed = useMemo(() => readPage(location.search), [location.search]);
  const [data, setData] = useState<OrderHistoryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if ('invalid' in parsed) { setData(null); setError('Please correct the highlighted fields.'); return; }
    const controller = new AbortController();
    setLoading(true); setError(''); setData(null);
    void authApi.session().then((session) => {
      if (controller.signal.aborted) return;
      setAuth({ user: session.data.user, session: session.data.session });
      return orderHistoryApi.getPage(parsed.page, controller.signal);
    }).then((result) => {
      if (!result || controller.signal.aborted) return;
      setData(result); setLoading(false);
    }).catch((reason: unknown) => {
      if (controller.signal.aborted) return;
      if (axios.isAxiosError(reason) && reason.response?.status === 401) { clearAuth(); navigate('/sign-in', { replace: true }); return; }
      setError(orderHistoryError(reason)); setLoading(false);
    });
    return () => controller.abort();
  }, [clearAuth, location.search, navigate, parsed, retry, setAuth]);

  const goPage = (page: number) => navigate(page === 1 ? '/account/orders' : `/account/orders?page=${page}`);
  const invalid = 'invalid' in parsed;
  return <>
    <Breadcrumb current="Order History" previous={{ label: 'My Account', to: '/account/dashboard' }} />
    <main className="account-main order-history-main"><div className="account-layout"><AccountSidebar active="Order History" /><section className="order-history-card" aria-labelledby="order-history-heading">
      <div className="order-history-heading"><div><h1 id="order-history-heading">Order History</h1><p>Review orders linked to your account.</p></div><span className="timezone-label">Times shown in America/Los_Angeles</span></div>
      {invalid ? <div className="order-feedback" role="alert"><p>{error}</p><button className="text-link" type="button" onClick={() => navigate('/account/orders')}>Open Order History</button></div> : loading ? <p className="order-loading" role="status">Loading order history…</p> : error ? <div className="order-feedback" role="alert"><p>{error}</p><button className="text-link" type="button" onClick={() => setRetry((value) => value + 1)}>Retry</button></div> : data && data.totalItems === 0 ? <div className="order-empty"><p>You have no orders linked to this account yet.</p><Link className="primary-button browse-button" to="/shop">Browse products</Link></div> : data && data.items.length === 0 ? <div className="order-empty"><p>This page has no orders.</p><button className="text-link" type="button" onClick={() => goPage(1)}>Go to first page</button></div> : data ? <>
        <div className="order-table-wrap"><table className="order-table"><thead><tr><th>Order ID</th><th>Status</th><th>Date</th><th>Total</th><th>Action</th></tr></thead><tbody>{data.items.map((item) => <tr key={item.id}><td><strong>{item.orderNumber}</strong></td><td><Status item={item} /></td><td>{date(item.placedAt)}</td><td><strong>{money(item.total)}</strong><small>{item.itemCount} items</small></td><td><Link className="details-button" to={`/account/orders/${encodeURIComponent(item.id)}`} state={{ from: `${location.pathname}${location.search}` }}>View Details <span aria-hidden="true">→</span></Link></td></tr>)}</tbody></table></div>
        {data.totalPages > 1 && <nav className="order-pagination" aria-label="Order history pages"><button type="button" disabled={loading || parsed.page <= 1} onClick={() => goPage(parsed.page - 1)} aria-label="Previous page">‹</button>{pages(parsed.page, data.totalPages).map((page, index) => page === 'ellipsis' ? <span key={`ellipsis-${index}`} aria-hidden="true">…</span> : <button key={page} type="button" className={page === parsed.page ? 'active' : ''} aria-current={page === parsed.page ? 'page' : undefined} disabled={loading} onClick={() => goPage(page)}>{page}</button>)}<button type="button" disabled={loading || parsed.page >= data.totalPages} onClick={() => goPage(parsed.page + 1)} aria-label="Next page">›</button></nav>}
      </> : null}
    </section></div></main>
  </>;
}
