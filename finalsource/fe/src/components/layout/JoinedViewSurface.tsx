import { RecordingControls } from '../recording/RecordingControls';
import { useSessionFocus } from '../../hooks/useSessionFocus';
import { FocusTile, FocusStatus } from '../focus/FocusTile';
import { useEffect, useState, type ReactNode } from 'react';
import type { SessionAccess } from '../../api/sessionAccess';
import { isDefinitiveJoinRejection, readSessionState, type SessionState } from '../../api/sessionApi';
import { useViewPreference } from '../../hooks/useViewPreference';
import { SessionPanels } from '../chat/SessionPanels';
import { SessionLayout } from './SessionLayout';
import { ViewControls } from './ViewControls';

/** Personal view hydration for a viewer representation that omits preferences. */
export function JoinedViewSurface({ access, children }: { access?: Readonly<SessionAccess>; children: ReactNode }) {
  const [state, setState] = useState<SessionState>();
  const [error, setError] = useState('');
  const control = useViewPreference(access, state);
  const focus = useSessionFocus(access, state, control);
  useEffect(() => {
    setState(undefined); setError('');
    if (!access) return;
    const abort = new AbortController(); let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = async () => {
      try {
        const next = await readSessionState(access, undefined, abort.signal);
        if (!abort.signal.aborted) { setState(previous => previous && previous.session.version > next.session.version ? previous : next); setError(''); }
      } catch (failure: unknown) {
        if (!abort.signal.aborted) { setError('The request could not be completed.'); if (isDefinitiveJoinRejection(failure)) setState(undefined); }
      }
      if (!abort.signal.aborted) timer = setTimeout(() => { void refresh(); }, 5000);
    };
    void refresh(); return () => { abort.abort(); clearTimeout(timer); };
  }, [access]);
  return <>
    <SessionLayout kind="LIVE_STREAM" view={control.view} focus={focus}><FocusTile participantId={state?.session.hostParticipantId??''} displayName="Live broadcast" role="HOST" control={focus}>{children}</FocusTile></SessionLayout>
    <RecordingControls access={access} state={state} onState={next=>setState(current=>current&&current.session.version>next.session.version?current:next)} />
    <FocusStatus control={focus} />
    {state && state.selfParticipant.status === 'JOINED' && <ViewControls control={focus.viewControl} hasShare={state.share?.status === 'ACTIVE'} />}
    {error && <p role="alert">{error}</p>}
    {control.view?.sidePanel === 'SETTINGS' && <aside className="view-settings-panel" aria-label="Settings side panel"><h2>Settings</h2><p>Use Device settings to choose your microphone, camera, and speaker.</p><button type="button" disabled={focus.viewControl.disabled} onClick={() => { void control.change({ sidePanel: null }); }}>Close Settings</button></aside>}
    <SessionPanels access={access} selfId={state?.selfParticipant.participantId} sessionState={state} reactions={state?.reactions} viewControl={focus.viewControl} />
  </>;
}
