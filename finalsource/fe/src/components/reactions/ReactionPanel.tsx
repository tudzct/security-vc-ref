import { useEffect, useId, useRef, useState } from 'react';
import type { SessionAccess } from '../../api/sessionAccess';
import { reactionGlyphs, type ReactionCode, type ReactionEvent } from '../../api/reactionApi';
import { useReactions } from '../../hooks/useReactions';
import './reactions.css';
const labels: Record<ReactionCode, string> = { LIKE: 'Like', CLAP: 'Applause', HEART: 'Heart', CELEBRATE: 'Celebrate', HAND: 'Raised hand', SURPRISE: 'Surprise' };
const samples: { glyph: string; code?: ReactionCode }[] = [{ glyph: '👌' }, { glyph: '🤯' }, { glyph: '👏', code: 'CLAP' }, { glyph: '🔥' }, { glyph: '🎉', code: 'CELEBRATE' }, { glyph: '😍' }, { glyph: '😂' }, { glyph: '😮', code: 'SURPRISE' }];
export function EmojiChoices({ reference = false, disabled = false, onSelect }: { reference?: boolean; disabled?: boolean; onSelect?: (code: ReactionCode) => void }) {
  return <div className="emoji-grid" data-node-id="6012:274181" data-name="Emoji Reactions Modal">
    {samples.map((item, index) => <button className="emoji-choice" type="button" key={index} disabled={reference || disabled || !item.code} aria-label={item.code ? labels[item.code] : item.glyph} onClick={() => { if (item.code) onSelect?.(item.code); }}><span>{item.glyph}</span></button>)}
    {!reference && (['LIKE', 'HEART', 'HAND'] as const).map(code => <button className="emoji-choice" type="button" key={code} disabled={disabled} aria-label={labels[code]} onClick={() => onSelect?.(code)}><span>{reactionGlyphs[code]}</span></button>)}
  </div>;
}
function ScopedReactions({ access, reactions }: { access?: Readonly<SessionAccess>; reactions?: readonly ReactionEvent[] }) {
  const { events, pending, error, unresolved, submit } = useReactions(access, reactions);
  const [open, setOpen] = useState(false); const id = useId();
  const trigger = useRef<HTMLButtonElement>(null), dialog = useRef<HTMLDivElement>(null);
  const close = () => { setOpen(false); trigger.current?.focus(); };
  useEffect(() => { if (open) dialog.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus(); }, [open]);
  const choose = async (code?: ReactionCode) => { if (await submit(code)) close(); };
  return <section className="reaction-layer" aria-label="Session reactions">
    <button className="reaction-trigger" type="button" ref={trigger} disabled={!access} aria-label="Open emoji reactions" aria-expanded={open} aria-haspopup="dialog" aria-controls={open ? id : undefined} onClick={() => setOpen(value => !value)}>☺ <span>Reactions</span></button>
    {open && <div ref={dialog} id={id} role="dialog" aria-label="Emoji reactions" className="reaction-popover" onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); close(); }
      const buttons = Array.from(dialog.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);
      const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
      if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End', 'Tab'].includes(event.key) && buttons.length) {
        event.preventDefault(); const step = event.key === 'ArrowLeft' || event.key === 'ArrowUp' || (event.key === 'Tab' && event.shiftKey) ? -1 : 1;
        buttons[event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (at + step + buttons.length) % buttons.length]?.focus();
      }
    }}>
      <EmojiChoices disabled={pending || unresolved !== undefined} onSelect={code => { void choose(code); }} />
      <div className="reaction-actions">{unresolved && <button type="button" disabled={pending} onClick={() => { void choose(); }}>Retry {labels[unresolved]}</button>}<button type="button" onClick={close}>Close reactions</button></div>
      {pending && <p role="status">Sending reaction…</p>}
    </div>}
    {error && <p className="reaction-error" role="alert">{error}</p>}
    <div className="reaction-events" role="status" aria-live="polite" aria-label="Recent reactions">{events.map(event => <span key={event.reactionId} data-reaction-id={event.reactionId} data-reaction={event.reaction} className="reaction-event" aria-label={labels[event.reaction]}>{reactionGlyphs[event.reaction]}</span>)}</div>
  </section>;
}
export function ReactionPanel(props: { access?: Readonly<SessionAccess>; reactions?: readonly ReactionEvent[] }) {
  return <ScopedReactions key={props.access ? `${props.access.sessionId}:${props.access.accessToken}` : 'no-access'} {...props} />;
}
