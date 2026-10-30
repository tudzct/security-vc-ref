import type { DeviceSelection } from '../api/preferencesApi';

export const defaultDevices: DeviceSelection = { microphoneDeviceId: null, cameraDeviceId: null, speakerDeviceId: null };
export interface DeviceTransaction {
  selection: DeviceSelection; stream: MediaStream;
  activate: () => Promise<void>; rollback: () => Promise<void>; finish: () => void;
}
export interface DeviceTarget { stream?: MediaStream; selection?: DeviceSelection; peer?: RTCPeerConnection; enabled: { camera: boolean; microphone: boolean }; commit: (stream: MediaStream, selection: DeviceSelection) => void }
type SinkMedia = HTMLMediaElement & { sinkId: string; setSinkId: (id: string) => Promise<void> };
function supportsSink(element: HTMLMediaElement): element is SinkMedia { return typeof Reflect.get(element, 'setSinkId') === 'function'; }
export function outputSelectionSupported(): boolean { return supportsSink(document.createElement('audio')); }
export function observeAudioOutput(id: string | null, failed: () => void): () => void {
  let disposed = false; const pending = new WeakSet<HTMLMediaElement>(); const attempts = new WeakMap<HTMLMediaElement, number>();
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const applyElement = (element: HTMLMediaElement) => {
    if (disposed || element.muted || element.readyState < HTMLMediaElement.HAVE_METADATA || pending.has(element)) return;
    if (!supportsSink(element)) { if (id !== null) failed(); return; }
    if (element.sinkId === (id ?? '')) return;
    const count = attempts.get(element) ?? 0;
    if (count >= 3) return;
    pending.add(element); attempts.set(element, count + 1);
    void element.setSinkId(id ?? '').then(() => { pending.delete(element); attempts.delete(element); }).catch((failure: unknown) => {
      pending.delete(element); if (disposed) return;
      if (failure instanceof DOMException && failure.name === 'AbortError' && count < 2) {
        // A source load may cancel an in-flight sink change; metadata events retry it safely.
        const timer = setTimeout(() => { timers.delete(timer); applyElement(element); }, 100);
        timers.add(timer);
      } else failed();
    });
  };
  const apply = () => {
    for (const element of document.querySelectorAll('video,audio')) if (element instanceof HTMLMediaElement) applyElement(element);
  };
  const loaded = (event: Event) => { if (event.target instanceof HTMLMediaElement) applyElement(event.target); };
  apply(); const observer = new MutationObserver(records => { if (records.some(record => record.addedNodes.length)) apply(); });
  observer.observe(document.body, { childList: true, subtree: true });
  for (const event of ['loadedmetadata', 'playing', 'volumechange']) document.addEventListener(event, loaded, true);
  return () => { disposed = true; observer.disconnect(); for (const timer of timers) clearTimeout(timer); for (const event of ['loadedmetadata', 'playing', 'volumechange']) document.removeEventListener(event, loaded, true); };
}
let acquiring = false;
export function stopDeviceStream(stream: MediaStream | undefined): void { stream?.getTracks().forEach(track => track.stop()); }

/** A timeout fences late browser results; the acquisition lock stays held until the browser settles. */
async function acquire(selection: DeviceSelection, wanted: { camera: boolean; microphone: boolean }, signal: AbortSignal): Promise<MediaStream> {
  if (!wanted.camera && !wanted.microphone) return new MediaStream();
  if (acquiring || signal.aborted || !window.isSecureContext || !navigator.mediaDevices?.getUserMedia) throw new Error('Device application unavailable');
  acquiring = true; let accepted = false; let settled = false; let timeout: ReturnType<typeof setTimeout> | undefined;
  let cancel: (() => void) | undefined;
  const request = navigator.mediaDevices.getUserMedia({ audio: wanted.microphone ? selection.microphoneDeviceId === null ? true : { deviceId: { exact: selection.microphoneDeviceId } } : false, video: wanted.camera ? selection.cameraDeviceId === null ? true : { deviceId: { exact: selection.cameraDeviceId } } : false });
  const guarded = request.then(stream => { acquiring = false; if (settled || signal.aborted) { stopDeviceStream(stream); throw new Error('Device acquisition cancelled'); } accepted = true; return stream; }, (failure: unknown) => { acquiring = false; throw failure; });
  try {
    const stream = await Promise.race([guarded, new Promise<never>((_resolve, reject) => {
      cancel = () => reject(new Error('Device acquisition cancelled')); signal.addEventListener('abort', cancel, { once: true });
      timeout = setTimeout(() => reject(new Error('Device acquisition timed out')), 15000);
    })]);
    if (!accepted || signal.aborted) { stopDeviceStream(stream); throw new Error('Device acquisition cancelled'); }
    return stream;
  } finally { settled = true; clearTimeout(timeout); if (cancel) signal.removeEventListener('abort', cancel); }
}

/** Prepare real tracks without destroying the previous media; caller owns acknowledgement and rollback. */
export async function prepareDeviceSelection(selection: DeviceSelection, target: DeviceTarget, signal: AbortSignal): Promise<DeviceTransaction> {
  const catalog = await navigator.mediaDevices.enumerateDevices();
  for (const [field, kind] of [['microphoneDeviceId', 'audioinput'], ['cameraDeviceId', 'videoinput'], ['speakerDeviceId', 'audiooutput']] as const) {
    const id = selection[field];
    if (id !== null && !catalog.some(device => device.kind === kind && device.deviceId === id)) throw new Error('Selected device unavailable');
  }
  if (selection.speakerDeviceId !== null && !outputSelectionSupported()) throw new Error('Output selection unavailable');
  const oldCamera = target.stream?.getVideoTracks().find(track => track.readyState === 'live');
  const oldMicrophone = target.stream?.getAudioTracks().find(track => track.readyState === 'live');
  const previous = target.selection ?? defaultDevices;
  const wanted = { camera: selection.cameraDeviceId !== previous.cameraDeviceId || !oldCamera && (selection.cameraDeviceId !== null || target.enabled.camera), microphone: selection.microphoneDeviceId !== previous.microphoneDeviceId || !oldMicrophone && (selection.microphoneDeviceId !== null || target.enabled.microphone) };
  const candidates = await acquire(selection, wanted, signal);
  const camera = candidates.getVideoTracks()[0] ?? oldCamera, microphone = candidates.getAudioTracks()[0] ?? oldMicrophone;
  if (wanted.camera && !camera || wanted.microphone && !microphone || candidates.getTracks().some(track => track.readyState !== 'live')) { stopDeviceStream(candidates); throw new Error('Selected device unavailable'); }
  for (const track of candidates.getTracks()) track.enabled = track.kind === 'audio' ? target.enabled.microphone : target.enabled.camera;
  const stream = new MediaStream([...(camera ? [camera] : []), ...(microphone ? [microphone] : [])]);
  const replaced: { sender: RTCRtpSender; previous: MediaStreamTrack | null }[] = [];
  const sinks: { element: SinkMedia; previous: string }[] = [];
  let finished = false;
  const rollback = async () => {
    const outcomes = await Promise.allSettled([
      ...replaced.splice(0).map(item => item.sender.replaceTrack(item.previous)),
      ...sinks.splice(0).map(item => item.element.setSinkId(item.previous)),
    ]);
    stopDeviceStream(candidates);
    if (outcomes.some(outcome => outcome.status === 'rejected')) throw new Error('Previous device is no longer available');
  };
  return {
    selection: { ...selection }, stream,
    activate: async () => {
      if (signal.aborted || finished) throw new Error('Device application cancelled');
      try {
        for (const sender of target.peer?.getSenders() ?? []) {
          // Only replace tracks owned by this camera/microphone target, never display-share senders.
          if (!sender.track || !target.stream?.getTracks().includes(sender.track)) continue;
          const next = sender.track.kind === 'audio' ? microphone : camera;
          if (!next || next === sender.track) continue;
          replaced.push({ sender, previous: sender.track }); await sender.replaceTrack(next);
        }
        const elements = Array.from(document.querySelectorAll('video,audio')).filter((element): element is HTMLMediaElement => element instanceof HTMLMediaElement && !element.muted);
        elements.push(document.createElement('audio'));
        for (const element of elements) {
          if (!supportsSink(element)) { if (selection.speakerDeviceId !== null) throw new Error('Output selection unavailable'); continue; }
          sinks.push({ element, previous: element.sinkId }); await element.setSinkId(selection.speakerDeviceId ?? '');
        }
        if (signal.aborted) throw new Error('Device application cancelled');
      } catch (failure: unknown) { await rollback(); throw failure; }
    },
    rollback,
    finish: () => { if (finished || signal.aborted) throw new Error('Device application cancelled'); finished = true; target.commit(stream, selection); target.stream?.getTracks().filter(track => !stream.getTracks().includes(track)).forEach(track => track.stop()); replaced.length = 0; sinks.length = 0; },
  };
}
