import { useCallback, useEffect, useMemo, useState } from 'react';
import { isAxiosError } from 'axios';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getCurrentSession } from '../../api/auth';
import { getAccountOrders, type AccountOrderHistory, type AccountOrderSummary } from '../../api/orderHistory';
import { AccountNavigation } from '../../components/account/AccountNavigation';

function parsePage(search: string): { page: number; error: boolean } {
  const params = new URLSearchParams(search);
  const entries = [...params.entries()];
  if (entries.some(([key]) => key !== 'page')) return { page: 1, error: true };
  const values = params.getAll('page');
  if (values.length > 1) return { page: 1, error: true };
  if (values.length === 0) return { page: 1, error: false };
  const value = values[0];
  if (!/^\d+$/.test(value)) return { page: 1, error: true };
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 && page <= 1_000_000 ? { page, error: false } : { page: 1, error: true };
}

function pageItems(current: number, total: number): Array<number | 'ellipsis-start' | 'ellipsis-end'> {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const sorted = [...new Set([1, total, current, current - 1, current + 1].filter((page) => page >= 1 && page <= total))].sort((a, b) => a - b);
  const result: Array<number | 'ellipsis-start' | 'ellipsis-end'> = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push(index === 1 ? 'ellipsis-start' : 'ellipsis-end');
    result.push(page);
  });
  return result;
}

function orderDate(value: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone, month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(value));
}

function orderTotal(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

function OrderRow({ order, timeZone }: { order: AccountOrderSummary; timeZone: string }) {
  const inProgress = order.displayStatus === 'IN_PROGRESS';
  return <tr className="border-t border-[#e4e7e9]">
    <td className="px-5 py-3 text-sm font-medium text-[#191c1f]">{order.orderNumber}</td>
    <td className={'px-5 py-3 text-sm font-semibold ' + (inProgress ? 'text-[#fa8232]' : 'text-[#2db224]')}>{inProgress ? 'IN PROGRESS' : 'COMPLETED'}</td>
    <td className="whitespace-nowrap px-5 py-3 text-sm text-[#5f6c72]">{orderDate(order.placedAt, timeZone)}</td>
    <td className="whitespace-nowrap px-5 py-3 text-sm text-[#475156]">{orderTotal(order.total)} ({order.itemCount} items)</td>
    <td className="px-5 py-3 text-sm">
      <button type="button" disabled aria-describedby="order-details-unavailable" title="Order details are not available yet." className="inline-flex cursor-not-allowed items-center gap-2 whitespace-nowrap font-semibold text-[#2da5f3] opacity-75">View Details <span aria-hidden="true">→</span></button>
    </td>
  </tr>;
}

export function OrderHistoryPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.toString();
  const routePage = useMemo(() => parsePage(search), [search]);
  const [history, setHistory] = useState<AccountOrderHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [invalidUrl, setInvalidUrl] = useState(false);

  const load = useCallback(async (signal: AbortSignal) => {
    if (routePage.error) {
      setHistory(null);
      setInvalidUrl(true);
      setErrorMessage('Open Order History without the invalid page query to continue.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMessage(null);
    setInvalidUrl(false);
    try {
      await getCurrentSession(signal);
      const result = await getAccountOrders(routePage.page, signal);
      if (!signal.aborted) setHistory(result);
    } catch (error: unknown) {
      if (signal.aborted) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      const data = isAxiosError(error) ? error.response?.data as { message?: unknown; code?: unknown } | undefined : undefined;
      if (status === 401 || data?.code === 'UNAUTHENTICATED') {
        setHistory(null);
        navigate('/sign-in', { replace: true });
        return;
      }
      setErrorMessage(typeof data?.message === 'string' ? data.message : isAxiosError(error) && !error.response ? 'Unable to connect. Please check your connection and try again.' : 'Unable to load order history. Please try again.');
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [navigate, routePage.error, routePage.page]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const goToPage = (page: number) => setSearchParams(page === 1 ? {} : { page: String(page) });
  const pages = history ? pageItems(history.page, history.totalPages) : [];
  const isEmptyHistory = !loading && history?.totalItems === 0;
  const isOutOfRange = !loading && !!history && history.totalItems > 0 && history.items.length === 0;

  return <section className="mx-auto max-w-[1320px] px-5 pb-[100px] pt-10 xl:px-0">
    <div className="grid items-start gap-8 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-[72px]">
      <AccountNavigation active="order-history" />
      <div className="min-w-0 overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white pb-6">
        <div className="flex min-h-[52px] items-center justify-between px-6">
          <h1 className="text-sm font-medium uppercase leading-5 text-[#191c1f]">Order History</h1>
          <p className="text-xs text-[#77878f]">Dates: America/Los_Angeles</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead className="border-y border-[#e4e7e9] bg-[#f2f4f5] text-xs font-medium uppercase leading-[18px] text-[#475156]">
              <tr><th scope="col" className="px-5 py-[10px]">Order ID</th><th scope="col" className="px-5 py-[10px]">Status</th><th scope="col" className="px-5 py-[10px]">Date</th><th scope="col" className="px-5 py-[10px]">Total</th><th scope="col" className="px-5 py-[10px]">Action</th></tr>
            </thead>
            <tbody>{history?.items.map((order) => <OrderRow key={order.id} order={order} timeZone={history.displayTimeZone} />)}</tbody>
          </table>
        </div>
        <p id="order-details-unavailable" className="sr-only">Order details are not available yet.</p>
        {loading && <p role="status" className="px-6 py-10 text-center text-sm text-[#5f6c72]">Loading order history…</p>}
        {!loading && errorMessage && <div role="alert" className="px-6 py-8 text-center text-sm text-[#5f6c72]">
          <p>{errorMessage}</p>
          {invalidUrl ? <button type="button" onClick={() => { setInvalidUrl(false); setSearchParams({}); }} className="mt-3 font-semibold text-[#1b6392] underline">Open Order History</button> : <button type="button" onClick={() => { const controller = new AbortController(); void load(controller.signal); }} className="mt-3 font-semibold text-[#1b6392] underline">Retry current page</button>}
        </div>}
        {isEmptyHistory && <div className="px-6 py-12 text-center text-sm text-[#5f6c72]"><p>You have no orders linked to this account yet.</p><Link to="/shop" className="mt-4 inline-flex font-semibold text-[#2da5f3]">Browse products</Link></div>}
        {isOutOfRange && <div className="px-6 py-12 text-center text-sm text-[#5f6c72]"><p>This page has no orders.</p><button type="button" onClick={() => goToPage(1)} className="mt-4 font-semibold text-[#2da5f3] underline">Go to first page</button></div>}
        {!loading && !errorMessage && history && history.totalPages > 1 && <nav aria-label="Order history pages" className="mt-6 flex items-center justify-center gap-3">
          <button type="button" aria-label="Previous page" disabled={history.page <= 1} onClick={() => goToPage(history.page - 1)} className="grid h-10 w-10 place-items-center rounded-full border-[1.5px] border-[#fa8232] text-xl text-[#fa8232] disabled:cursor-not-allowed disabled:opacity-40">←</button>
          {pages.map((item) => typeof item === 'number' ? <button key={item} type="button" aria-current={item === history.page ? 'page' : undefined} onClick={() => goToPage(item)} className={'grid h-10 min-w-10 place-items-center rounded-full px-2 text-sm ' + (item === history.page ? 'bg-[#fa8232] font-semibold text-white' : 'border border-[#e4e7e9] bg-white text-[#191c1f]')}>{String(item).padStart(2, '0')}</button> : <span key={item} aria-hidden="true" className="px-1 text-[#77878f]">…</span>)}
          <button type="button" aria-label="Next page" disabled={history.page >= history.totalPages} onClick={() => goToPage(history.page + 1)} className="grid h-10 w-10 place-items-center rounded-full border-[1.5px] border-[#fa8232] text-xl text-[#fa8232] disabled:cursor-not-allowed disabled:opacity-40">→</button>
        </nav>}
      </div>
    </div>
  </section>;
}
