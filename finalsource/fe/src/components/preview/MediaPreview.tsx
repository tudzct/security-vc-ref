import { useEffect, useRef } from 'react';

export function MediaPreview({ stream }: { stream: MediaStream }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.srcObject = stream;
    void element.play().catch(() => undefined);
    return () => { element.srcObject = null; };
  }, [stream]);
  return <video ref={ref} autoPlay muted playsInline className="preview-live-video" aria-label="Your camera preview" />;
}
