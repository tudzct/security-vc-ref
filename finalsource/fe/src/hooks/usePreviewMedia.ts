import { useCallback, useEffect, useRef, useState } from 'react';
import { PreviewService, type MediaKind, type ParticipantRole, type PreviewOutcomes } from '../services/previewService';
import { defaultDevices, prepareDeviceSelection } from '../services/deviceMedia';
import type { DeviceSelection } from '../api/preferencesApi';

const emptyOutcomes: PreviewOutcomes = {
  camera: { permission: 'UNKNOWN', available: false },
  microphone: { permission: 'UNKNOWN', available: false },
};

function stopStream(stream: MediaStream | undefined) {
  stream?.getTracks().forEach((track) => {
    track.onended = null;
    track.stop();
  });
}

export function usePreviewMedia(role: ParticipantRole) {
  const [participantKey] = useState(() => crypto.randomUUID());
  const [displayName, setDisplayName] = useState('');
  const [outcomes, setOutcomes] = useState<PreviewOutcomes>(emptyOutcomes);
  const [requested, setRequested] = useState({ camera: false, microphone: false });
  const [pending, setPending] = useState(false);
  const [denied, setDenied] = useState(false);
  const [error, setError] = useState('');
  const [videoStream, setVideoStream] = useState<MediaStream | undefined>();
  const [selection, setSelection] = useState<DeviceSelection>(defaultDevices);
  const active = useRef(false);
  const busy = useRef(false);
  const generation = useRef(0);
  const nextAllowedAt = useRef(0);
  const streams = useRef<Partial<Record<MediaKind, MediaStream>>>({});

  const stop = useCallback((kind: MediaKind) => {
    stopStream(streams.current[kind]);
    delete streams.current[kind];
    setRequested((previous) => ({ ...previous, [kind]: false }));
    if (kind === 'camera') setVideoStream(undefined);
  }, []);

  const acquire = useCallback(async (kinds: readonly MediaKind[]) => {
    if (role === 'VIEWER' || busy.current || Date.now() < nextAllowedAt.current || !active.current) return;
    busy.current = true;
    nextAllowedAt.current = Date.now() + 1000;
    const ticket = ++generation.current;
    setPending(true);
    setDenied(false);
    setError('');
    // This timer changes the UI only. The outstanding browser request stays locked
    // until settled, preventing repeated unresolved getUserMedia acquisitions.
    const pendingTimer = window.setTimeout(() => {
      if (!active.current || ticket !== generation.current) return;
      setError('Media access is still waiting. Check your browser permissions.');
    }, 15000);
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
        setError('Camera and microphone access is unavailable in this browser.');
        return;
      }
      for (const kind of kinds) {
        if (!active.current || ticket !== generation.current) break;
        if (streams.current[kind]?.getTracks().some((track) => track.readyState === 'live')) {
          streams.current[kind]?.getTracks().forEach(track => { track.enabled = true; });
          setRequested(previous => ({ ...previous, [kind]: true }));
          if (kind === 'camera') setVideoStream(streams.current.camera);
          continue;
        }
        try {
          const deviceId = kind === 'camera' ? selection.cameraDeviceId : selection.microphoneDeviceId;
          const constraint = deviceId === null ? true : { deviceId: { exact: deviceId } };
          const stream = await navigator.mediaDevices.getUserMedia({ video: kind === 'camera' ? constraint : false, audio: kind === 'microphone' ? constraint : false });
          if (!active.current || ticket !== generation.current) {
            stopStream(stream);
            break;
          }
          const tracks = kind === 'camera' ? stream.getVideoTracks() : stream.getAudioTracks();
          if (!tracks.some((track) => track.readyState === 'live')) {
            stopStream(stream);
            setError('The selected media device is unavailable.');
            continue;
          }
          streams.current[kind] = stream;
          for (const track of tracks) {
            track.onended = () => {
              if (!active.current || streams.current[kind] !== stream) return;
              stop(kind);
              setOutcomes((previous) => ({ ...previous, [kind]: { permission: previous[kind].permission, available: false } }));
              setError('The selected media device is unavailable.');
            };
          }
          setOutcomes((previous) => ({ ...previous, [kind]: { permission: 'GRANTED', available: true } }));
          setRequested((previous) => ({ ...previous, [kind]: true }));
          if (kind === 'camera') setVideoStream(stream);
        } catch (failure: unknown) {
          if (!active.current || ticket !== generation.current) break;
          const permissionDenied = failure instanceof DOMException && (failure.name === 'NotAllowedError' || failure.name === 'SecurityError');
          stop(kind);
          setOutcomes((previous) => ({ ...previous, [kind]: { permission: permissionDenied ? 'DENIED' : previous[kind].permission, available: false } }));
          if (permissionDenied) setDenied(true);
          setError(permissionDenied ? 'Allow access to your camera and microphone in your browser permissions.' : 'The selected media device is unavailable.');
        }
      }
    } finally {
      window.clearTimeout(pendingTimer);
      busy.current = false;
      if (active.current && ticket === generation.current) setPending(false);
    }
  }, [role, stop, selection.cameraDeviceId, selection.microphoneDeviceId]);

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      generation.current += 1;
      stopStream(streams.current.camera);
      stopStream(streams.current.microphone);
      streams.current = {};
    };
  }, []);

  useEffect(() => {
    if (role !== 'VIEWER') return;
    generation.current += 1;
    setPending(false);
    stop('camera');
    stop('microphone');
  }, [role, stop]);

  const state = new PreviewService(outcomes).prepare({ participantKey, role, displayName, requestCamera: requested.camera, requestMicrophone: requested.microphone });
  const toggle = (kind: MediaKind) => {
    if (pending || role === 'VIEWER') return;
    if (requested[kind]) stop(kind);
    else void acquire([kind]);
  };

  const prepareDevices = (next: DeviceSelection, signal: AbortSignal) => {
    if (busy.current) return Promise.reject(new Error('Media request is pending'));
    const previous = new MediaStream([...streams.current.camera?.getTracks() ?? [], ...streams.current.microphone?.getTracks() ?? []]);
    return prepareDeviceSelection(next, { stream: previous, selection, enabled: { camera: requested.camera && role !== 'VIEWER', microphone: requested.microphone && role !== 'VIEWER' }, commit: (stream, selected) => {
      const camera = stream.getVideoTracks(); const microphone = stream.getAudioTracks();
      streams.current = { camera: new MediaStream(camera), microphone: new MediaStream(microphone) };
      for (const [kind, selectedStream] of Object.entries(streams.current)) for (const track of selectedStream?.getTracks() ?? []) {
        track.onended = () => {
          if (!active.current || streams.current[kind === 'camera' ? 'camera' : 'microphone'] !== selectedStream) return;
          stop(kind === 'camera' ? 'camera' : 'microphone');
          setError('The selected media device is unavailable.');
        };
      }
      setSelection({ ...selected }); setVideoStream(requested.camera ? streams.current.camera : undefined);
      setOutcomes({ camera: { permission: 'GRANTED', available: true }, microphone: { permission: 'GRANTED', available: true } });
      setError('');
    } }, signal);
  };
  return { ...selection, selection, prepareDevices, state, displayName, setDisplayName, pending, denied, error, videoStream, acquire, toggle, dismiss: () => setDenied(false) };
}
