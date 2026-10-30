import { useCallback, useEffect, useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import type { SessionAccess } from '../api/sessionAccess';
import { sessionError, type SessionState, type ViewPreference } from '../api/sessionApi';
import { preferenceIntent, updatePreferences, type PreferencePatch } from '../api/preferencesApi';

export type ViewPatch = Pick<PreferencePatch, 'layout' | 'pictureInPicture' | 'sidePanel' | 'focusedParticipantId'>;
export function useViewPreference(access: Readonly<SessionAccess> | undefined, state: SessionState | undefined) {
  const [committed, setCommitted] = useState<{ scope: string; version: number; view: ViewPreference }>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [uncertain, setUncertain] = useState(false);
  const running = useRef(false);
  const intent = useRef<{ patch: ViewPatch; key: string }>();
  const request = useRef<AbortController>();
  const epoch = useRef(0);
  const scope = access && state ? `${access.sessionId}:${state.selfParticipant.participantId}` : '';
  useEffect(() => {
    const ticket = ++epoch.current; running.current = false; intent.current = undefined;
    setCommitted(undefined); setPending(false); setError(''); setUncertain(false);
    return () => { epoch.current = ticket + 1; request.current?.abort(); };
  }, [access, scope]);
  // Failed or uncertain commands retain the last visible acknowledged layout.
  useEffect(() => {
    if (!state || !scope || running.current || intent.current) return;
    setCommitted(current => current?.scope === scope && current.version > state.session.version ? current : { scope, version: state.session.version, view: state.view });
  }, [scope, state]);
  const submit = useCallback(async (patch?: ViewPatch) => {
    if (!access || !state || !scope || running.current) return;
    if (intent.current && patch) return;
    const command = intent.current ?? (patch ? { patch: { ...patch }, key: preferenceIntent() } : undefined);
    if (!command) return;
    const currentEpoch = epoch.current;
    intent.current = command; running.current = true; setPending(true); setError('');
    const controller = new AbortController(); request.current = controller;
    const timer = setTimeout(() => controller.abort(), 15_000);
    try {
      const result = await updatePreferences(access, state.selfParticipant.participantId, command.patch, command.key, controller.signal);
      if (epoch.current !== currentEpoch) return;
      setCommitted(current => current?.scope === scope && current.version > result.sessionVersion ? current : { scope, version: result.sessionVersion, view: result.view });
      intent.current = undefined; setUncertain(false);
    } catch (failure: unknown) {
      if (epoch.current !== currentEpoch) return;
      const status = isAxiosError(failure) ? failure.response?.status : undefined;
      const rejected = status !== undefined && status >= 400 && status < 500 && status !== 408;
      if (rejected) intent.current = undefined;
      setUncertain(!rejected); setError(sessionError(failure));
    } finally {
      clearTimeout(timer);
      if (epoch.current === currentEpoch) { running.current = false; setPending(false); }
    }
  }, [access, scope, state]);
  const view = committed?.scope === scope ? committed.view : state?.view;
  const version = committed?.scope === scope ? Math.max(committed.version, state?.session.version ?? 0) : state?.session.version ?? 0;
  return { view, version, pending, error, uncertain, change: submit, retry: () => submit(), disabled: pending || uncertain || !state || !access };
}
export type ViewControl = ReturnType<typeof useViewPreference>;
