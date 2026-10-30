import { useRef, useState } from 'react';
import type { ViewControl } from '../../hooks/useViewPreference';
import './layout.css';

export function ViewControls({ control, hasShare }: { control: ViewControl; hasShare: boolean }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const close = () => { setOpen(false); requestAnimationFrame(() => opener.current?.focus()); };
  return <section className="view-controls" aria-label="Session view controls">
    <button type="button" ref={opener} aria-expanded={open} aria-controls="session-view-options" onClick={() => setOpen(value => !value)}>Change layout</button>
    {open && <div id="session-view-options" className="view-options" aria-label="Layout options" onKeyDown={e => { if (e.key === 'Escape') close(); }}>
      <header><h2>Layout</h2><button type="button" onClick={close} aria-label="Close layout options">×</button></header>
      <div className="view-layout-choices">{([
        ['EQUAL_PROMINENCE', 'Equal prominence', '▦'], ['SIDEBAR', 'Sidebar', '▣'], ['PRESENTER', 'Presenter', '▤'],
      ] as const).map(([value, label, icon]) => <button key={value} type="button" aria-pressed={control.view?.layout === value} disabled={control.disabled || (value === 'PRESENTER' && !hasShare)} onClick={() => { void control.change({ layout: value }); }}><span aria-hidden="true">{icon}</span>{label}</button>)}</div>
      {!hasShare && <p>Presenter requires an active content share.</p>}
      <button type="button" aria-pressed={control.view?.pictureInPicture ?? false} disabled={control.disabled} onClick={() => { void control.change({ pictureInPicture: !control.view?.pictureInPicture }); }}>Picture-in-picture</button>
      <div className="view-panel-choices" aria-label="Side panel">{(['CHAT', 'PARTICIPANTS', 'SETTINGS'] as const).map(panel => <button type="button" key={panel} aria-pressed={control.view?.sidePanel === panel} disabled={control.disabled || control.view?.pictureInPicture} onClick={() => { void control.change({ sidePanel: control.view?.sidePanel === panel ? null : panel }); }}>{panel[0] + panel.slice(1).toLowerCase()}</button>)}</div>
    </div>}
    {control.pending && <p role="status">Updating view…</p>}
    {control.error && <div role="alert"><p>{control.error} Your previous layout is retained.</p>{control.uncertain && <button type="button" disabled={control.pending} onClick={() => { void control.retry(); }}>Retry view update</button>}</div>}
  </section>;
}
