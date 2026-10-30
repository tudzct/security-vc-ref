import { useBackground } from '../hooks/useBackground';
import { BackgroundChoices } from '../components/backgrounds/BackgroundChoices';
import { ParticipantBrand } from '../components/participants/ParticipantBrand';
import { DeviceSettings } from '../components/devices/DeviceSettings';
import { MediaPreview } from '../components/preview/MediaPreview';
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
  const selected = new URLSearchParams(window.location.search).get('frame');
  const reference = selected !== null && Object.hasOwn(snapshots, selected);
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
    <section className="conference-stage" style={{ position: 'relative', overflow: 'hidden' }} aria-label="Your participant tile">
      {self?.cameraEnabled && deviceStream && <MediaPreview stream={background.stream ?? deviceStream} />}
      {self ? <><div className="conference-avatar" aria-hidden="true">{self.displayName.trim().split(/\s+/).map(word => word[0] ?? '').join('').slice(0,2)}</div><p>{self.displayName} (You)</p><p className="conference-devices">{self.role} · Microphone {self.microphoneEnabled ? 'on' : 'off'} · Camera {self.cameraEnabled ? 'on' : 'off'}</p>{(!self.cameraEnabled || !deviceStream?.getVideoTracks().some(track => track.readyState === 'live')) && <p className="conference-devices">No video track is attached to this roster view.</p>}</> : <p role="status">Loading joined session…</p>}
    </section>
    {error && <p role="alert" className="conference-error">{error}</p>}
    <SessionPanels sessionState={state} reactions={state?.reactions} access={access} selfId={self?.participantId} embedded />
    {self && <button type="button" className="background-trigger" onClick={() => setBackgroundOpen(true)}>Virtual backgrounds</button>}
    {self && backgroundOpen && <BackgroundChoices background={background} close={() => setBackgroundOpen(false)} />}
    {self && <DeviceSettings access={access} participantId={self.participantId} media={state?.media} enabled={{ camera: self.cameraEnabled, microphone: self.microphoneEnabled }} onStream={setDeviceStream} />}
  </main>;
}
