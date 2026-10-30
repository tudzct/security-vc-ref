import { useEffect, useState, useSyncExternalStore } from 'react';
import { getSessionAccess, subscribeSessionAccess, type SessionAccess } from '../api/sessionAccess';
import { readViewerSession, type ViewerSession } from '../api/viewerApi';
import { isDefinitiveJoinRejection } from '../api/sessionApi';

interface ViewerState { access?: Readonly<SessionAccess>; view?: ViewerSession; phase: 'loading' | 'ready' | 'unavailable' }
export function useViewerSession(enabled: boolean) {
  const access = useSyncExternalStore(subscribeSessionAccess, getSessionAccess);
  const [state, setState] = useState<ViewerState>({ phase: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enabled || !access) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let failures = 0;
    let latestVersion = 0;
    const poll = async () => {
      let retry = true;
      try {
        const view = await readViewerSession(access, controller.signal);
        if (controller.signal.aborted) return;
        if (view.sessionVersion < latestVersion) throw new Error('Stale representation');
        latestVersion = view.sessionVersion;
        failures = 0;
        setState({ access, view, phase: 'ready' });
      } catch (error: unknown) {
        if (controller.signal.aborted) return;
        failures++;
        // Drop LIVE state immediately; a failed read must never leave stale playback active.
        setState({ access, phase: 'unavailable' });
        retry = !isDefinitiveJoinRejection(error) && failures < 5;
      }
      if (retry && !controller.signal.aborted) timer = setTimeout(() => { void poll(); }, Math.min(5000, 1000 * 2 ** failures));
    };
    setState({ access, phase: 'loading' });
    void poll();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [access, enabled, attempt]);
  const current = enabled && access && state.access === access ? state : { phase: 'unavailable' as const };
  return { access, view: 'view' in current ? current.view : undefined, phase: current.phase, retry: () => setAttempt(value => value + 1) };
}
