import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { SessionFocus } from '../../hooks/useSessionFocus';
import { FocusMenu } from './FocusMenu';
import './focus.css';

export function FocusTile({ participantId, displayName, role, local = false, control, children }: {
  participantId: string; displayName: string; role: string; local?: boolean; control: SessionFocus; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null), menu = useRef<HTMLDivElement>(null);
  const pinned = !!participantId && control.pinId === participantId, spotlighted = !!participantId && control.spotlightId === participantId;
  useLayoutEffect(() => {
    if (!open) return;
    const root = menu.current; if (!root) return;
    const rows = root.querySelectorAll<HTMLElement>('[data-name="List Item"]');
    rows.forEach((row, index) => {
      const enabled = index === 0 || (index === 1 && control.canSpotlight);
      row.dataset.focusAction = index === 0 ? 'pin' : index === 1 ? 'spotlight' : 'visual';
      row.setAttribute('role', 'menuitem'); row.setAttribute('aria-disabled', String(!enabled || control.disabled));
      row.tabIndex = enabled && !control.disabled ? 0 : -1;
    });
    const close = root.querySelector<HTMLElement>('[data-name="Outline/Close"]');
    if (close) { close.dataset.focusAction = 'close'; close.setAttribute('role', 'menuitem'); close.setAttribute('aria-label', 'Close tile menu'); close.tabIndex = 0; }
    if (!root.contains(document.activeElement)) (rows[0]?.tabIndex === 0 ? rows[0] : close)?.focus();
  }, [open, control.disabled, control.canSpotlight]);
  const close = () => { setOpen(false); trigger.current?.focus(); };
  const activate = (target: EventTarget | null) => {
    if (!(target instanceof Element)) return;
    const row = target.closest<HTMLElement>('[data-focus-action]');
    if (!row || row.getAttribute('aria-disabled') === 'true') return;
    if (row.dataset.focusAction === 'close') close();
    else if (row.dataset.focusAction === 'pin') control.pin(pinned ? null : participantId);
    else if (row.dataset.focusAction === 'spotlight' && control.canSpotlight) control.spotlight(spotlighted ? null : participantId);
  };
  return <div className="focus-tile" data-participant-id={participantId} data-personal-pin={pinned} data-shared-spotlight={spotlighted}>
    {children}
    {participantId && <button ref={trigger} className="focus-tile-trigger" type="button" aria-label={`Tile controls for ${displayName}`} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(value => !value)}>⋮</button>}
    {(pinned || spotlighted) && <div className="focus-indicators" aria-live="polite">{pinned && <span>Pinned for you</span>}{spotlighted && <span>Spotlight for everyone</span>}</div>}
    {open && createPortal(<div className="focus-scrim" onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="focus-menu" role="menu" aria-label={`Tile actions for ${displayName}`} aria-busy={control.pending} ref={menu} onClick={event => activate(event.target)} onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); close(); }
        else if ((event.key === 'Enter' || event.key === ' ') && event.target instanceof Element && event.target.closest('[data-focus-action]')) { event.preventDefault(); activate(event.target); }
        else if (event.key === 'Tab' || event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          const items = Array.from(menu.current?.querySelectorAll<HTMLElement>('[tabindex="0"], button:not(:disabled)') ?? []);
          if (items.length) { event.preventDefault(); const at = items.indexOf(document.activeElement as HTMLElement); items[(at + (event.shiftKey || event.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length]?.focus(); }
        }
      }}>
        <FocusMenu peer={local ? 'Local' : 'Remote'} displayName={local ? `${displayName} (You)` : displayName} participantRole={role} pinLabel={pinned ? 'Unpin Tile for Myself' : 'Pin Tile for Myself'} spotlightLabel={spotlighted ? 'Remove Spotlight for Everyone' : 'Spotlight Tile for Everyone'} />
        {control.pending && <p className="focus-feedback" role="status">Updating focus…</p>}
        {control.error && <div className="focus-feedback" role="alert"><p>{control.error}</p><button type="button" onClick={control.retry} disabled={control.pending}>Retry focus update</button></div>}
      </div>
    </div>, document.body)}
  </div>;
}

export function FocusStatus({ control }: { control: SessionFocus }) {
  return <div className="focus-status" aria-live="polite">{control.pending && <p role="status">Updating focus…</p>}{control.error && <div role="alert">{control.error}<button type="button" disabled={control.pending} onClick={control.retry}>Retry focus update</button></div>}</div>;
}
