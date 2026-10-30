import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import type { SessionAccess } from '../api/sessionAccess';
import { readSessionState, sessionError } from '../api/sessionApi';
import { reactionGlyphs, sendReaction, type ReactionCode, type ReactionEvent } from '../api/reactionApi';
import { randomIntent } from '../api/streamApi';
interface VisibleReaction extends ReactionEvent { visibleUntil: number }
export function useReactions(access: Readonly<SessionAccess> | undefined, supplied: readonly ReactionEvent[] | undefined) {
  const [events, setEvents] = useState<VisibleReaction[]>([]);
  const [pending, setPending] = useState(false), [error, setError] = useState('');
  const [unresolved, setUnresolved] = useState<ReactionCode>();
  const intent = useRef<{ reaction: ReactionCode; key: string }>();
  const controller = useRef<AbortController>();
  const active = useRef(false), seen = useRef(new Map<string, number>());
  const accept = useCallback((rows: readonly ReactionEvent[]) => {
    const now = Date.now();
    for (const [id, until] of seen.current) if (until < now) seen.current.delete(id);
    const fresh: VisibleReaction[] = [];
    for (const event of rows) {
      if (!access || event.sessionId !== access.sessionId || !Object.hasOwn(reactionGlyphs, event.reaction) || !Number.isSafeInteger(event.sequence) || seen.current.has(event.reactionId)) continue;
      seen.current.set(event.reactionId, now + 60_000);
      if (Math.abs(now - Date.parse(event.createdAt)) <= 15_000) fresh.push({ ...event, visibleUntil: now + 8000 });
    }
    while (seen.current.size > 1000) { const id = seen.current.keys().next().value; if (id === undefined) break; seen.current.delete(id); }
    if (fresh.length) setEvents(current => [...current.filter(event => event.visibleUntil > now), ...fresh].sort((a, b) => a.sequence - b.sequence).slice(-20));
  }, [access]);
  useEffect(() => {
    const abort = new AbortController(); controller.current = abort;
    const expire = setInterval(() => setEvents(current => current.filter(event => event.visibleUntil > Date.now())), 1000);
    return () => { abort.abort(); clearInterval(expire); };
  }, []);
  useEffect(() => { if (supplied) accept(supplied); }, [supplied, accept]);
  useEffect(() => {
    if (!access || supplied !== undefined) return;
    const abort = new AbortController(); let cursor: string | undefined, failures = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const poll = async () => {
      let delay = 3000;
      try {
        const state = await readSessionState(access, cursor, abort.signal);
        if (abort.signal.aborted) return;
        cursor = state.nextReactionCursor; accept(state.reactions); failures = 0;
        if (state.reactions.length === 50) delay = 250;
      } catch (failure: unknown) {
        if (abort.signal.aborted) return;
        if (axios.isAxiosError(failure) && [401, 403, 404].includes(failure.response?.status ?? 0)) { setEvents([]); setError(sessionError(failure)); return; }
        failures++; delay = Math.min(30_000, 3000 * 2 ** Math.min(failures, 3));
      }
      if (!abort.signal.aborted) timer = setTimeout(() => { void poll(); }, delay);
    };
    void poll(); return () => { abort.abort(); clearTimeout(timer); };
  }, [access, supplied, accept]);
  const submit = useCallback(async (reaction?: ReactionCode) => {
    if (!access || active.current || !controller.current || controller.current.signal.aborted) return false;
    if (intent.current && reaction !== undefined) return false;
    const command = intent.current ?? (reaction ? { reaction, key: randomIntent() } : undefined);
    if (!command) return false;
    intent.current = command; active.current = true; setPending(true); setError('');
    const abort = controller.current;
    try {
      const event = await sendReaction(access, command.reaction, command.key, abort.signal);
      if (abort.signal.aborted) return false;
      accept([event]); intent.current = undefined; setUnresolved(undefined); return true;
    } catch (failure: unknown) {
      if (abort.signal.aborted) return false;
      const definitive = axios.isAxiosError(failure) && [400, 401, 403, 404, 409, 422].includes(failure.response?.status ?? 0);
      if (definitive) { intent.current = undefined; setUnresolved(undefined); }
      else setUnresolved(command.reaction);
      if (axios.isAxiosError(failure) && [401, 403].includes(failure.response?.status ?? 0)) setEvents([]);
      setError(sessionError(failure)); return false;
    } finally { if (!abort.signal.aborted) { active.current = false; setPending(false); } }
  }, [access, accept]);
  return { events, pending, error, unresolved, submit };
}
