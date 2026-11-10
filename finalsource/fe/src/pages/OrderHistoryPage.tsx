import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { getCurrentSession } from '../api/auth';
import { getAccountOrderHistory, toOrderHistoryError, type AccountOrderHistory, type AccountOrderSummary } from '../api/orderHistory';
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

type LoadState = 'loading' | 'ready' | 'failed' | 'invalid';
interface SidebarItem { readonly label: string; readonly icon: string; readonly to?: string; readonly active?: boolean }
type PageToken = number | 'ellipsis-left' | 'ellipsis-right';

const sidebar: readonly SidebarItem[] = [
  { label: 'Dashboard', icon: dashboardIcon, to: '/account/dashboard' },
  { label: 'Order History', icon: orderIcon, to: '/account/orders', active: true },
  { label: 'Track Order', icon: trackIcon, to: '/track-order' },
  { label: 'Shopping Cart', icon: cartIcon, to: '/cart' },
  { label: 'Wishlist', icon: wishlistIcon, to: '/wishlist' },
  { label: 'Compare', icon: compareIcon, to: '/compare' },
  { label: 'Cards & Address', icon: addressIcon },
  { label: 'Browsing History', icon: historyIcon, to: '/account/browsing-history' },
  { label: 'Setting', icon: settingsIcon, to: '/account/settings' },
  { label: 'Log-out', icon: logoutIcon },
];

const money = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);
const dateTime = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });

export function OrderHistoryPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { setAuthenticated, clearAuthentication } = useAuth();
  const requestSequence = useRef(0);
  const [state, setState] = useState<LoadState>('loading');
  const [history, setHistory] = useState<AccountOrderHistory | null>(null);
  const [message, setMessage] = useState('');
  const [retry, setRetry] = useState(0);
  const page = useMemo(() => parsePage(searchParams), [searchParams]);

  const load = useCallback(async (signal: AbortSignal, sequence: number, selectedPage: number): Promise<void> => {
    setState('loading');
    setMessage('');
    setHistory(null);
    try {
      const session = await getCurrentSession();
      if (signal.aborted || requestSequence.current !== sequence) return;
      setAuthenticated(session.data);
      const response = await getAccountOrderHistory(selectedPage, signal);
      if (signal.aborted || requestSequence.current !== sequence) return;
      setHistory(response.data);
      setState('ready');
    } catch (error: unknown) {
      if (signal.aborted || requestSequence.current !== sequence) return;
      const safe = toOrderHistoryError(error);
      setHistory(null);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') {
        clearAuthentication();
        navigate('/sign-in', { replace: true });
        return;
      }
      setMessage(safe.message);
      setState('failed');
    }
  }, [clearAuthentication, navigate, setAuthenticated]);

  useEffect(() => {
    if (page === null) { requestSequence.current += 1; setHistory(null); setState('invalid'); setMessage('The page query is invalid.'); return; }
    const sequence = ++requestSequence.current;
    const controller = new AbortController();
    void load(controller.signal, sequence, page);
    return () => controller.abort();
  }, [load, page, retry]);

  const goToPage = (target: number): void => {
    if (state === 'loading' || target < 1 || target === page) return;
    setSearchParams(target === 1 ? {} : { page: String(target) });
  };

  const tokens = history ? paginationTokens(history.page, history.totalPages) : [];
  const outOfRange = history !== null && history.totalItems > 0 && history.items.length === 0;
  const empty = history !== null && history.totalItems === 0;

  return <CliconAuthLayout trail={[{ label: 'Home', to: '/' }, 'User Account', { label: 'Dashboard', to: '/account/dashboard' }, 'Order History']} mainClassName="order-history-main">
    <div className="order-history-shell">
      <aside className="account-sidebar" aria-label="Account navigation">{sidebar.map((item) => item.to ? <Link key={item.label} to={item.to} aria-current={item.active ? 'page' : undefined} className={item.active ? 'active' : ''}><img src={item.icon} alt="" />{item.label}</Link> : <button key={item.label} type="button" disabled title="Available in a separate account feature."><img src={item.icon} alt="" />{item.label}</button>)}</aside>
      <section className="order-history-panel" aria-labelledby="order-history-heading" aria-busy={state === 'loading'}>
        <h1 id="order-history-heading">ORDER HISTORY</h1>
        {state === 'invalid' && <OrderHistoryState message={message}><button type="button" onClick={() => setSearchParams({})}>Open order history</button></OrderHistoryState>}
        {state === 'loading' && <OrderHistoryState message="Loading order history…" status />}
        {state === 'failed' && <OrderHistoryState message={message}><button type="button" onClick={() => setRetry((value) => value + 1)}>Retry current page</button></OrderHistoryState>}
        {state === 'ready' && empty && <OrderHistoryState message="You have no orders linked to this account yet."><Link to="/shop">Browse products</Link></OrderHistoryState>}
        {state === 'ready' && outOfRange && <OrderHistoryState message="This page has no orders."><button type="button" onClick={() => goToPage(1)}>Go to first page</button></OrderHistoryState>}
        {state === 'ready' && history && history.items.length > 0 && <>
          <div className="order-history-table" role="table" aria-label="Account order history">
            <div className="order-history-row order-history-head" role="row"><span role="columnheader">ORDER ID</span><span role="columnheader">STATUS</span><span role="columnheader">DATE</span><span role="columnheader">TOTAL</span><span role="columnheader">ACTION</span></div>
            {history.items.map((order) => <OrderRow key={order.id} order={order} from={`${location.pathname}${location.search}`} />)}
          </div>
          {history.totalPages > 1 && <nav className="order-pagination" aria-label="Order history pages"><button type="button" className="page-arrow" aria-label="Previous page" disabled={history.page === 1} onClick={() => goToPage(history.page - 1)}>←</button>{tokens.map((token) => typeof token === 'number' ? <button type="button" key={token} aria-current={token === history.page ? 'page' : undefined} className={token === history.page ? 'active' : ''} onClick={() => goToPage(token)}>{String(token).padStart(2, '0')}</button> : <span key={token} aria-hidden="true">…</span>)}<button type="button" className="page-arrow" aria-label="Next page" disabled={history.page === history.totalPages} onClick={() => goToPage(history.page + 1)}>→</button></nav>}
          <small className="order-timezone">Dates shown in America/Los_Angeles</small>
        </>}
      </section>
    </div>
  </CliconAuthLayout>;
}

function OrderRow({ order, from }: { readonly order: AccountOrderSummary; readonly from: string }) {
  return <div className="order-history-row" role="row"><span role="cell" data-label="Order ID">{order.orderNumber}</span><strong role="cell" data-label="Status" className={order.displayStatus === 'COMPLETED' ? 'completed' : 'in-progress'}>{order.displayStatus === 'IN_PROGRESS' ? 'IN PROGRESS' : 'COMPLETED'}</strong><span role="cell" data-label="Date">{dateTime.format(new Date(order.placedAt))}</span><span role="cell" data-label="Total">{money(order.total)} ({order.itemCount} {order.itemCount === 1 ? 'item' : 'items'})</span><Link role="cell" to={`/account/orders/${order.id}`} state={{ from }}>View Details <b aria-hidden="true">→</b></Link></div>;
}

function OrderHistoryState({ message, status = false, children }: { readonly message: string; readonly status?: boolean; readonly children?: React.ReactNode }) {
  return <div className="order-history-state"><p role={status ? 'status' : 'alert'}>{message}</p>{children}</div>;
}

function parsePage(params: URLSearchParams): number | null {
  const entries = [...params.entries()];
  if (entries.length === 0) return 1;
  if (entries.length !== 1 || entries[0][0] !== 'page' || !/^[1-9]\d{0,6}$/.test(entries[0][1])) return null;
  const value = Number(entries[0][1]);
  return value <= 1_000_000 ? value : null;
}

function paginationTokens(page: number, totalPages: number): readonly PageToken[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
  const pages = new Set([1, totalPages, page - 1, page, page + 1].filter((value) => value >= 1 && value <= totalPages));
  const sorted = [...pages].sort((left, right) => left - right);
  const result: PageToken[] = [];
  sorted.forEach((value, index) => { if (index > 0 && value - sorted[index - 1] > 1) result.push(index === 1 ? 'ellipsis-left' : 'ellipsis-right'); result.push(value); });
  return result;
}
