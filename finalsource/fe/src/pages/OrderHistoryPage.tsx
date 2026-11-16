import axios from 'axios';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { getCurrentSession } from '../api';
import { asOrderHistoryError, fetchOrderHistory, type OrderHistoryData, type OrderHistoryUiError } from '../api/orderHistory';
import { useAuthStore } from '../store/authStore';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dateTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
});
const sidebarItems = [
  ['▱', 'Dashboard', '/account/dashboard'], ['▤', 'Order History', '/account/orders'], ['⌖', 'Track Order', '/track-order'],
  ['🛒', 'Shopping Cart', '/cart'], ['♡', 'Wishlist', '/wishlist'], ['⟳', 'Compare', '/compare'],
  ['▣', 'Cards & Address', '/account/settings'], ['◷', 'Browsing History', '/account/browsing-history'],
  ['⚙', 'Setting', '/account/settings'],
] as const;

export function OrderHistoryPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [history, setHistory] = useState<OrderHistoryData>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<OrderHistoryUiError>();
  const requestSequence = useRef(0);
  const parsedPage = useMemo(() => parsePage(location.search), [location.search]);

  const load = useCallback(async () => {
    const sequence = ++requestSequence.current;
    if (!parsedPage.valid) { setHistory(undefined); setError({ kind: 'validation', message: 'Please correct the highlighted fields.' }); setLoading(false); return; }
    const controller = new AbortController();
    setLoading(true); setError(undefined); setHistory(undefined);
    try {
      const session = await getCurrentSession(controller.signal);
      if (sequence !== requestSequence.current) return;
      setSession(session.data);
      const data = await fetchOrderHistory(parsedPage.page, controller.signal);
      if (sequence === requestSequence.current) setHistory(data);
    } catch (caught: unknown) {
      if (axios.isCancel(caught) || sequence !== requestSequence.current) return;
      const mapped = asOrderHistoryError(caught);
      if (mapped.kind === 'unauthenticated') { clearSession(); navigate('/sign-in', { replace: true }); return; }
      setError(mapped);
    } finally {
      if (sequence === requestSequence.current) setLoading(false);
    }
    return () => controller.abort();
  }, [clearSession, navigate, parsedPage, setSession]);

  useEffect(() => { void load(); return () => { requestSequence.current += 1; }; }, [load]);
  const pages = history ? paginationItems(history.page, history.totalPages) : [];

  return <>
    <div className="border-y border-[#e4e7e9] bg-[#f2f4f5]">
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center gap-3 px-4 text-sm text-[#5f6c72]">
        <Link to="/">⌂ Home</Link><span>›</span><Link to="/account/dashboard">User Account</Link><span>›</span><span>Dashboard</span><span>›</span><span className="text-[#2da5f3]">Order History</span>
      </div>
    </div>
    <section className="mx-auto grid max-w-[1320px] gap-[72px] px-4 py-10 lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="h-fit overflow-hidden rounded border border-[#e4e7e9] bg-white shadow-sm" aria-label="Account navigation">
        {sidebarItems.map(([icon, label, to]) => <NavLink key={label} to={to} className={({ isActive }) => `flex items-center gap-3 px-6 py-3 text-sm ${isActive ? 'bg-[#fa8232] font-medium text-white' : 'text-[#5f6c72] hover:bg-[#f2f4f5]'}`}><span aria-hidden className="w-5 text-center">{icon}</span>{label}</NavLink>)}
        <span className="flex items-center gap-3 px-6 py-3 text-sm text-[#5f6c72]"><span aria-hidden className="w-5 text-center">⇥</span>Log-out</span>
      </aside>
      <div className="min-w-0 overflow-hidden rounded border border-[#e4e7e9] bg-white">
        <h1 className="px-6 py-5 text-sm font-semibold uppercase text-[#191c1f]">Order History</h1>
        {loading ? <StatePanel text="Loading order history…" /> : error ? <ErrorPanel error={error} retry={() => void load()} /> : history ? <>
          {history.items.length > 0 ? <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-[#f2f4f5] text-xs uppercase text-[#475156]"><tr><th className="px-6 py-3 font-medium">Order ID</th><th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Date</th><th className="px-5 py-3 font-medium">Total</th><th className="px-6 py-3 font-medium">Action</th></tr></thead>
            <tbody>{history.items.map((order) => <tr key={order.id} className="border-t border-[#f2f4f5] text-[#475156]"><td className="px-6 py-4 font-medium text-[#191c1f]">{order.orderNumber}</td><td className={`px-5 py-4 text-xs font-semibold ${order.displayStatus === 'COMPLETED' ? 'text-[#2db224]' : 'text-[#fa8232]'}`}>{order.displayStatus === 'COMPLETED' ? 'COMPLETED' : 'IN PROGRESS'}</td><td className="px-5 py-4"><span>{dateTime.format(new Date(order.placedAt))}</span><span className="mt-1 block text-xs text-[#77878f]">America/Los_Angeles</span></td><td className="px-5 py-4">{money.format(order.total / 100)} <span className="text-[#77878f]">({order.itemCount} {order.itemCount === 1 ? 'item' : 'items'})</span></td><td className="px-6 py-4"><button type="button" disabled title="Order details are not available yet." className="font-medium text-[#2da5f3] disabled:cursor-not-allowed disabled:opacity-70">View Details　→</button></td></tr>)}</tbody>
          </table></div> : history.totalItems === 0 ? <EmptyPanel text="You have no orders linked to this account yet." action="Browse products" to="/shop" /> : <EmptyPanel text="This page has no orders." action="Go to first page" to="/account/orders" />}
          {history.totalPages > 1 ? <nav aria-label="Order history pages" className="flex flex-wrap items-center justify-center gap-2 px-6 py-8"><PageArrow label="Previous page" disabled={history.page === 1} to={pageHref(history.page - 1)}>←</PageArrow>{pages.map((item, index) => item === 'gap' ? <span key={`gap-${index}`} className="px-1 text-[#77878f]">…</span> : <Link key={item} aria-current={item === history.page ? 'page' : undefined} className={`flex size-10 items-center justify-center rounded-full border text-sm ${item === history.page ? 'border-[#fa8232] bg-[#fa8232] text-white' : 'border-[#e4e7e9] text-[#191c1f] hover:border-[#fa8232]'}`} to={pageHref(item)}>{String(item).padStart(2, '0')}</Link>)}<PageArrow label="Next page" disabled={history.page === history.totalPages} to={pageHref(history.page + 1)}>→</PageArrow></nav> : null}
        </> : null}
      </div>
    </section>
  </>;
}

function StatePanel({ text }: { text: string }) { return <p className="border-t border-[#e4e7e9] px-6 py-16 text-center text-[#5f6c72]" role="status">{text}</p>; }
function EmptyPanel({ text, action, to }: { text: string; action: string; to: string }) { return <div className="border-t border-[#e4e7e9] px-6 py-16 text-center"><p className="text-[#5f6c72]">{text}</p><Link className="mt-4 inline-block font-semibold text-[#fa8232]" to={to}>{action} →</Link></div>; }
function ErrorPanel({ error, retry }: { error: OrderHistoryUiError; retry: () => void }) { return <div className="border-t border-[#e4e7e9] px-6 py-16 text-center" role="alert"><p className="text-red-700">{error.message}</p>{error.kind === 'validation' ? <Link className="mt-4 inline-block font-semibold text-[#fa8232]" to="/account/orders">Open order history</Link> : <button type="button" onClick={retry} className="mt-4 font-semibold text-[#fa8232]">Retry</button>}</div>; }
function PageArrow({ label, disabled, to, children }: { label: string; disabled: boolean; to: string; children: string }) { return disabled ? <span aria-disabled="true" className="flex size-10 items-center justify-center rounded-full border border-[#e4e7e9] text-[#b3b9bc]">{children}</span> : <Link aria-label={label} className="flex size-10 items-center justify-center rounded-full border border-[#fa8232] text-xl text-[#fa8232]" to={to}>{children}</Link>; }
function pageHref(page: number) { return page <= 1 ? '/account/orders' : `/account/orders?page=${page}`; }
function parsePage(search: string): { valid: true; page: number } | { valid: false; page: 1 } {
  const params = new URLSearchParams(search);
  const entries = Array.from(params.entries());
  if (entries.length === 0) return { valid: true, page: 1 };
  if (entries.length !== 1 || entries[0][0] !== 'page' || !/^(?:[1-9]\d{0,5}|1000000)$/.test(entries[0][1])) return { valid: false, page: 1 };
  return { valid: true, page: Number(entries[0][1]) };
}
function paginationItems(current: number, total: number): Array<number | 'gap'> {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const keep = new Set([1, total, current - 1, current, current + 1].filter((page) => page >= 1 && page <= total));
  const values = [...keep].sort((a, b) => a - b);
  return values.flatMap((page, index) => index > 0 && page - values[index - 1] > 1 ? ['gap' as const, page] : [page]);
}
