import { useCallback, useEffect, useRef, useState } from 'react';
import type { SessionAccess } from '../../api/sessionAccess';
import { isDefinitiveJoinRejection, sessionError, type MediaPreference } from '../../api/sessionApi';
import { preferenceIntent, updatePreferences, type DeviceSelection } from '../../api/preferencesApi';
import { defaultDevices, observeAudioOutput, outputSelectionSupported, prepareDeviceSelection, stopDeviceStream, type DeviceTransaction } from '../../services/deviceMedia';
import DeviceSnapshot6007_51133 from '../design/DeviceSnapshot6007_51133';
import DeviceSnapshot6007_51161 from '../design/DeviceSnapshot6007_51161';
import type { SettingsBindings } from './bindSettingsTree';
import './devices.css';

interface Props {
  selection?: DeviceSelection; access?: SessionAccess | null; participantId?: string; media?: MediaPreference;
  enabled?: { camera: boolean; microphone: boolean }; openSignal?: number; hideTrigger?: boolean; locked?: boolean;
  prepare?: (selection: DeviceSelection, signal: AbortSignal) => Promise<DeviceTransaction>;
  onStream?: (stream: MediaStream | undefined) => void;
}
export function DeviceSettings({ selection, access, participantId, media, enabled, openSignal = 0, hideTrigger = false, locked = false, prepare, onStream }: Props) {
  const [open, setOpen] = useState(false), [tab, setTab] = useState<'devices' | 'notifications'>('devices');
  const [draft, setDraft] = useState<DeviceSelection>(defaultDevices), [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [pending, setPending] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState('');
  const [meterStream, setMeterStream] = useState<MediaStream>(), [level, setLevel] = useState(0);
  const dialog = useRef<HTMLDivElement>(null), focus = useRef<Element | null>(null), owned = useRef<MediaStream>();
  const controller = useRef(new AbortController()), epoch = useRef(0), running = useRef(false), lastSignal = useRef(0);
  const intent = useRef<{ patch: DeviceSelection; key: string; signature: string; stage: 'update' | 'compensate'; previous: DeviceSelection }>();
  const selected = selection ?? media ?? defaultDevices;
  useEffect(() => observeAudioOutput(selected.speakerDeviceId, () => setError('Audio output could not be applied. Previous selection retained.')), [selected.speakerDeviceId]);
  const committed = useRef<DeviceSelection>({ microphoneDeviceId: selected.microphoneDeviceId, cameraDeviceId: selected.cameraDeviceId, speakerDeviceId: selected.speakerDeviceId });
  const close = useCallback(() => { if (running.current) return; setOpen(false); setError(''); if (focus.current instanceof HTMLElement && focus.current.isConnected) focus.current.focus(); }, []);
  const begin = useCallback(() => {
    if (locked || running.current) return;
    focus.current = document.activeElement;
    const next = intent.current?.patch ?? { microphoneDeviceId: selected.microphoneDeviceId, cameraDeviceId: selected.cameraDeviceId, speakerDeviceId: selected.speakerDeviceId };
    if (!intent.current) committed.current = { ...next };
    setDraft({ ...next }); setTab('devices'); setError(''); setNotice(''); setOpen(true);
  }, [locked, selected.microphoneDeviceId, selected.cameraDeviceId, selected.speakerDeviceId]);
  useEffect(() => {
    if (openSignal > lastSignal.current) { lastSignal.current = openSignal; begin(); }
  }, [openSignal, begin]);
  useEffect(() => {
    const abort = new AbortController(); controller.current = abort; const ticket = ++epoch.current; intent.current = undefined; running.current = false;
    setPending(false); setOpen(false); setError(''); setMeterStream(undefined);
    return () => { epoch.current = ticket + 1; abort.abort(); stopDeviceStream(owned.current); owned.current = undefined; };
  }, [access, participantId]);
  useEffect(() => {
    if (!open) return;
    const abort = new AbortController(); let disposed = false;
    const refresh = () => { void navigator.mediaDevices?.enumerateDevices().then(items => { if (!disposed) setDevices(items); }).catch(() => { if (!disposed) setError('Device choices are unavailable.'); }); };
    refresh(); navigator.mediaDevices?.addEventListener('devicechange', refresh);
    dialog.current?.querySelector<HTMLElement>('button,select')?.focus();
    return () => { disposed = true; abort.abort(); navigator.mediaDevices?.removeEventListener('devicechange', refresh); };
  }, [open]);
  useEffect(() => {
    const track = meterStream?.getAudioTracks()[0]; if (!track || !track.enabled) { setLevel(0); return; }
    const audio = new AudioContext(); const source = audio.createMediaStreamSource(new MediaStream([track])); const analyser = audio.createAnalyser(); analyser.fftSize = 256; source.connect(analyser);
    const values = new Uint8Array(analyser.fftSize); let frame = 0;
    const sample = () => { analyser.getByteTimeDomainData(values); setLevel(Math.min(1, Math.sqrt(values.reduce((sum, value) => sum + ((value - 128) / 128) ** 2, 0) / values.length) * 4)); frame = requestAnimationFrame(sample); };
    sample(); return () => { cancelAnimationFrame(frame); source.disconnect(); void audio.close(); };
  }, [meterStream]);

  const apply = async () => {
    if (running.current || locked || controller.current.signal.aborted) return;
    const ticket = epoch.current; const signal = controller.current.signal;
    const previous = { ...committed.current }; const signature = JSON.stringify(draft);
    const command = intent.current ?? { patch: { ...draft }, key: preferenceIntent(), signature, stage: 'update' as const, previous };
    running.current = true; setPending(true); setError(''); setNotice(''); let transaction: DeviceTransaction | undefined; let acknowledged = false;
    try {
      if (command.stage === 'compensate') {
        if (!access || !participantId) throw new Error('Session access unavailable');
        await updatePreferences(access, participantId, command.patch, command.key, signal);
        if (ticket !== epoch.current) return;
        intent.current = undefined; setDraft(command.previous); setNotice('Previous preferences restored. Select devices and apply again.'); return;
      }
      transaction = await (prepare ? prepare(command.patch, signal) : prepareDeviceSelection(command.patch, {
        stream: owned.current, selection: command.previous, enabled: enabled ?? { camera: true, microphone: true }, commit: (stream) => { owned.current = stream; onStream?.(stream); },
      }, signal));
      await transaction.activate();
      if (access && participantId) {
        intent.current = command;
        const result = await updatePreferences(access, participantId, command.patch, command.key, signal); acknowledged = true;
        // Returned preferences, rather than optimistic form strings, are authoritative.
        transaction.selection = { microphoneDeviceId: result.media.microphoneDeviceId, cameraDeviceId: result.media.cameraDeviceId, speakerDeviceId: result.media.speakerDeviceId };
        if (JSON.stringify(transaction.selection) !== command.signature) throw new Error('Preference result differs from selected devices');
      } else if (participantId || access) throw new Error('Session membership unavailable');
      if (ticket !== epoch.current || signal.aborted) { await transaction.rollback(); return; }
      transaction.finish(); committed.current = { ...transaction.selection }; intent.current = undefined;
      setMeterStream(transaction.stream); setDraft({ ...transaction.selection }); setNotice('Device preferences applied.');
      setOpen(false); if (focus.current instanceof HTMLElement && focus.current.isConnected) focus.current.focus();
    } catch (failure: unknown) {
      let restored = true;
      try { await transaction?.rollback(); } catch { restored = false; }
      if (ticket !== epoch.current || signal.aborted) return;
      if (acknowledged && access && participantId) {
        const compensate = { patch: command.previous, key: preferenceIntent(), signature: JSON.stringify(command.previous), stage: 'compensate' as const, previous: command.previous };
        intent.current = compensate;
        try { await updatePreferences(access, participantId, compensate.patch, compensate.key, signal); intent.current = undefined; } catch { /* Keep exact compensation key/body for an explicit retry. */ }
      } else if (isDefinitiveJoinRejection(failure)) intent.current = undefined;
      setDraft({ ...command.previous });
      setError(!restored ? 'The previous device is unavailable. Previous selection retained; reconnect the device.' : intent.current ? 'The request could not be completed. Retry to reconcile the pending preferences.' : sessionError(failure));
    } finally { if (ticket === epoch.current) { running.current = false; setPending(false); } }
  };
  const bindings: SettingsBindings = { draft, devices, busy: pending || !!intent.current, outputSupported: outputSelectionSupported(), microphoneLevel: level, close,
    select: (field, value) => { if (!running.current && !intent.current) setDraft(current => ({ ...current, [field]: value })); }, tab: setTab };
  // Closing is available during an uncertain result, but the exact intent survives reopening.
  bindings.busy = pending;
  return <>
    {!hideTrigger && <button type="button" className="device-settings-trigger" disabled={locked} onClick={begin}>Device settings</button>}
    {!open && (notice || error) && <p className="device-notice" role={error ? 'alert' : 'status'}>{error || notice}</p>}
    {open && <div className="device-settings-scrim"><div ref={dialog} className="device-settings-dialog" role="dialog" aria-modal="true" aria-label="Device settings" aria-busy={pending} tabIndex={-1}
      onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); close(); }
        if (event.key === 'Tab') { const controls = Array.from(dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled),select:not(:disabled)') ?? []); const first = controls[0], last = controls.at(-1); if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); } }
      }}>
      {tab === 'devices' ? <DeviceSnapshot6007_51133 bindings={bindings} /> : <DeviceSnapshot6007_51161 bindings={bindings} />}
      <div className="device-settings-feedback">
        {tab === 'devices' && <><p role="status">{pending ? 'Applying devices…' : notice || (!outputSelectionSupported() ? 'This browser uses its default audio output.' : '')}</p>{error && <p role="alert">{error}</p>}<button type="button" disabled={pending} onClick={() => { void apply(); }}>{intent.current ? 'Retry pending update' : 'Apply'}</button></>}
      </div>
    </div></div>}
  </>;
}
