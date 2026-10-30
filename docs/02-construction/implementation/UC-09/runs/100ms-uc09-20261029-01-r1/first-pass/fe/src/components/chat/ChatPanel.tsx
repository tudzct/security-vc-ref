import { useEffect, useId, useRef } from 'react';
import type { SessionAccess } from '../../api/sessionAccess';
import { useChat } from '../../hooks/useChat';
import { useParticipants } from '../../hooks/useParticipants';
import { participantAssets } from '../participants/participantAssets';
import './chat.css';
import { ChatEmpty } from './ChatEmpty';

export function ChatPanel({ access, selfId, open, onOpenChange, onParticipants }: { access?: Readonly<SessionAccess>; selfId?: string; open: boolean; onOpenChange: (open: boolean) => void; onParticipants: () => void }) {
  const chat = useChat(access, open), roster = useParticipants(access, open);
  const opener = useRef<HTMLButtonElement>(null), close = useRef<HTMLButtonElement>(null), conversation = useRef<HTMLDivElement>(null);
  const id = useId();
  const names = new Map(roster.items.map(person => [person.participantId, person.displayName]));
  const dismiss = () => { onOpenChange(false); requestAnimationFrame(() => opener.current?.focus()); };
  useEffect(() => { if (open) close.current?.focus(); }, [open]);
  useEffect(() => { const node = conversation.current; if (node) node.scrollTop = node.scrollHeight; }, [chat.messages]);
  const length = Array.from(chat.draft.trim()).length;
  return <div className="chat-control">
    <button ref={opener} type="button" className="chat-trigger" aria-label="Chat" aria-controls={open ? id : undefined} aria-expanded={open} onClick={() => onOpenChange(!open)}><img src="/chat-assets/chat.svg" alt="" /><span>Chat</span></button>
    {open && <section id={id} aria-label="Session chat" className="chat-panel" data-chat-state={chat.sending ? 'sending' : chat.sendError ? 'send-failed' : chat.historyError ? 'history-unavailable' : chat.loaded ? 'ready' : 'loading'} onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); dismiss(); } }}>
      <header className="chat-heading"><div className="chat-tabs"><h2>Chat</h2><button type="button" onClick={onParticipants}>Participants</button></div><button ref={close} type="button" aria-label="Close Chat" className="chat-close" onClick={dismiss}><img src={participantAssets.close} alt="" /></button></header>
      <div ref={conversation} role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions" className="chat-conversation" aria-busy={chat.loading}>
        {chat.messages.map(message => <article className="chat-message" key={message.messageId} data-message-id={message.messageId}>
          <div className="chat-message-heading"><strong>{message.senderParticipantId === selfId ? 'You' : names.get(message.senderParticipantId) ?? 'Participant'}</strong><time dateTime={message.sentAt}>{new Date(message.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time></div><p>{message.body}</p>
        </article>)}
        {!chat.loaded && chat.loading && <p className="chat-notice" role="status">Loading messages…</p>}
        {chat.loaded && chat.messages.length === 0 && !chat.historyError && <div className="chat-empty"><ChatEmpty /></div>}
      </div>
      {chat.historyError && <div className="chat-notice" role="alert"><p>{chat.historyError}</p><button type="button" disabled={chat.loading || chat.sending} onClick={chat.retryHistory}>Retry history</button></div>}
      <form className="chat-composer" onSubmit={event => { event.preventDefault(); void chat.send(); }}>
        <div className="chat-recipient"><span>To</span><button type="button" aria-disabled="true"><img src={participantAssets.people} alt="" />Everyone<span aria-hidden="true">›</span></button></div>
        <div className="chat-input-row"><label className="sr-only" htmlFor={`${id}-draft`}>Message</label><textarea id={`${id}-draft`} aria-label="Message" value={chat.draft} placeholder="Send a message..." rows={1} disabled={chat.sending} onChange={event => chat.updateDraft(event.target.value)} /><button type="button" className="chat-emoji" aria-label="Emoji picker unavailable" aria-disabled="true"><img src="/chat-assets/emoji.svg" alt="" /></button><button type="submit" aria-label="Send message" disabled={!access || !chat.loaded || chat.sending || length < 1 || length > 1000}><picture><source media="(min-width:768px)" srcSet="/chat-assets/send-desktop.svg" /><img src="/chat-assets/send.svg" alt="" /></picture></button></div>
        {length > 1000 && <p className="chat-notice" role="alert">Use at most 1000 characters.</p>}
        {chat.sending && <p className="chat-notice" role="status">Sending…</p>}
        {chat.sendError && <p className="chat-notice" role="alert">{chat.sendError} Your message is preserved. Choose Send to retry.</p>}
      </form>
    </section>}
  </div>;
}
