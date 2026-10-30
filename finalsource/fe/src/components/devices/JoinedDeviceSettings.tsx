import { useEffect, useState } from 'react';
import type { SessionAccess } from '../../api/sessionAccess';
import { readSessionState, type SessionState } from '../../api/sessionApi';
import { DeviceSettings } from './DeviceSettings';
/** Joined settings for a playback surface whose public viewer representation omits personal preferences. */
export function JoinedDeviceSettings({ access }: { access?: Readonly<SessionAccess> }) {
  const [state, setState] = useState<SessionState>();
  useEffect(() => {
    setState(undefined); if (!access) return;
    const abort = new AbortController(); let timer: ReturnType<typeof setTimeout>;
    const refresh = async () => {
      try { const next = await readSessionState(access, undefined, abort.signal); if (!abort.signal.aborted) setState(previous => previous && previous.session.version > next.session.version ? previous : next); }
      catch { if (!abort.signal.aborted) setState(undefined); }
      if (!abort.signal.aborted) timer = setTimeout(() => { void refresh(); }, 5000);
    };
    void refresh(); return () => { abort.abort(); clearTimeout(timer); };
  }, [access]);
  if (!state || state.session.status === 'ENDED') return null;
  return <DeviceSettings access={access} participantId={state.selfParticipant.participantId} media={state.media} enabled={{ camera: state.selfParticipant.cameraEnabled, microphone: state.selfParticipant.microphoneEnabled }} />;
}
