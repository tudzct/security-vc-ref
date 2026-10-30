import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SessionAccess } from '../api/sessionAccess';
import { listParticipants } from '../api/participantApi';
import { sessionError, type JoinedParticipant } from '../api/sessionApi';
interface Roster { items: JoinedParticipant[]; nextCursor: string | null; busy: boolean; loaded: boolean; error: string }
const empty: Roster = { items: [], nextCursor: null, busy: false, loaded: false, error: '' };
export function useParticipants(access: Readonly<SessionAccess> | undefined, open: boolean) {
  const [roster, setRoster] = useState<Roster>(empty);
  const [scope, setScope] = useState<Readonly<SessionAccess>>();
  const actions = useRef<{ more: () => void; retry: () => void; refresh: () => void }>();
  const generation = useRef(0);
  useEffect(() => {
    const ticket = ++generation.current;
    let stopped = false, active = false, next: string | null = null;
    let controller: AbortController | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let failed: { cursor: string | undefined; append: boolean } | undefined;
    setScope(access); setRoster(empty); actions.current = undefined;
    if (!open) return;
    if (!access) { setRoster({ ...empty, error: 'Session access is unavailable. Open your local session invitation.' }); return; }
    const current = access;
    const valid = () => !stopped && generation.current === ticket;
    async function load(cursor: string | undefined, append: boolean) {
      if (!valid() || active) return;
      active = true; clearTimeout(timer); const request = new AbortController(); controller = request;
      setRoster(value => ({ ...value, busy: true, error: '' }));
      try {
        const page = await listParticipants(current, cursor, request.signal);
        if (!valid()) return;
        next = page.nextCursor; failed = undefined;
        setRoster(value => {
          const rows = new Map((append ? value.items : []).map(row => [row.participantId, row]));
          for (const row of page.items) {
            const prior = rows.get(row.participantId);
            if (!prior || prior.version <= row.version) rows.set(row.participantId, row);
          }
          return { items: Array.from(rows.values()), nextCursor: page.nextCursor, busy: false, loaded: true, error: '' };
        });
        // A refresh replaces the scan; it never appends a new first page to old pages.
        timer = setTimeout(() => { void load(undefined, false); }, append ? 30000 : 10000);
      } catch (failure: unknown) {
        if (!valid() || request.signal.aborted) return;
        failed = { cursor, append };
        const rejected = axios.isAxiosError(failure) && [401,403,404].includes(failure.response?.status ?? 0);
        if (rejected) next = null;
        setRoster(value => ({ ...(rejected ? empty : value), busy: false, error: sessionError(failure) }));
        // Retain the exact failed page and pause refresh until deliberate recovery.
      } finally { if (valid()) active = false; }
    }
    actions.current = {
      more: () => { if (next !== null && !failed) void load(next, true); },
      retry: () => { if (failed) void load(failed.cursor, failed.append); else void load(undefined, false); },
      refresh: () => { void load(undefined, false); },
    };
    void load(undefined, false);
    return () => { stopped = true; clearTimeout(timer); controller?.abort(); actions.current = undefined; };
  }, [access, open]);
  return { ...(open && scope === access ? roster : empty), more: useCallback(() => actions.current?.more(), []), retry: useCallback(() => actions.current?.retry(), []), refresh: useCallback(() => actions.current?.refresh(), []) };
}
