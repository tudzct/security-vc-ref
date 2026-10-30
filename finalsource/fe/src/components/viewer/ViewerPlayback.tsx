import { useEffect, useRef, useState } from 'react';
import type { SessionAccess } from '../../api/sessionAccess';
import { connectMedia } from '../../services/broadcastMedia';

export function ViewerPlayback({ access, streamVersion, muted }: { access: SessionAccess; streamVersion: number; muted: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [received, setReceived] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const element = video.current;
    let close: (() => Promise<void>) | undefined;
    let peer: RTCPeerConnection | undefined;
    let deadline: ReturnType<typeof setTimeout> | undefined;
    const unavailable = () => {
      if (controller.signal.aborted) return;
      controller.abort();
      if (element) element.srcObject = null;
      void close?.();
      setFailed(true);
    };
    setFailed(false);
    setReceived(false);
    if (streamVersion < 2) { unavailable(); return; }
    // UC-03 commits LIVE at startingVersion+1; the server independently authorizes this exact path.
    void connectMedia(access, streamVersion - 1, false, undefined, stream => {
      if (!controller.signal.aborted && element) {
        element.srcObject = stream;
        void element.play().catch((error: unknown) => {
          if (!controller.signal.aborted && !(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
        });
      }
    }, controller.signal).then(connection => {
      if (controller.signal.aborted) { void connection.close(); return; }
      close = connection.close;
      peer = connection.peer;
      peer.onconnectionstatechange = () => { if (peer?.connectionState === 'failed' || peer?.connectionState === 'disconnected') unavailable(); };
      deadline = setTimeout(() => { if (!element || element.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) unavailable(); }, 15000);
    }).catch(() => { unavailable(); });
    return () => {
      controller.abort(); clearTimeout(deadline);
      if (peer) peer.onconnectionstatechange = null;
      void close?.();
      if (element) { element.pause(); element.srcObject = null; }
    };
  }, [access, streamVersion, attempt]);
  return <div className="viewer-media" aria-busy={!received && !failed}>
    <video ref={video} autoPlay playsInline muted={muted} aria-label="Live broadcast" onLoadedData={() => setReceived(true)} onPlaying={() => { setReceived(true); setFailed(false); }} />
    {!received && !failed && <p role="status">Loading live stream…</p>}
    {failed && <div className="viewer-media-error" role="alert"><p>The request could not be completed.</p>
      {attempt < 3 && <button onClick={() => setAttempt(value => value + 1)}>Retry playback</button>}</div>}
  </div>;
}
