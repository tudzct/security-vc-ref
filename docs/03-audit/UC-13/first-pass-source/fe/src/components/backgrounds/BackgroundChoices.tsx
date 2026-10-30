import { useEffect, useRef } from 'react';
import BackgroundSnapshot6026_1184356 from '../design/BackgroundSnapshot6026_1184356';
import type { useBackground } from '../../hooks/useBackground';
import './backgrounds.css';
export function BackgroundChoices({ background, close }: { background: ReturnType<typeof useBackground>; close: () => void }) {
  const focus = useRef(document.activeElement), root = useRef<HTMLDivElement>(null);
  useEffect(() => { const previous = focus.current; root.current?.querySelector<HTMLElement>('button:not(:disabled)')?.focus(); return () => { if (previous instanceof HTMLElement && previous.isConnected) previous.focus(); }; }, []);
  return <div className="background-choices" ref={root} onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); close(); } }}>
    <BackgroundSnapshot6026_1184356 bindings={{ panelOnly: true, background: { ...background, select: id => { void background.select(id); }, close } }} />
    <div className="background-feedback" aria-live="polite">
      {background.pending || background.loading ? <p role="status">{background.loading ? 'Loading backgrounds…' : 'Applying background…'}</p> : !background.items.length ? <p role="status">No backgrounds are available.</p> : null}
      {background.error && <p role="alert">{background.error}</p>}
      {background.retryable && <button type="button" disabled={background.pending} onClick={background.retry}>Retry pending background</button>}
    </div>
  </div>;
}
