import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createMessage, readMessages, type ChatMessage } from '../api/chatApi';
import type { SessionAccess } from '../api/sessionAccess';
import { sessionError } from '../api/sessionApi';

function merge(rows: ChatMessage[], received: ChatMessage[]): ChatMessage[] {
  const unique = new Map(rows.map(row => [row.messageId, row]));
  for (const row of received) unique.set(row.messageId, row);
  return Array.from(unique.values()).sort((a, b) => a.sequence - b.sequence).slice(-500);
}
const rejectedAccess = (failure: unknown) => axios.isAxiosError(failure) && [401, 403, 404].includes(failure.response?.status ?? 0);
function commandKey(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
}
export function useChat(access: Readonly<SessionAccess> | undefined, open: boolean) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [historyError, setHistoryError] = useState(''), [sendError, setSendError] = useState('');
  const [loading, setLoading] = useState(false), [loaded, setLoaded] = useState(false), [sending, setSending] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const scope = useRef(0), view = useRef(0), sendingLock = useRef(false);
  const intent = useRef<{ text: string; key: string }>();
  const post = useRef<AbortController>();
  useEffect(() => {
    const ticket = ++scope.current; intent.current = undefined; sendingLock.current = false;
    setMessages([]); setDraft(''); setSendError(''); setSending(false);
    return () => { scope.current = ticket + 1; post.current?.abort(); };
  }, [access]);
  useEffect(() => {
    const ticket = ++view.current;
    let stopped = false, cursor: string | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    setHistoryError(''); setLoaded(false); setLoading(false);
    if (!open) return;
    if (!access) { setMessages([]); setHistoryError('Session access is unavailable. Open your local session invitation.'); return; }
    const current = access;
    const valid = () => !stopped && ticket === view.current;
    async function poll() {
      if (!valid()) return;
      setLoading(true);
      let delay = 4000;
      try {
        const page = await readMessages(current, cursor, controller.signal);
        if (!valid()) return;
        // Only the read API advances this cursor; a POST may overtake unread history.
        cursor = page.nextCursor;
        setMessages(rows => merge(rows, page.items)); setLoaded(true); setHistoryError('');
        delay = page.items.length === 50 ? 200 : 4000;
      } catch (failure: unknown) {
        if (!valid()) return;
        setHistoryError(sessionError(failure));
        if (rejectedAccess(failure)) { setMessages([]); return; }
        delay = 8000;
      } finally { if (valid()) setLoading(false); }
      if (valid()) timer = setTimeout(() => { void poll(); }, delay);
    }
    void poll();
    return () => { stopped = true; view.current = ticket + 1; controller.abort(); clearTimeout(timer); post.current?.abort(); };
  }, [access, open, refresh]);
  const updateDraft = useCallback((value: string) => { if (!sendingLock.current) { intent.current = undefined; setDraft(value); setSendError(''); } }, []);
  const send = async () => {
    const count = Array.from(draft.trim()).length;
    if (!open || !access || sendingLock.current || count < 1 || count > 1000) return;
    sendingLock.current = true; setSending(true); setSendError('');
    const submitted = intent.current?.text === draft ? intent.current : { text: draft, key: commandKey() };
    intent.current = submitted;
    const ticket = scope.current, screen = view.current;
    const request = new AbortController(); post.current = request;
    try {
      const message = await createMessage(access, submitted.text, submitted.key, request.signal);
      if (ticket !== scope.current || screen !== view.current || request.signal.aborted) return;
      setMessages(rows => merge(rows, [message])); setDraft(value => value === submitted.text ? '' : value); intent.current = undefined;
    } catch (failure: unknown) {
      if (ticket === scope.current && screen === view.current && !request.signal.aborted) {
        setSendError(sessionError(failure));
        if (rejectedAccess(failure)) setMessages([]);
      }
    } finally {
      if (ticket === scope.current) { sendingLock.current = false; setSending(false); }
    }
  };
  return { messages, draft, updateDraft, send, sendError, historyError, loading, loaded, sending, retryHistory: () => setRefresh(value => value + 1) };
}
