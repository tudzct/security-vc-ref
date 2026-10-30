import { useBackground } from '../hooks/useBackground';
import { BackgroundChoices } from '../components/backgrounds/BackgroundChoices';
import BackgroundSnapshot6026_1184330 from '../components/design/BackgroundSnapshot6026_1184330';
import { getSessionAccess } from '../api/sessionAccess';
import { ParticipantsPanel } from '../components/participants/ParticipantsPanel';
import { reserveBroadcastPreview } from '../services/broadcastMedia';
import { Link } from 'react-router-dom';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSessionJoin } from '../hooks/useSessionJoin';
import { MediaPreview } from '../components/preview/MediaPreview';
import { DeviceSettings } from '../components/devices/DeviceSettings';
import { usePreviewMedia } from '../hooks/usePreviewMedia';
import { capturedFrames, type CapturedFrameId } from '../components/preview/capturedFrames';
import type { FrameBindings } from '../components/preview/bindCapturedTree';
import type { ParticipantRole } from '../services/previewService';
import './preview.css';

function subscribeViewport(change: () => void) {
  const media = window.matchMedia('(max-width: 639px)');
  media.addEventListener('change', change);
  return () => media.removeEventListener('change', change);
}

function isCapturedFrame(value: string | null): value is CapturedFrameId {
  return value !== null && Object.hasOwn(capturedFrames, value);
}

function localRole(value: string | null): ParticipantRole {
  return value === 'VIEWER' || value === 'HOST' || value === 'STAGE_PARTICIPANT' ? value : 'BROADCASTER';
}

export function PreviewPage() {
  const [query] = useSearchParams();
  const mobile = useSyncExternalStore(subscribeViewport, () => window.matchMedia('(max-width: 639px)').matches);
  const broadcaster = query.get('mode') === 'broadcaster';
  const role = localRole(query.get('role'));
  const preview = usePreviewMedia(role);
  const join = useSessionJoin();
  const [backgroundOpen, setBackgroundOpen] = useState(false);
  const background = useBackground(preview.videoStream, getSessionAccess(), join.result?.participant.participantId, join.state?.media ?? join.result?.media);
  const liveStream = query.get('mode') === 'stream' || role === 'VIEWER';
  const [menu, setMenu] = useState(false);
  const [settingsSignal, setSettingsSignal] = useState(0);
  const reference = query.get('frame');
  const referenceOnly = isCapturedFrame(reference);
  let frameId: CapturedFrameId = mobile ? '6066:89077' : broadcaster ? '6007:51246' : '6066:89729';
  if (mobile) {
    if (preview.state.cameraEnabled) frameId = preview.state.isReadyToJoin ? '6066:89053' : '6066:89011';
    else if (preview.state.cameraPermission !== 'UNKNOWN' || preview.state.microphonePermission !== 'UNKNOWN' || role === 'VIEWER') frameId = '6066:89039';
  } else if (preview.denied) frameId = broadcaster ? '6007:51266' : '6066:89749';
  else if (menu) frameId = broadcaster ? '6007:51317' : '6066:89800';
  else if (preview.state.cameraEnabled) frameId = broadcaster ? '6007:51341' : '6066:89824';
  if (mobile && (broadcaster || liveStream)) {
    frameId = role === 'VIEWER' ? (preview.state.isReadyToJoin ? '6012:45669' : '6012:45653') : preview.state.cameraEnabled ? '6012:45809' : '6012:45796';
  }
  if (join.pending) frameId = mobile ? role === 'VIEWER' ? '6012:45686' : '6066:89065' : broadcaster ? '6007:51391' : '6066:89824';
  if (referenceOnly) frameId = reference;
  const Frame = capturedFrames[frameId].component;
  const bindings: FrameBindings = {
    ...preview,
    videoStream: background.stream,
    showBackground: () => setBackgroundOpen(true),
    join: () => { if (!referenceOnly) void join.submit({ displayName: preview.displayName, microphoneEnabled: preview.state.microphoneEnabled, cameraEnabled: preview.state.cameraEnabled, microphoneDeviceId: preview.microphoneDeviceId, cameraDeviceId: preview.cameraDeviceId, speakerDeviceId: preview.speakerDeviceId, virtualBackgroundId: background.selectedId }); },
    joinPending: join.pending || background.pending,
    draftLocked: join.draftLocked,
    viewer: role === 'VIEWER',
    grant: () => { if (!referenceOnly) void preview.acquire(['camera', 'microphone']); },
    showMenu: () => setMenu((previous) => !previous),
    showSettings: () => setSettingsSignal(value => value + 1),
  };

  useEffect(() => {
    if (!preview.denied || referenceOnly) return;
    const previous = document.activeElement;
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
    dialog?.focus();
    return () => { if (previous instanceof HTMLElement && previous.isConnected) previous.focus(); };
  }, [preview.denied, referenceOnly]);

  if (join.result && !referenceOnly) {
    const self = join.state?.selfParticipant ?? join.result.participant;
    const session = join.state?.session ?? join.result.session;
    return <main className="preview-page joined-session" aria-label="Joined session">
      <header><h1>{session.kind === 'LIVE_STREAM' ? 'Live Stream' : 'Video Conference'}</h1><p>{session.status}</p></header>
      <section className="joined-self-tile" aria-label="Your participant tile">
        {self.cameraEnabled && preview.videoStream && <MediaPreview stream={background.stream ?? preview.videoStream} />}
        <div className="joined-avatar" aria-hidden="true">{self.displayName.trim().split(/\s+/).map((part) => part[0] ?? '').join('').slice(0,2)}</div>
        <p className="joined-name">{self.displayName}</p><p className="joined-media">{self.role} · Microphone {self.microphoneEnabled ? 'on' : 'off'} · Camera {self.cameraEnabled ? 'on' : 'off'}</p>
      </section>
      {session.kind === 'LIVE_STREAM' && <Link to="/broadcast" onClick={()=>reserveBroadcastPreview(preview.videoStream)} className="session-join-action">{self.role === 'HOST' ? 'Open broadcaster' : 'Watch broadcast'}</Link>}
      <ParticipantsPanel access={getSessionAccess()} selfId={self.participantId} />
      {session.kind === 'VIDEO_CONFERENCE' && <Link to="/session" className="session-join-action">Open conference</Link>}
      {join.error && <p className="preview-error" role="alert">{join.error}</p>}
      <button type="button" className="background-trigger" onClick={() => setBackgroundOpen(true)}>Virtual backgrounds</button>
      {backgroundOpen && <BackgroundChoices background={background} close={() => setBackgroundOpen(false)} />}
      <DeviceSettings selection={preview.selection} prepare={preview.prepareDevices} access={getSessionAccess()} participantId={self.participantId} media={join.state?.media ?? join.result.media} locked={join.pending} />
    </main>;
  }
  return (
    <main className={`preview-page${referenceOnly ? ' preview-reference' : ''}`} data-frame-id={!referenceOnly && !mobile && preview.state.cameraEnabled && !broadcaster ? "6026:1184330" : frameId}
      data-reference-only={referenceOnly || undefined}
      onKeyDown={(event) => {
        if (!preview.denied || referenceOnly) return;
        if (event.key === 'Escape') { preview.dismiss(); return; }
        if (event.key !== 'Tab') return;
        const dialog = event.currentTarget.querySelector<HTMLElement>('[role="dialog"]');
        const controls = dialog?.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]');
        if (!controls?.length) { event.preventDefault(); dialog?.focus(); return; }
        const first = controls[0]; const last = controls[controls.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog)) { event.preventDefault(); first.focus(); }
      }}>
      {!referenceOnly && !mobile && preview.state.cameraEnabled && !broadcaster ? <BackgroundSnapshot6026_1184330 bindings={{ frame: bindings }} /> : <Frame bindings={referenceOnly ? undefined : bindings} />}
      {!referenceOnly && mobile && <button type="button" className="background-trigger" onClick={() => setBackgroundOpen(true)}>Virtual backgrounds</button>}
      {!referenceOnly && backgroundOpen && <BackgroundChoices background={background} close={() => setBackgroundOpen(false)} />}
      {!referenceOnly && <DeviceSettings selection={preview.selection} prepare={preview.prepareDevices} openSignal={settingsSignal} locked={preview.pending || join.pending || join.draftLocked} />}
      {mobile && preview.denied && !referenceOnly && <div className="preview-dialog-scrim">
        <section className="preview-dialog" role="dialog" aria-modal="true" aria-label="Camera and microphone permission denied" tabIndex={-1}>
          <h2>Allow to use your microphone and camera</h2>
          <p>Access to Microphone and Camera is required. Enable permissions for Microphone and Camera by clicking “Allow” on the pop-up.</p>
          <div><button type="button" onClick={preview.dismiss}>Dismiss</button><button type="button" onClick={bindings.grant} disabled={preview.pending}>Retry</button></div>
        </section>
      </div>}
      {!referenceOnly && broadcaster && <button type="button" className="session-join-action" onClick={bindings.join} disabled={join.pending || !preview.state.isReadyToJoin}>Join session</button>}
      {!referenceOnly && join.error && <p className="preview-error" role="alert">{join.error}</p>}
      {!referenceOnly && <p className={preview.error && !preview.denied ? 'preview-error' : 'sr-only'} role="status" aria-live="polite">
        {preview.error || (preview.pending ? 'Requesting media access.' : preview.state.isReadyToJoin ? 'Name is ready.' : 'Enter a name with 1–50 characters after trimming.')}
      </p>}
    </main>
  );
}
