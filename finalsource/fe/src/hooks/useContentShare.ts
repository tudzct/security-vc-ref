import { useCallback, useEffect, useRef, useState } from 'react';
import type { SessionAccess } from '../api/sessionAccess';
import { readSessionState, sessionError, isDefinitiveJoinRejection, type SessionState } from '../api/sessionApi';
import { controlContent, registerContent, validShare, type ContentShare, type ShareCommand } from '../api/contentApi';
import { randomIntent } from '../api/streamApi';
import { connectContent } from '../services/contentMedia';
import type { MediaConnection } from '../services/broadcastMedia';
export function useContentShare(access: Readonly<SessionAccess>, supplied?: SessionState) {
  const [state, setState] = useState<SessionState>(), [error, setError] = useState(''), [pending, setPending] = useState(false);
  const [picked, setPicked] = useState<'SCREEN' | 'PDF'>(), [local, setLocal] = useState<MediaStream>();
  const file = useRef<File>(), tracks = useRef<MediaStream>(), media = useRef<MediaConnection>();
  const committed = useRef<ContentShare>();
  const intent = useRef<{ command: ShareCommand; key: string }>(), busy = useRef(false), abort = useRef(new AbortController());
  const latest = useRef(state); latest.current = state;
  const update = useCallback((next: SessionState) => setState(current => current && current.session.version > next.session.version ? current : next), []);
  useEffect(() => { if (supplied) update(supplied); }, [supplied, update]);
  const release = useCallback(() => {
    tracks.current?.getTracks().forEach(track => track.stop()); tracks.current = undefined; setLocal(undefined);
    void media.current?.close(); media.current = undefined;
  }, []);
  useEffect(() => { const controller = new AbortController(); abort.current = controller; return () => { controller.abort(); release(); }; }, [release]);
  const managed = supplied !== undefined;
  useEffect(() => {
    if (managed) return;
    const controller = abort.current; let timer: ReturnType<typeof setTimeout> | undefined; let disposed = false;
    const poll = async () => {
      try { const next = await readSessionState(access, undefined, controller.signal); if (!controller.signal.aborted && !disposed) update(next); }
      catch (failure: unknown) { if (!controller.signal.aborted && !disposed) { setError(sessionError(failure)); setState(undefined); } }
      if (!controller.signal.aborted && !disposed) timer = setTimeout(() => { void poll(); }, 3000);
    };
    void poll(); return () => { disposed = true; clearTimeout(timer); };
  }, [access, managed, update]);
  const share = validShare(state?.share, access.sessionId) && state.share.status === 'ACTIVE' && state.session.status === 'LIVE' && state.selfParticipant.status === 'JOINED' ? state.share : undefined;
  useEffect(() => {
    if (!share && (media.current || (state && committed.current))) { committed.current = undefined; release(); setPicked(undefined); }
  }, [share, state, release]);
  const chooseScreen = useCallback(async () => {
    if (busy.current) return false;
    busy.current = true; setPending(true); release(); setPicked(undefined); setError(''); intent.current = undefined; file.current = undefined;
    try {
      const selected = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      if (abort.current.signal.aborted) { selected.getTracks().forEach(track => track.stop()); return false; }
      tracks.current = selected; setLocal(selected); setPicked('SCREEN'); return true;
    } catch { if (!abort.current.signal.aborted) setError('Screen selection was cancelled or unavailable.'); return false; }
    finally { busy.current = false; if (!abort.current.signal.aborted) setPending(false); }
  }, [release]);
  const choosePdf = useCallback((selected: File) => {
    if (busy.current) return;
    release(); file.current = undefined; setPicked(undefined); intent.current = undefined; setError('');
    if (selected.size === 0 || selected.size > 10 * 1024 * 1024 || (selected.type && selected.type !== 'application/pdf')) { setError('Choose a PDF no larger than 10 MiB.'); return; }
    file.current = selected; setPicked('PDF');
  }, [release]);
  const apply = useCallback((result: Awaited<ReturnType<typeof controlContent>>) => {
    setState(current => !current || current.session.version > result.sessionVersion ? current : { ...current, share: result.share.status === 'ACTIVE' ? result.share : null, session: { ...current.session, version: result.sessionVersion } });
  }, []);
  const stop = useCallback(async () => {
    const current = latest.current;
    if (busy.current || !current || !validShare(current.share, access.sessionId)) return;
    const command = intent.current?.command.action === 'STOP' ? intent.current : { command: { action: 'STOP' as const, expectedVersion: current.share.version }, key: randomIntent() };
    intent.current = command; busy.current = true; setPending(true); setError('');
    try { const result = await controlContent(access, command.command, command.key, abort.current.signal); if (abort.current.signal.aborted) return; apply(result); committed.current = undefined; release(); setPicked(undefined); intent.current = undefined; }
    catch (failure: unknown) { if (!abort.current.signal.aborted) { setError(sessionError(failure)); if (isDefinitiveJoinRejection(failure)) intent.current = undefined; } }
    finally { busy.current = false; if (!abort.current.signal.aborted) setPending(false); }
  }, [access, apply, release]);
  useEffect(() => {
    const track = local?.getVideoTracks()[0]; if (!track) return;
    const ended = () => { if (media.current || committed.current) void stop(); else { setPicked(undefined); release(); } };
    track.addEventListener('ended', ended); return () => track.removeEventListener('ended', ended);
  }, [local, stop, release]);
  const start = useCallback(async () => {
    if (busy.current || !picked) return false;
    busy.current = true; setPending(true); setError('');
    try {
      let activeShare = committed.current;
      if (!activeShare && (!intent.current || intent.current.command.action !== 'START')) {
        const sourceReference = await registerContent(access, picked === 'PDF' ? file.current : undefined, abort.current.signal);
        intent.current = { command: { action: 'START', kind: picked, sourceReference }, key: randomIntent() };
      }
      if (!activeShare) {
        const command = intent.current;
        if (!command) throw new Error('Content unavailable');
        const result = await controlContent(access, command.command, command.key, abort.current.signal);
        if (abort.current.signal.aborted) return false;
        apply(result); committed.current = result.share; activeShare = result.share; intent.current = undefined;
      }
      if (activeShare.kind === 'SCREEN' && !media.current) media.current = await connectContent(access, activeShare, true, tracks.current, () => undefined, abort.current.signal);
      return true;
    } catch (failure: unknown) { if (!abort.current.signal.aborted) { setError(sessionError(failure)); if (isDefinitiveJoinRejection(failure)) intent.current = undefined; } return false; }
    finally { busy.current = false; if (!abort.current.signal.aborted) setPending(false); }
  }, [access, apply, picked]);
  const cancel = useCallback(() => { if (!busy.current) { if (committed.current) { setError('Sharing has started. Use Stop Sharing to end it.'); return; } release(); file.current = undefined; setPicked(undefined); intent.current = undefined; setError(''); } }, [release]);
  return { state, share, error, pending, picked, local, chooseScreen, choosePdf, start, stop, cancel, fileName: file.current?.name, canStart: !!state && state.session.status === 'LIVE' && state.selfParticipant.status === 'JOINED' && !(state.session.kind === 'LIVE_STREAM' && state.selfParticipant.role === 'VIEWER'), canStop: !!share && (share.ownerParticipantId === state?.selfParticipant.participantId || state?.selfParticipant.role === 'HOST') };
}
