import { RecordingControls } from '../components/recording/RecordingControls';
import { useSessionFocus } from '../hooks/useSessionFocus';
import { FocusTile, FocusStatus } from '../components/focus/FocusTile';
import { useParticipants } from '../hooks/useParticipants';
import { useViewPreference } from '../hooks/useViewPreference';
import { ViewControls } from '../components/layout/ViewControls';
import { SessionLayout, LayoutVideo } from '../components/layout/SessionLayout';
import { useBackground } from '../hooks/useBackground';
import { BackgroundChoices } from '../components/backgrounds/BackgroundChoices';
import { ParticipantBrand } from '../components/participants/ParticipantBrand';
import { DeviceSettings } from '../components/devices/DeviceSettings';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { getSessionAccess, subscribeSessionAccess } from '../api/sessionAccess';
import { readSessionState, sessionError, isDefinitiveJoinRejection, type SessionState } from '../api/sessionApi';
import { SessionPanels } from '../components/chat/SessionPanels';
import { SnapshotFrame } from '../components/broadcast/SnapshotFrame';
import { snapshots, type SnapshotId } from '../components/design/snapshots';
import './preview.css';
import '../components/participants/participants.css';
export function ConferencePage() {
  const access = useSyncExternalStore(subscribeSessionAccess, getSessionAccess);
  const [state, setState] = useState<SessionState>();
  const [error, setError] = useState('');
  const [deviceStream, setDeviceStream] = useState<MediaStream>();
  const [backgroundOpen, setBackgroundOpen] = useState(false);
  const background = useBackground(deviceStream, access, state?.selfParticipant.participantId, state?.media);
  const viewControl = useViewPreference(access, state);
  const focus = useSessionFocus(access, state, viewControl);
  const selected = new URLSearchParams(window.location.search).get('frame');
  const reference = selected !== null && Object.hasOwn(snapshots, selected);
  const roster = useParticipants(reference ? undefined : access, !reference && !!state);
  useEffect(() => {
    setState(undefined); setError('');
    if (reference) return;
    if (!access) { setError('Session access is unavailable. Open your local session invitation.'); return; }
    let stopped = false, cursor: string | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    const refresh = async () => {
      try {
        const next = await readSessionState(access, cursor, controller.signal);
        if (stopped) return;
        cursor = next.nextReactionCursor;
        setState(current => current && current.session.version > next.session.version ? current : next); setError('');
      } catch (failure: unknown) { if (!stopped && !controller.signal.aborted) { setError(sessionError(failure)); if (isDefinitiveJoinRejection(failure)) setState(undefined); } }
      if (!stopped) timer = setTimeout(() => { void refresh(); }, 5000);
    };
    void refresh();
    return () => { stopped = true; controller.abort(); clearTimeout(timer); };
  }, [access, reference]);
  if (reference) return <main className="broadcast-root" aria-label="Frozen conference reference"><SnapshotFrame id={selected as SnapshotId} reference /></main>;
  const self = state?.selfParticipant;
  return <main className="conference-page" aria-label="Joined video conference" data-session-kind={state?.session.kind}>
    <header className="conference-header"><div aria-label="100ms"><ParticipantBrand /></div><span>{state?.session.kind === 'LIVE_STREAM' ? 'Live Stream' : 'Video Conference'}</span><span className="conference-status">{state?.session.status ?? 'Connecting'}</span></header>
    <SessionLayout kind={state?.session.kind} view={viewControl.view} focus={focus}>
      {self ? <FocusTile key={self.participantId} participantId={self.participantId} displayName={self.displayName} role={self.role} local control={focus}><LayoutVideo stream={self.cameraEnabled ? background.stream ?? deviceStream : undefined} muted label={`${self.displayName} (You)`} /></FocusTile> : <p role="status">Loading joined session…</p>}
      {roster.items.filter(person => person.status === 'JOINED' && person.participantId !== self?.participantId).map(person => <FocusTile key={person.participantId} participantId={person.participantId} displayName={person.displayName} role={person.role} control={focus}><LayoutVideo muted label={person.displayName} /></FocusTile>)}
    </SessionLayout>
    <RecordingControls access={access} state={state} onState={next=>setState(current=>current&&current.session.version>next.session.version?current:next)} />
    <FocusStatus control={focus} />
    {roster.nextCursor && <button type="button" disabled={roster.busy} onClick={roster.more}>More participants</button>}
    {roster.error && <p role="alert">{roster.error}<button type="button" onClick={roster.retry}>Retry participants</button></p>}
    {self && <ViewControls control={focus.viewControl} hasShare={state?.share?.status === 'ACTIVE'} />}
    {viewControl.view?.sidePanel === 'SETTINGS' && <aside className="view-settings-panel" aria-label="Settings side panel"><h2>Settings</h2><p>Use Device settings to configure your audio and video.</p><button type="button" disabled={focus.viewControl.disabled} onClick={() => { void viewControl.change({ sidePanel: null }); }}>Close Settings</button></aside>}
    {error && <p role="alert" className="conference-error">{error}</p>}
    <SessionPanels viewControl={focus.viewControl} sessionState={state} reactions={state?.reactions} access={access} selfId={self?.participantId} embedded />
    {self && <button type="button" className="background-trigger" onClick={() => setBackgroundOpen(true)}>Virtual backgrounds</button>}
    {self && backgroundOpen && <BackgroundChoices background={background} close={() => setBackgroundOpen(false)} />}
    {self && <DeviceSettings access={access} participantId={self.participantId} media={state?.media} enabled={{ camera: self.cameraEnabled, microphone: self.microphoneEnabled }} onStream={setDeviceStream} />}
  </main>;
}
