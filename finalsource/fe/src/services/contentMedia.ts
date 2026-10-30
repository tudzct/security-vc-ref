import type { SessionAccess } from '../api/sessionAccess';
import type { ContentShare } from '../api/contentApi';
import type { MediaConnection } from './broadcastMedia';
export async function connectContent(access: SessionAccess, share: Pick<ContentShare, 'shareId' | 'sourceReference'>, publish: boolean, stream: MediaStream | undefined, onTrack: (stream: MediaStream) => void, signal: AbortSignal): Promise<MediaConnection> {
  const prefix = `/media/sessions/${access.sessionId}/shares/${share.shareId}/${share.sourceReference}/`;
  const peer = new RTCPeerConnection({ iceServers: [] });
  let resource: URL | undefined, closed = false;
  const close = async () => {
    if (closed) return; closed = true; peer.close(); signal.removeEventListener('abort', abort);
    if (resource) await fetch(resource, { method: 'DELETE', headers: { Authorization: `Bearer ${access.accessToken}` }, signal: AbortSignal.timeout(3000) }).catch(() => undefined);
  };
  const abort = () => { void close(); };
  signal.addEventListener('abort', abort, { once: true });
  try {
    if (publish) {
      if (!stream?.getVideoTracks().some(track => track.readyState === 'live')) throw new Error('Content unavailable');
      for (const track of stream.getTracks()) peer.addTrack(track, stream);
    } else { peer.addTransceiver('video', { direction: 'recvonly' }); peer.addTransceiver('audio', { direction: 'recvonly' }); }
    const incoming = new MediaStream(); peer.ontrack = event => { incoming.addTrack(event.track); onTrack(incoming); };
    await peer.setLocalDescription(await peer.createOffer());
    if (peer.iceGatheringState !== 'complete') await new Promise<void>((resolve, reject) => {
      const cleanup = () => { clearTimeout(timer); peer.removeEventListener('icegatheringstatechange', check); signal.removeEventListener('abort', stop); };
      const check = () => { if (peer.iceGatheringState === 'complete') { cleanup(); resolve(); } };
      const stop = () => { cleanup(); reject(new Error('Cancelled')); };
      const timer = setTimeout(() => { cleanup(); reject(new Error('Media timeout')); }, 5000);
      peer.addEventListener('icegatheringstatechange', check); signal.addEventListener('abort', stop, { once: true }); if (signal.aborted) stop();
    });
    const r = await fetch(prefix + (publish ? 'whip' : 'whep'), { method: 'POST', headers: { Authorization: `Bearer ${access.accessToken}`, 'Content-Type': 'application/sdp' }, body: peer.localDescription?.sdp, signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]) });
    const location = r.headers.get('Location'); if (!r.ok || !location) throw new Error('Content unavailable');
    const target = new URL(location, new URL(prefix, locationOrigin()));
    if (target.origin !== window.location.origin || !target.pathname.startsWith(prefix) || target.hash || target.search) throw new Error('Media resource rejected');
    resource = target;
    const answer = await r.text(); if (answer.length > 262144) throw new Error('Media size');
    await peer.setRemoteDescription({ type: 'answer', sdp: answer }); if (signal.aborted) throw new Error('Cancelled');
    return { peer, close };
  } catch (failure) { await close(); throw failure; }
}
function locationOrigin(): string { return window.location.origin; }
