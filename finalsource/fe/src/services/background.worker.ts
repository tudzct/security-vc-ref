import { FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision';
// A dedicated module worker owns all inference buffers. No camera data leaves this origin.
interface Input { kind: 'init' | 'frame'; image: ImageBitmap; timestamp?: number }
interface WorkerPort { onmessage: ((event: MessageEvent<Input>) => void) | null; postMessage: (value: unknown, transfer?: Transferable[]) => void }
const port = self as unknown as WorkerPort;
let segmenter: ImageSegmenter | undefined, background: ImageBitmap | undefined;
const mask = new OffscreenCanvas(1, 1), foreground = new OffscreenCanvas(640, 360), output = new OffscreenCanvas(640, 360);
port.onmessage = event => {
  const data = event.data;
  if (data.kind === 'init') {
    background = data.image;
    void (async () => {
      try {
        const files = await FilesetResolver.forVisionTasks(new URL('/segmentation/wasm', self.location.origin).href, true);
        segmenter = await ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: new URL('/segmentation/selfie_segmenter_landscape.tflite', self.location.origin).href, delegate: 'CPU' }, runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false });
        const labels = segmenter.getLabels();
        if (labels.length !== 1 || labels[0] !== 'selfie') throw new Error('Unsupported segmentation model');
        port.postMessage({ kind: 'ready' });
      } catch { port.postMessage({ kind: 'failure' }); }
    })();
    return;
  }
  try {
    if (!segmenter || !background || data.timestamp === undefined) throw new Error('Processor unavailable');
    const backdrop = background;
    segmenter.segmentForVideo(data.image, data.timestamp, result => {
      const confidence = result.confidenceMasks?.[0]; if (!confidence) throw new Error('Mask unavailable');
      mask.width = confidence.width; mask.height = confidence.height;
      const m = mask.getContext('2d'), fg = foreground.getContext('2d'), out = output.getContext('2d');
      if (!m || !fg || !out) throw new Error('Canvas unavailable');
      const values = confidence.getAsFloat32Array(), pixels = new Uint8ClampedArray(values.length * 4); let personPixels = 0;
      for (let i = 0; i < values.length; i++) { const alpha = Math.max(0, Math.min(1, (values[i] - .2) / .6)); pixels[i * 4 + 3] = Math.round(alpha * 255); if (values[i] >= .5) personPixels++; }
      m.putImageData(new ImageData(pixels, mask.width, mask.height), 0, 0);
      fg.globalCompositeOperation = 'source-over'; fg.clearRect(0, 0, 640, 360); fg.drawImage(data.image, 0, 0, 640, 360);
      fg.globalCompositeOperation = 'destination-in'; fg.drawImage(mask, 0, 0, 640, 360);
      out.clearRect(0, 0, 640, 360); const scale = Math.max(640 / backdrop.width, 360 / backdrop.height);
      const w = backdrop.width * scale, h = backdrop.height * scale; out.drawImage(backdrop, (640 - w) / 2, (360 - h) / 2, w, h); out.drawImage(foreground, 0, 0);
      const image = output.transferToImageBitmap(); port.postMessage({ kind: 'frame', image, personPixels, maskPixels: values.length }, [image]);
    });
  } catch { port.postMessage({ kind: 'failure' }); }
  finally { data.image.close(); }
};
