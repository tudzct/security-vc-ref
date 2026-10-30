import { useEffect, useId, useRef, useState } from 'react';
import type { SessionAccess } from '../../api/sessionAccess';
import type { JoinedParticipant } from '../../api/sessionApi';
import { useParticipants } from '../../hooks/useParticipants';
import { participantAssets } from './participantAssets';
import './participants.css';
const roles: Record<JoinedParticipant['role'], string> = { HOST: 'Host', BROADCASTER: 'Broadcaster', VIEWER: 'Viewer', STAGE_PARTICIPANT: 'On-stage participant' };
export function ParticipantsPanel({ access, selfId, embedded = false, controlledOpen, onOpenChange, onChat }: { access?: Readonly<SessionAccess>; selfId?: string; embedded?: boolean; controlledOpen?: boolean; onOpenChange?: (open: boolean) => void; onChat?: () => void }) {
  const [localOpen, setLocalOpen] = useState(false);
  const open = controlledOpen ?? localOpen, setOpen = onOpenChange ?? setLocalOpen;
  const roster = useParticipants(access, open);
  const opener = useRef<HTMLButtonElement>(null), close = useRef<HTMLButtonElement>(null);
  const id = useId();
  const dismiss = () => { setOpen(false); requestAnimationFrame(() => opener.current?.focus()); };
  useEffect(() => { if (open) close.current?.focus(); }, [open]);
  useEffect(() => { setOpen(false); }, [access, setOpen]);
  return <div className={`participants-control ${embedded ? 'participants-embedded' : ''}`}>
    <button ref={opener} type="button" className="participants-trigger" aria-label="Participants" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
      <img src={participantAssets.people} width="32" height="32" alt="" /><span>Participants</span>
    </button>
    {open && <section id={id} className="participants-panel" aria-label="Participants" data-roster-state={roster.busy ? 'loading' : roster.error ? 'unavailable' : 'ready'} onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); dismiss(); } }}>
      <header className="participants-heading"><div className="participants-tabs"><button type="button" disabled={!onChat} onClick={onChat}>Chat</button><h2>Participants</h2></div><button ref={close} type="button" className="participants-close" aria-label="Close Participants" onClick={dismiss}><img src={participantAssets.close} alt="" /></button></header>
      <div className="participants-search" aria-disabled="true"><img src="/participant-assets/abcde7520764d10d4da8dae1086da5664ce099919f90738aa067e0a6d95137fe.svg" alt="" /><span>Find what you’re looking for</span></div>
      <div className="participants-scroll" aria-busy={roster.busy}>
        {roster.items.map((person, index) => <div key={person.participantId} className="participants-entry" data-participant-id={person.participantId}>
          {(index === 0 || roster.items[index - 1].role !== person.role) && <div className="participants-role">{roles[person.role]}<img src={participantAssets.chevron} alt="" /></div>}
          <div className="participants-row"><span className="participants-name">{person.displayName}{person.participantId === selfId ? ' (You)' : ''}</span><span className="participants-devices" aria-label={`${person.microphoneEnabled ? 'Microphone on' : 'Microphone off'}, ${person.cameraEnabled ? 'Camera on' : 'Camera off'}`}><img src={person.microphoneEnabled ? participantAssets.micOn : participantAssets.micOff} alt="" /><span className="participants-camera" aria-hidden="true">Cam {person.cameraEnabled ? 'on' : 'off'}</span></span><button type="button" className="participants-static-menu" aria-label={`Participant menu for ${person.displayName}`} aria-disabled="true"><img src={participantAssets.more} alt="" /></button></div>
        </div>)}
        {!roster.loaded && roster.busy && <p className="participants-message" role="status">Loading participants…</p>}
        {roster.loaded && !roster.busy && roster.items.length === 0 && !roster.error && <p className="participants-message" role="status">No participants to display.</p>}
        {roster.error && <div className="participants-message" role="alert"><p>{roster.error}</p>{access && <button type="button" disabled={roster.busy} onClick={roster.retry}>Retry</button>}</div>}
      </div>
      <footer className="participants-footer"><span role="status" aria-live="polite">{roster.loaded ? `${roster.items.length} ${roster.nextCursor === null ? 'participants' : 'loaded'}` : ''}{roster.busy && roster.loaded ? ' · Loading…' : ''}</span><div>{roster.nextCursor !== null && !roster.error && <button type="button" disabled={roster.busy} onClick={roster.more}>Load more</button>}<button type="button" disabled={roster.busy || !!roster.error} onClick={roster.refresh}>Refresh</button></div></footer>
    </section>}
  </div>;
}
