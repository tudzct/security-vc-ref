import { Children, isValidElement, useEffect, useRef, useState, type ReactNode } from 'react';
import type { ViewPreference } from '../../api/sessionApi';
import { layoutPresets } from './layoutPresets';
import './layout.css';

export function SessionLayout({ view, children, share, focus, kind = 'VIDEO_CONFERENCE' }: { view?: ViewPreference; children: ReactNode; share?: ReactNode; focus?: { pinId: string | null; spotlightId: string | null }; kind?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(window.innerWidth);
  useEffect(() => { const element = root.current; if (!element) return; const observer = new ResizeObserver(entries => { if (entries[0]) setWidth(entries[0].contentRect.width); }); observer.observe(element); return () => observer.disconnect(); }, []);
  const tiles = Children.toArray(children);
  const mobile = width < 768;
  const collection = kind === 'LIVE_STREAM' ? mobile ? '6012:102740' : '6007:96234' : mobile ? '6012:78022' : '6007:77656';
  const candidates = layoutPresets.filter(p => p.collection === collection && (view?.layout === 'PRESENTER' ? p.shares.length > 0 : p.shares.length === 0) && (view?.layout === 'PRESENTER' || (view?.sidePanel ? p.section.includes('Side Panel') : view?.pictureInPicture ? p.section.includes('with Inset') : p.section.includes('without Inset'))));
  const hasFocus = !!(focus?.pinId || focus?.spotlightId);
  const preset = hasFocus || view?.layout === 'SIDEBAR' ? undefined : candidates.find(p => p.tiles.length === tiles.length) ?? candidates.find(p => p.tiles.length >= tiles.length);
  const factor = preset ? width / preset.width : 1;
  return <section className="session-layout" aria-label="Session layout" data-has-focus={hasFocus} data-layout={view?.layout ?? 'EQUAL_PROMINENCE'} data-picture-in-picture={view?.pictureInPicture ?? false} data-side-panel={view?.sidePanel ?? 'NONE'}>
    <div ref={root} className="layout-participants" data-preset={preset?.id} style={preset ? { display: 'block', position: 'relative', minHeight: preset.height * factor } : undefined}>{tiles.map((tile, index) => {
      const rect = preset?.tiles[index];
      const participantId = isValidElement<{ participantId?: string }>(tile) ? tile.props.participantId : undefined;
      const selected = !!participantId && (participantId === focus?.pinId || participantId === focus?.spotlightId);
      return <div key={isValidElement(tile) ? tile.key ?? index : index} className={`layout-native-slot${selected ? ' focus-slot' : ''}`} style={rect ? { position: 'absolute', left: rect.x * factor, top: Math.max(0, rect.y) * factor, width: rect.width * factor, height: rect.height * factor } : undefined}>{tile}</div>;
    })}</div>
    {view?.layout === 'PRESENTER' && <div className="layout-presentation">{share ?? <p>Shared content is unavailable.</p>}</div>}
  </section>;
}

export function LayoutVideo({ stream, muted, label }: { stream?: MediaStream; muted: boolean; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (video) { video.srcObject = stream ?? null; if (stream) void video.play().catch(() => undefined); }
    return () => { if (video) video.srcObject = null; };
  }, [stream]);
  return <div className="layout-tile"><video ref={ref} autoPlay playsInline muted={muted} aria-label={label} hidden={!stream} />{!stream && <p>Video unavailable</p>}<span>{label}</span></div>;
}
