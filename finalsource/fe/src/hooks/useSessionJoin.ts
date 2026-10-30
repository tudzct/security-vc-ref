import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { getSessionAccess, subscribeSessionAccess } from '../api/sessionAccess';
import { joinSession, readSessionState, sessionError, isDefinitiveJoinRejection, type JoinDraft, type JoinResult, type SessionState } from '../api/sessionApi';

export function useSessionJoin() {
  const access = useSyncExternalStore(subscribeSessionAccess, getSessionAccess);
  const [result, setResult] = useState<JoinResult>();
  const [state, setState] = useState<SessionState>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const intent = useRef<{ access: typeof access; signature: string; key: string; draft: Readonly<JoinDraft> }>();
  const running = useRef(false);
  const joinAbort = useRef<AbortController>();
  const epoch = useRef(0);
  useEffect(() => {
    const invalidate = () => { epoch.current++; joinAbort.current?.abort(); };
    invalidate(); running.current = false;
    intent.current = undefined; setResult(undefined); setState(undefined); setError(''); setPending(false);
    return invalidate;
  }, [access]);
  const submit = useCallback(async (draft: JoinDraft) => {
    if (running.current || result || [...draft.displayName.trim()].length < 1 || [...draft.displayName.trim()].length > 50) return;
    if (!access) { setError('Session access is unavailable. Obtain a session invitation from the provisioning service.'); return; }
    const signature = JSON.stringify(draft);
    if (intent.current && (intent.current.signature !== signature || intent.current.access !== access)) {
      setError('Retry the pending join with its original selections before changing the request.'); return;
    }
    const command = intent.current ?? { access, signature, key: crypto.randomUUID(), draft: Object.freeze({ ...draft }) };
    intent.current = command;
    running.current = true; setPending(true); setError('');
    const controller = new AbortController(); joinAbort.current = controller;
    const ticket = epoch.current;
    try {
      const joined = await joinSession(access, command.draft, command.key, controller.signal);
      if (ticket !== epoch.current) return;
      setResult(joined); intent.current = undefined;
    } catch (failure: unknown) {
      if (ticket === epoch.current && !controller.signal.aborted) {
        if (isDefinitiveJoinRejection(failure)) intent.current = undefined;
        setError(sessionError(failure));
      }
    } finally {
      if (ticket === epoch.current) { running.current = false; setPending(false); }
    }
  }, [access, result]);
  useEffect(() => {
    if (!access || !result) return;
    const controller = new AbortController(); let stopped = false; let cursor: string | undefined; let timer: ReturnType<typeof setTimeout>;
    const update = async () => {
      try {
        const next = await readSessionState(access, cursor, controller.signal);
        if (!stopped) { cursor = next.nextReactionCursor; setState(next); setError(''); }
      } catch (failure: unknown) { if (!stopped) setError(sessionError(failure)); }
      if (!stopped) timer = setTimeout(() => { void update(); }, 3000);
    };
    void update();
    return () => { stopped = true; controller.abort(); clearTimeout(timer); };
  }, [access, result]);
  return { submit, result, state, pending, error, draftLocked: !!intent.current, accessAvailable: !!access };
}
