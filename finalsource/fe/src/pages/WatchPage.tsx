import { JoinedViewSurface } from '../components/layout/JoinedViewSurface';
import { JoinedDeviceSettings } from '../components/devices/JoinedDeviceSettings';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useViewerSession } from '../hooks/useViewerSession';
import { ViewerPlayback } from '../components/viewer/ViewerPlayback';
import { viewerFrames, type ViewerFrameId } from '../components/viewer/viewerFrames';
import './preview.css';
import './watch.css';
import { StageRequestPanel } from '../components/stage/StageRequestPanel';
import { SnapshotFrame } from '../components/broadcast/SnapshotFrame';
import { snapshots, type SnapshotId } from '../components/design/snapshots';

function frameId(value: string | null): value is ViewerFrameId { return value !== null && Object.hasOwn(viewerFrames, value); }

export function WatchPage() {
  const [query] = useSearchParams();
  const requestedFrame = query.get('frame');
  const sharedReference = requestedFrame !== null && Object.hasOwn(snapshots, requestedFrame);
  const reference = frameId(requestedFrame) || sharedReference;
  const { access, view, phase, retry } = useViewerSession(!reference);
  const [menu, setMenu] = useState(false);
  const [muted, setMuted] = useState(true);
  const button = useRef<HTMLButtonElement>(null);
  const menuControl = useRef<HTMLButtonElement>(null);
  const menuClose = useRef<HTMLButtonElement>(null);
  useEffect(() => { setMuted(true); setMenu(false); }, [access, view?.streamVersion]);
  useEffect(() => {
    if (menu) {
      const first = menuControl.current;
      if (first && !first.disabled) first.focus();
      else menuClose.current?.focus();
    }
  }, [menu]);
  if (sharedReference && requestedFrame !== null) return <SnapshotFrame id={requestedFrame as SnapshotId} reference />;
  if (frameId(requestedFrame)) {
    const spec = viewerFrames[requestedFrame];
    const Frame = spec.component;
    return <main className={`viewer-reference ${spec.name === 'Screen Header' ? 'viewer-reference-header' : ''}`} data-frame-id={requestedFrame}
      style={{ width: spec.width, height: spec.height }}><Frame /></main>;
  }
  const closeMenu = () => { setMenu(false); button.current?.focus(); };
  return <main className="viewer-page" data-stream-state={view?.streamStatus ?? phase} aria-label="Live stream viewer">
    <header className="viewer-header"><div className="viewer-title"><span className={`viewer-badge ${view?.canPlayMedia ? 'viewer-live' : ''}`}>{view?.streamStatus ?? 'Unavailable'}</span>
      <span>{view?.viewerRole === 'STAGE_PARTICIPANT' ? 'Stage participant' : 'Viewer'}</span></div>
      <button ref={button} type="button" aria-label="Viewer session menu" aria-haspopup="menu" aria-expanded={menu} aria-controls={menu ? 'viewer-menu' : undefined} onClick={() => setMenu(open => !open)} onKeyDown={event => { if (event.key === 'Escape' && menu) { event.preventDefault(); closeMenu(); } }}>Session menu</button>
      {menu && <div id="viewer-menu" role="menu" aria-label="Viewer session actions" className="viewer-menu" onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); closeMenu(); }
        if (event.key === 'Tab') closeMenu();
      }}>
        <button ref={menuControl} type="button" role="menuitemcheckbox" aria-checked={!muted} disabled={!view?.canPlayMedia} onClick={() => { setMuted(value => !value); closeMenu(); }}>{muted ? 'Unmute audio' : 'Mute audio'}</button>
        <button ref={menuClose} type="button" role="menuitem" onClick={closeMenu}>Close menu</button>
      </div>}
    </header>
    {phase === 'loading' && <div className="viewer-empty" role="status">Loading live stream…</div>}
    <JoinedViewSurface access={access}>{phase === 'ready' && view && access && (view.canPlayMedia
      ? <ViewerPlayback key={`${access.sessionId}:${view.streamVersion}`} access={access} streamVersion={view.streamVersion} muted={muted} />
      : <div className="viewer-empty" role="status">{view.streamStatus === 'ENDED' ? 'This live stream has ended.' : 'Waiting for the live stream.'}</div>)}</JoinedViewSurface>
    {phase === 'unavailable' && <div className="viewer-empty" role="alert"><p>The request could not be completed.</p>{access
      ? <button type="button" onClick={retry}>Retry</button> : <p>Open your local viewer invitation.</p>}</div>}
    {!reference && <JoinedDeviceSettings access={access} />}
    <StageRequestPanel access={access} enabled={!reference} />
    {view?.canPlayMedia && <footer className="viewer-footer"><button type="button" aria-pressed={!muted} onClick={() => setMuted(value => !value)}>{muted ? 'Unmute audio' : 'Mute audio'}</button><span>Audio starts muted</span></footer>}
  </main>;
}
