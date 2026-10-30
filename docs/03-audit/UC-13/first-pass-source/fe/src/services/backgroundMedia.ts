export interface BackgroundPipeline { stream: MediaStream; stop: () => void }
interface ProcessorMessage { kind: 'ready' | 'frame' | 'failure'; image?: ImageBitmap; personPixels?: number; maskPixels?: number }
/** Prepares real inference output; the caller commits only after the first composited frame. */
export async function prepareBackground(source: MediaStream, asset: string, signal: AbortSignal, failed: () => void): Promise<BackgroundPipeline> {
  if (signal.aborted || !source.getVideoTracks().some(track => track.readyState === 'live' && track.enabled) || !window.isSecureContext || !('OffscreenCanvas' in window)) throw new Error('Background processing unavailable');
  const video = document.createElement('video'); video.muted = true; video.playsInline = true; video.srcObject = source;
  const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 360;
  const context = canvas.getContext('2d'); if (!context || !canvas.captureStream) throw new Error('Background processing unavailable');
  const worker = new Worker(new URL('./background.worker.ts', import.meta.url), { type: 'module' });
  let stopped = false, outstanding = false, resolved = false, timer: ReturnType<typeof setTimeout> | undefined, loop: ReturnType<typeof setTimeout> | undefined;
  let output: MediaStream | undefined, rejectReady: (error: Error) => void = () => undefined;
  const stop = () => { if (stopped) return; stopped = true; clearTimeout(timer); clearTimeout(loop); worker.terminate(); video.pause(); video.srcObject = null; output?.getVideoTracks().forEach(track => track.stop()); signal.removeEventListener('abort', cancel); };
  const cancel = () => { rejectReady(new Error('Background processing cancelled')); stop(); };
  const failure = () => { if (stopped) return; if (!resolved) rejectReady(new Error('Background processing unavailable')); else failed(); stop(); };
  const arm = () => { clearTimeout(timer); timer = setTimeout(failure, 15000); };
  const next = async () => {
    if (stopped || outstanding) return;
    if (!source.getVideoTracks().some(track => track.readyState === 'live')) { failure(); return; }
    outstanding = true;
    try { const image = await createImageBitmap(video); if (stopped) { image.close(); return; } worker.postMessage({ kind: 'frame', image, timestamp: performance.now() }, [image]); }
    catch { failure(); }
  };
  const ready = new Promise<BackgroundPipeline>((resolve, reject) => {
    rejectReady = reject;
    worker.onmessage = (event: MessageEvent<ProcessorMessage>) => {
      if (stopped) { event.data.image?.close(); return; }
      if (event.data.kind === 'failure') { failure(); return; }
      if (event.data.kind === 'ready') { void next(); return; }
      const image = event.data.image; if (!image) { failure(); return; }
      context.drawImage(image, 0, 0); image.close(); outstanding = false;
      // Bounded diagnostic counters contain no media bytes or identifying information.
      canvas.dataset.backgroundFrames = String(Number(canvas.dataset.backgroundFrames ?? 0) + 1);
      canvas.dataset.personPixels = String(event.data.personPixels ?? 0); canvas.dataset.maskPixels = String(event.data.maskPixels ?? 0);
      if (!resolved) { output = canvas.captureStream(15); resolved = true; resolve({ stream: new MediaStream([...output.getVideoTracks(), ...source.getAudioTracks()]), stop }); }
      arm(); loop = setTimeout(() => { void next(); }, 100);
    };
    worker.onerror = event => { event.preventDefault(); failure(); };
  });
  void ready.catch(() => undefined);
  signal.addEventListener('abort', cancel, { once: true }); arm();
  try {
    const response = await fetch(asset, { signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]), credentials: 'same-origin' });
    if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error('Background asset unavailable');
    const background = await createImageBitmap(await response.blob());
    if (stopped || signal.aborted) { background.close(); throw new Error('Background processing cancelled'); }
    await video.play();
    if (stopped || signal.aborted) { background.close(); throw new Error('Background processing cancelled'); }
    worker.postMessage({ kind: 'init', image: background }, [background]);
    return await ready;
  } catch (error: unknown) { stop(); void ready.catch(() => undefined); throw error; }
}
