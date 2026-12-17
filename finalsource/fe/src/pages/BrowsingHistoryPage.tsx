import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  historyChanged, historyErrorMessage, historyHttpStatus, readHistory, saveHistoryPreference, validHistoryDate,
  type HistoryFilters as Filters, type HistoryPage,
} from '../api/browsingHistory';
import { currentSession } from '../api/session';
import { AccountSidebar } from '../components/layout/AccountSidebar';
import { HistoryFilters } from '../components/browsing-history/HistoryFilters';
import { HistoryGroups } from '../components/browsing-history/HistoryGroups';

const action = 'rounded-sm border-2 border-[#ffe7d6] px-7 py-3 text-sm font-semibold text-[#b34a06] disabled:opacity-50';

export function BrowsingHistoryPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const q = (params.get('q') ?? '').trim();
  const date = params.get('date') ?? '';
  const scope = JSON.stringify([q, date]);
  const hasFilters = !!(q || date);
  const validFilters = Array.from(q).length <= 100 && (!params.has('date') || validHistoryDate(date)) &&
    params.getAll('q').length <= 1 && params.getAll('date').length <= 1;

  const [sequence, setSequence] = useState<{ scope: string; page: HistoryPage } | null>(null);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [morePending, setMorePending] = useState(false);
  const [writePending, setWritePending] = useState(false);
  const [blockedAppend, setBlockedAppend] = useState(false);
  const [pageIssue, setPageIssue] = useState('');
  const [moreIssue, setMoreIssue] = useState('');
  const [switchIssue, setSwitchIssue] = useState('');
  const firstRead = useRef<AbortController | null>(null);
  const moreRead = useRef<AbortController | null>(null);
  const write = useRef<AbortController | null>(null);
  const owner = useRef<string | null>(null);
  const scopeRef = useRef(scope);
  const refresh = () => setReload(value => value + 1);
  const activePage = sequence?.scope === scope ? sequence.page : null;
  const signIn = useCallback(() => {
    owner.current = null;
    firstRead.current?.abort();
    moreRead.current?.abort();
    write.current?.abort();
    setSequence(null);
    setEnabled(null);
    navigate('/sign-in', { replace: true });
  }, [navigate]);

  useEffect(() => {
    return () => write.current?.abort();
  }, []);

  useEffect(() => {
    scopeRef.current = scope;
    const controller = new AbortController();
    firstRead.current = controller;
    moreRead.current?.abort();
    moreRead.current = null;
    setSequence(null);
    setMorePending(false);
    setBlockedAppend(false);
    setPageIssue('');
    setMoreIssue('');
    setLoading(true);
    async function load() {
      try {
        const session = await currentSession(controller.signal);
        if (controller.signal.aborted) return;
        if (owner.current !== null && owner.current !== session.user.id) {
          signIn();
          return;
        }
        owner.current = session.user.id;
        if (!validFilters) {
          setPageIssue('Please correct the highlighted fields.');
          return;
        }
        const response = await readHistory({ q, date }, 1, undefined, controller.signal);
        if (controller.signal.aborted) return;
        setSequence({ scope, page: response });
        if (!write.current) {
          setEnabled(response.enabled);
          setSwitchIssue('');
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        if (historyHttpStatus(error) === 401) signIn();
        else setPageIssue(historyErrorMessage(error));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => { controller.abort(); moreRead.current?.abort(); };
  }, [date, q, reload, scope, signIn, validFilters]);

  function apply(filters: Filters) {
    const next = new URLSearchParams();
    if (filters.q) next.set('q', filters.q);
    if (filters.date) next.set('date', filters.date);
    if (next.toString() === params.toString()) refresh();
    else {
      firstRead.current?.abort();
      moreRead.current?.abort();
      setParams(next);
    }
  }

  async function loadMore() {
    if (!activePage?.hasMore || moreRead.current || blockedAppend || write.current) return;
    const controller = new AbortController();
    moreRead.current = controller;
    setMorePending(true);
    setMoreIssue('');
    try {
      const response = await readHistory({ q, date }, activePage.page + 1, activePage.revision, controller.signal);
      if (controller.signal.aborted || scopeRef.current !== scope) return;
      const ids = new Set(activePage.entries.map(entry => entry.id));
      if (response.entries.some(entry => ids.has(entry.id)) || response.totalItems !== activePage.totalItems) {
        setMoreIssue(historyChanged);
        setBlockedAppend(true);
        return;
      }
      setSequence({ scope, page: { ...response, entries: [...activePage.entries, ...response.entries] } });
    } catch (error) {
      if (controller.signal.aborted) return;
      switch (historyHttpStatus(error)) {
        case 401: signIn(); break;
        case 409: setBlockedAppend(true); setMoreIssue(historyChanged); break;
        default: setMoreIssue(historyErrorMessage(error));
      }
    } finally {
      if (moreRead.current === controller) {
        moreRead.current = null;
        if (!controller.signal.aborted) setMorePending(false);
      }
    }
  }

  async function toggle() {
    if (enabled === null || write.current || loading) return;
    const controller = new AbortController();
    write.current = controller;
    setWritePending(true);
    setSwitchIssue('');
    moreRead.current?.abort();
    moreRead.current = null;
    setMorePending(false);
    try {
      const session = await currentSession(controller.signal);
      if (controller.signal.aborted) return;
      if (session.user.id !== owner.current) { signIn(); return; }
      const result = await saveHistoryPreference(!enabled, controller.signal);
      if (controller.signal.aborted) return;
      setEnabled(result.enabled);
    } catch (error) {
      if (controller.signal.aborted) return;
      if (historyHttpStatus(error) === 401) { signIn(); return; }
      setEnabled(null);
      setSwitchIssue(historyErrorMessage(error));
    } finally {
      if (write.current === controller) write.current = null;
      if (!controller.signal.aborted) {
        setLoading(true);
        setWritePending(false);
        refresh();
      }
    }
  }

  return <div className="mx-auto grid max-w-[1320px] gap-6 pb-[72px] pt-10 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-[72px]">
    <AccountSidebar historyDesign />
    <section aria-labelledby="browsing-history-heading">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 id="browsing-history-heading" className="text-xl font-semibold">Browsing History</h1>
        <div className="flex items-center gap-3 text-sm">
          <span id="history-switch-label">Turn Browsing History on/off</span>
          <button type="button" role={enabled === null ? undefined : 'switch'} aria-checked={enabled ?? undefined}
            aria-labelledby="history-switch-label" aria-describedby={enabled === null ? 'history-switch-status' : undefined}
            className={`relative h-5 w-9 shrink-0 rounded-full focus-visible:outline-[#b34a06] ${enabled === true ? 'bg-[#fa8232]' : 'bg-[#929fa5]'}`}
            onClick={() => void toggle()} disabled={enabled === null || loading || writePending}>
            {enabled !== null && <span className={`absolute top-1 h-3 w-3 rounded-full bg-white ${enabled ? 'right-1' : 'left-1'}`} />}
          </button>
          {enabled === null && <span id="history-switch-status" className="text-xs text-[#5f6c72]">{loading ? 'Checking…' : 'Unconfirmed'}</span>}
          {writePending && <span role="status">Saving…</span>}
        </div>
      </div>
      {switchIssue && <p className="mb-3 text-sm text-red-700" role="alert">{switchIssue}</p>}
      <HistoryFilters key={params.toString()} filters={{ q, date }} onApply={apply} />
      {loading && <p role="status" className="border border-[#e4e7e9] p-6">Loading browsing history…</p>}
      {!!pageIssue && <div role="alert" className="rounded border border-[#e4e7e9] p-6">
        <p>{pageIssue}</p>{validFilters && <button type="button" className={`mt-3 ${action}`} onClick={refresh}>Retry</button>}
      </div>}
      {!loading && !pageIssue && activePage && (activePage.entries.length ?
        <HistoryGroups entries={activePage.entries} /> :
        <div className="rounded border border-[#e4e7e9] p-6 text-sm">
          {hasFilters ? <>No browsing history matches your filters.{' '}
            <button type="button" className="font-semibold text-[#1b6392] underline" onClick={() => apply({ q: '', date: '' })}>Clear filters</button></>
            : activePage.enabled ? <>You have no browsing history yet.{' '}
              <Link className="font-semibold text-[#1b6392] underline" to="/shop">Browse products</Link></>
              : 'Browsing history is off. Turn it on to save future product views.'}
        </div>)}
      {!!activePage?.hasMore && !loading && <div className="mt-10 text-center">
        {moreIssue && <p role="alert" className="mb-3 text-sm">{moreIssue}</p>}
        <button className={`inline-flex h-14 items-center gap-3 ${action}`} type="button"
          disabled={morePending || writePending}
          onClick={() => { if (blockedAppend) refresh(); else void loadMore(); }}>
          {!blockedAppend && <img width={24} height={24} alt="" className={morePending ? 'motion-safe:animate-spin' : ''} src="/design/uc014/spinner.svg" />}
          {blockedAppend ? 'Reload history' : morePending ? 'LOADING…' : moreIssue ? 'Retry' : 'LOAD MORE'}
        </button>
      </div>}
    </section>
  </div>;
}
