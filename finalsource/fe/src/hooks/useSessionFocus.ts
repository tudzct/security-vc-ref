import { useCallback, useEffect, useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import type { SessionAccess } from '../api/sessionAccess';
import { readSessionState, sessionError, type SessionState, type SessionSummary } from '../api/sessionApi';
import { preferenceIntent } from '../api/preferencesApi';
import { updateSpotlight, type SpotlightCommand } from '../api/spotlightApi';
import type { ViewControl } from './useViewPreference';

export function useSessionFocus(access: Readonly<SessionAccess> | undefined, state: SessionState | undefined, view: ViewControl) {
  const [committed, setCommitted] = useState<SessionSummary>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [uncertain, setUncertain] = useState(false);
  const [reconciling, setReconciling] = useState(false);
  const active = useRef(false), epoch = useRef(0), request = useRef<AbortController>();
  const intent = useRef<{ command: SpotlightCommand; key: string }>();
  const scope = access && state ? `${access.sessionId}:${state.selfParticipant.participantId}` : '';
  useEffect(() => {
    const ticket = ++epoch.current; active.current = false; intent.current = undefined;
    setCommitted(undefined); setPending(false); setError(''); setUncertain(false); setReconciling(false);
    return () => { epoch.current = ticket + 1; request.current?.abort(); };
  }, [access, scope]);
  useEffect(() => {
    if (!state || !scope || active.current || intent.current) return;
    setCommitted(prior => prior && prior.sessionId === state.session.sessionId && prior.version > state.session.version ? prior : state.session);
  }, [scope, state]);
  const session = committed?.sessionId === access?.sessionId ? committed : state?.session;
  const submit = useCallback(async (target?: string | null) => {
    if (!access || !state || !scope || active.current || view.disabled) return;
    if (intent.current && target !== undefined) return;
    const current = committed?.sessionId === access.sessionId && committed.version > state.session.version ? committed : state.session;
    const saved = intent.current ?? (target !== undefined ? { command: { targetParticipantId: target, expectedVersion: Math.max(current.version, view.version) }, key: preferenceIntent() } : undefined);
    if (!saved || !Number.isInteger(saved.command.expectedVersion) || (saved.command.targetParticipantId !== null && typeof saved.command.targetParticipantId !== 'string')) return;
    const ticket = epoch.current, controller = new AbortController(); request.current = controller;
    const timer = setTimeout(() => controller.abort(), 15_000);
    intent.current = saved; active.current = true; setPending(true); setError('');
    try {
      const result = await updateSpotlight(access, saved.command, saved.key, controller.signal);
      if (epoch.current !== ticket) return;
      setCommitted(prior => prior && prior.version > result.version ? prior : result); intent.current = undefined; setUncertain(false); setReconciling(false);
    } catch (failure: unknown) {
      if (epoch.current !== ticket) return;
      const status = isAxiosError(failure) ? failure.response?.status : undefined;
      const rejected = status !== undefined && status >= 400 && status < 500 && status !== 408;
      setError(sessionError(failure)); setUncertain(!rejected);
      if (rejected) {
        intent.current = undefined;
        if (status === 409) {
          setReconciling(true);
          try { const fresh = await readSessionState(access, undefined, controller.signal); if (epoch.current === ticket) { setCommitted(prior => prior && prior.version > fresh.session.version ? prior : fresh.session); setReconciling(false); } } catch { /* Retain the prior focus; refresh is an explicit recovery action. */ }
        }
      }
    } finally {
      clearTimeout(timer); if (epoch.current === ticket) { active.current = false; setPending(false); }
    }
  }, [access, scope, state, view.disabled, view.version, committed]);
  const refresh = useCallback(async () => {
    if (!access || active.current || intent.current) return;
    const ticket = epoch.current, controller = new AbortController(); request.current = controller;
    const timer = setTimeout(() => controller.abort(), 15_000); active.current = true; setPending(true);
    try { const fresh = await readSessionState(access, undefined, controller.signal); if (epoch.current === ticket) { setCommitted(prior => prior && prior.version > fresh.session.version ? prior : fresh.session); setReconciling(false); setError(''); } }
    catch (failure: unknown) { if (epoch.current === ticket) setError(sessionError(failure)); }
    finally { clearTimeout(timer); if (epoch.current === ticket) { active.current = false; setPending(false); } }
  }, [access]);
  const blocked = pending || uncertain || reconciling;
  const canSpotlight = !!state && ['HOST', 'BROADCASTER', 'STAGE_PARTICIPANT'].includes(state.selfParticipant.role) && state.session.status === 'LIVE';
  return { pinId: view.view?.focusedParticipantId ?? null, spotlightId: session?.spotlightedParticipantId ?? null, pending: pending || view.pending,
    error: error || view.error, uncertain: uncertain || view.uncertain, canSpotlight, disabled: blocked || view.disabled,
    viewControl: blocked ? { ...view, disabled: true } : view,
    pin: (target: string | null) => { if (!blocked) void view.change({ focusedParticipantId: target }); },
    spotlight: (target: string | null) => { if (canSpotlight && !blocked) void submit(target); },
    retry: () => { if (view.error) view.retry(); else if (reconciling) void refresh(); else void submit(); },
    refresh: () => { void refresh(); } };
}
export type SessionFocus = ReturnType<typeof useSessionFocus>;
