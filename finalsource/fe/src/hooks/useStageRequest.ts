import { useEffect, useRef, useState } from 'react';
import type { SessionAccess } from '../api/sessionAccess';
import { isDefinitiveJoinRejection, readSessionState, sessionError, type SessionState } from '../api/sessionApi';
import { stageIntentKey, submitStage, type StageCommand } from '../api/stageApi';

interface StageView { access?: Readonly<SessionAccess>; state?: SessionState; error: string; busy: boolean; uncertain: boolean }
interface Intent { key: string; command: StageCommand }
export function useStageRequest(access: Readonly<SessionAccess> | undefined, enabled: boolean) {
  const [view, setView] = useState<StageView>({ error: '', busy: false, uncertain: false });
  const scope = useRef<{ access: Readonly<SessionAccess>; abort: AbortController; active: boolean; intent?: Intent }>();
  useEffect(() => {
    if (!enabled || !access || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(access.sessionId)) return;
    const current = { access, abort: new AbortController(), active: false, intent: undefined as Intent | undefined };
    scope.current = current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let failures = 0;
    let cursor: string | undefined;
    setView({ access, error: '', busy: false, uncertain: false });
    const poll = async () => {
      let again = true;
      try {
        const next = await readSessionState(access, cursor, current.abort.signal);
        if (scope.current !== current || current.abort.signal.aborted) return;
        cursor = next.nextReactionCursor; failures = 0;
        setView(previous => ({ ...previous, access, state: previous.state && previous.state.session.version > next.session.version ? previous.state : next }));
      } catch (failure: unknown) {
        if (scope.current !== current || current.abort.signal.aborted) return;
        failures++;
        setView(previous => ({ ...previous, error: sessionError(failure) }));
        again = !isDefinitiveJoinRejection(failure) && failures < 5;
      }
      if (again && !current.abort.signal.aborted) timer = setTimeout(() => { void poll(); }, Math.min(8000, 1000 * 2 ** failures));
    };
    void poll();
    return () => { current.abort.abort(); clearTimeout(timer); if (scope.current === current) scope.current = undefined; };
  }, [access, enabled]);
  const state = enabled && access && view.access === access ? view.state : undefined;
  const pending = state?.stageRequests.find(request => request.status === 'PENDING' && request.participantId === state.selfParticipant.participantId);
  const available = state?.selfParticipant.role === 'VIEWER' && state.selfParticipant.status === 'JOINED' && state.stream?.status === 'LIVE' && state.session.status !== 'ENDED';
  const submit = async () => {
    const current = scope.current;
    if (!enabled || !access || current?.access !== access || current.active || (!current.intent && !available)) return;
    const intent = current.intent ?? { key: stageIntentKey(), command: pending
      ? { action: 'CANCEL' as const, requestId: pending.requestId, expectedVersion: pending.version }
      : { action: 'CREATE' as const } };
    current.intent = intent; current.active = true;
    setView(previous => ({ ...previous, busy: true, error: '' }));
    try {
      const result = await submitStage(access, intent.command, intent.key, current.abort.signal);
      if (scope.current !== current || current.abort.signal.aborted) return;
      current.intent = undefined;
      setView(previous => {
        const before = previous.state;
        if (!before || before.session.version > result.sessionVersion) return { ...previous, uncertain: false };
        const requests = before.stageRequests.filter(request => request.requestId !== result.request.requestId);
        return { ...previous, uncertain: false, state: { ...before, session: { ...before.session, version: result.sessionVersion }, stageRequests: [...requests, result.request] } };
      });
    } catch (failure: unknown) {
      if (scope.current !== current || current.abort.signal.aborted) return;
      const definitive = isDefinitiveJoinRejection(failure);
      if (definitive) current.intent = undefined;
      setView(previous => ({ ...previous, error: sessionError(failure), uncertain: !definitive }));
    } finally {
      current.active = false;
      if (scope.current === current && !current.abort.signal.aborted) setView(previous => ({ ...previous, busy: false }));
    }
  };
  return { pending, available, state, submit, busy: view.access === access && view.busy, error: view.access === access ? view.error : '', uncertain: view.access === access && view.uncertain };
}
