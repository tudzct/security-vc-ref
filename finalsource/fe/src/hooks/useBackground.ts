import { useCallback, useEffect, useRef, useState } from 'react';
import { backgroundAsset, listBackgrounds, type Background } from '../api/backgroundApi';
import type { SessionAccess } from '../api/sessionAccess';
import { preferenceIntent, updatePreferences } from '../api/preferencesApi';
import { isDefinitiveJoinRejection, sessionError, type MediaPreference } from '../api/sessionApi';
import { prepareBackground, type BackgroundPipeline } from '../services/backgroundMedia';

export function useBackground(source: MediaStream | undefined, access: Readonly<SessionAccess> | undefined | null, participantId?: string, media?: MediaPreference, peer?: RTCPeerConnection) {
  const [items, setItems] = useState<Background[]>([]), [loading, setLoading] = useState(false), [pending, setPending] = useState(false), [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null), [stream, setStream] = useState<MediaStream>();
  const pipeline = useRef<{ source: MediaStream; id: string; value: BackgroundPipeline }>();
  const abort = useRef(new AbortController()), busy = useRef(false), epoch = useRef(0), selected = useRef<string | null>(null);
  const intent = useRef<{ id: string | null; previous: string | null; key: string; stage: 'update' | 'compensate' }>();
  const acknowledgedAt = useRef(0);
  const [retryable, setRetryable] = useState(false);
  const fail = useCallback(() => setError('The request could not be completed. Previous preview retained.'), []);
  useEffect(() => {
    const controller = new AbortController(); abort.current = controller; const ticket = ++epoch.current;
    pipeline.current?.value.stop(); pipeline.current = undefined; intent.current = undefined; busy.current = false;
    acknowledgedAt.current = 0; selected.current = null; setSelectedId(selected.current); setStream(undefined); setItems([]); setError(''); setPending(false); setRetryable(false);
    if (!access) { setError('Session access is unavailable. Open your local session invitation.'); return () => controller.abort(); }
    setLoading(true);
    void listBackgrounds(access, controller.signal).then(next => { if (epoch.current === ticket) setItems(next); }).catch(() => { if (!controller.signal.aborted) setError('Background choices are unavailable.'); }).finally(() => { if (epoch.current === ticket) setLoading(false); });
    return () => { epoch.current = ticket + 1; controller.abort(); pipeline.current?.value.stop(); pipeline.current = undefined; };
  }, [access, participantId]);
  useEffect(() => {
    if (!media || pending || intent.current || Date.parse(media.updatedAt) < acknowledgedAt.current) return;
    if (selected.current !== media.virtualBackgroundId) { selected.current = media.virtualBackgroundId; setSelectedId(media.virtualBackgroundId); }
  }, [media, pending]);
  const prepare = useCallback(async (id: string | null, signal: AbortSignal) => {
    if (!source?.getVideoTracks().some(track => track.readyState === 'live' && track.enabled)) throw new Error('Camera preview unavailable');
    if (id === null) return undefined;
    const item = items.find(item => item.backgroundId === id); if (!item) throw new Error('Background unavailable');
    return prepareBackground(source, backgroundAsset(item.assetReference), signal, fail);
  }, [source, items, fail]);
  const swap = useCallback(async (next: MediaStream | undefined): Promise<{ sender: RTCRtpSender; previous: MediaStreamTrack | null }[]> => {
    const changes: { sender: RTCRtpSender; previous: MediaStreamTrack | null }[] = [];
    try {
      const track = next?.getVideoTracks()[0];
      for (const sender of peer?.getSenders() ?? []) {
        if (!track || sender.track?.kind !== 'video' || ![...source?.getVideoTracks() ?? [], ...pipeline.current?.value.stream.getVideoTracks() ?? []].includes(sender.track)) continue;
        changes.push({ sender, previous: sender.track }); await sender.replaceTrack(track);
      }
      return changes;
    } catch (failure: unknown) { await Promise.allSettled(changes.map(c => c.sender.replaceTrack(c.previous))); throw failure; }
  }, [peer, source]);
  const select = useCallback(async (id: string | null) => {
    if (busy.current || abort.current.signal.aborted) return;
    if (!source) { setError('The request could not be completed.'); return; }
    if (intent.current && intent.current.id !== id) { setError('Retry the pending preference before choosing another background.'); return; }
    const command = intent.current ?? { id, previous: selected.current, key: preferenceIntent(), stage: 'update' as const };
    const signal = abort.current.signal, ticket = epoch.current;
    busy.current = true; setPending(true); setError(''); let candidate: BackgroundPipeline | undefined; let acknowledged = false;
    let changes: { sender: RTCRtpSender; previous: MediaStreamTrack | null }[] = [];
    try {
      if (command.stage === 'compensate') {
        if (!access || !participantId) throw new Error('Membership unavailable');
        await updatePreferences(access, participantId, { virtualBackgroundId: command.id }, command.key, signal);
        if (ticket !== epoch.current) return;
        intent.current = undefined; setRetryable(false); return;
      }
      candidate = await prepare(command.id, signal);
      if (signal.aborted || ticket !== epoch.current) { candidate?.stop(); return; }
      if (participantId) {
        if (!access) throw new Error('Membership unavailable');
        intent.current = command;
        const result = await updatePreferences(access, participantId, { virtualBackgroundId: command.id }, command.key, signal); acknowledged = true; acknowledgedAt.current = Date.parse(result.media.updatedAt);
        if (result.media.virtualBackgroundId !== command.id) throw new Error('Background response mismatch');
      }
      if (signal.aborted || ticket !== epoch.current) { candidate?.stop(); return; }
      changes = await swap(candidate?.stream ?? source);
      if (signal.aborted || ticket !== epoch.current) { await Promise.allSettled(changes.map(c => c.sender.replaceTrack(c.previous))); candidate?.stop(); return; }
      const old = pipeline.current; pipeline.current = candidate && command.id !== null ? { source, id: command.id, value: candidate } : undefined;
      selected.current = command.id; setSelectedId(command.id); setStream(candidate?.stream); old?.value.stop(); intent.current = undefined; setRetryable(false);
    } catch (failure: unknown) {
      candidate?.stop(); await Promise.allSettled(changes.map(c => c.sender.replaceTrack(c.previous)));
      if (ticket !== epoch.current || signal.aborted) return;
      if (acknowledged && access && participantId) {
        const compensation = { id: command.previous, previous: command.previous, key: preferenceIntent(), stage: 'compensate' as const }; intent.current = compensation;
        try { await updatePreferences(access, participantId, { virtualBackgroundId: compensation.id }, compensation.key, signal); intent.current = undefined; } catch { /* Preserve exact compensation body/key for explicit retry. */ }
      } else if (isDefinitiveJoinRejection(failure)) intent.current = undefined;
      setRetryable(!!intent.current); setError(intent.current ? 'The request could not be completed. Retry pending background preferences.' : sessionError(failure));
    } finally { if (ticket === epoch.current) { busy.current = false; setPending(false); } }
  }, [source, access, participantId, prepare, swap]);
  // A changed real camera source rebinds the selected processor without writing a preference.
  useEffect(() => {
    if (selectedId === null && pipeline.current && !busy.current) { const old = pipeline.current; pipeline.current = undefined; setStream(undefined); void swap(source).then(() => old.value.stop()).catch(fail); return; }
    if (!source || selectedId === null || !items.length || busy.current || pipeline.current?.source === source && pipeline.current.id === selectedId) return;
    const controller = new AbortController(); let disposed = false;
    void prepare(selectedId, controller.signal).then(async candidate => {
      if (!candidate) return;
      if (disposed || abort.current.signal.aborted) { candidate.stop(); return; }
      try {
        await swap(candidate.stream); if (disposed) { candidate.stop(); return; }
        const old = pipeline.current; pipeline.current = { source, id: selectedId, value: candidate }; setStream(candidate.stream); old?.value.stop();
      } catch { candidate.stop(); fail(); }
    }).catch(() => { if (!disposed) fail(); });
    return () => { disposed = true; controller.abort(); };
  }, [source, selectedId, items, prepare, swap, fail]);
  const retry = () => { const command = intent.current; if (command) void select(command.id); };
  return { items, loading, pending, error, selectedId, ready: selectedId === null || pipeline.current?.id === selectedId && pipeline.current.source === source, stream: stream ?? source, select, retry, retryable };
}
