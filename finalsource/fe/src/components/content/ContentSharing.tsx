import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { SessionAccess } from '../../api/sessionAccess';
import type { SessionState } from '../../api/sessionApi';
import { readPdf, type ContentShare } from '../../api/contentApi';
import { connectContent } from '../../services/contentMedia';
import { useContentShare } from '../../hooks/useContentShare';
import './content.css';
function ContentVideo({ stream, local = false }: { stream: MediaStream; local?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { const video = ref.current; if (video) { video.srcObject = stream; void video.play().catch(() => undefined); } return () => { if (video) video.srcObject = null; }; }, [stream]);
  return <video ref={ref} data-content-video={local ? 'local' : 'remote'} autoPlay playsInline muted={local} controls={!local} aria-label={local ? 'Your screen preview' : 'Shared screen'} />;
}
function RemoteContent({ access, share, own, local, position }: { access: SessionAccess; share: ContentShare; own: boolean; local?: MediaStream; position?: CSSProperties }) {
  const [stream, setStream] = useState<MediaStream>(), [pdf, setPdf] = useState(''), [error, setError] = useState('');
  const { shareId, sourceReference, kind } = share;
  useEffect(() => {
    const selected = { shareId, sourceReference };
    const abort = new AbortController(); let url: string | undefined; let close: (() => Promise<void>) | undefined;
    setStream(undefined); setPdf(''); setError('');
    const connect = async () => {
      try {
        if (kind === 'PDF') { const bytes = await readPdf(access, selected, abort.signal); if (abort.signal.aborted) return; url = URL.createObjectURL(bytes); setPdf(url); }
        else if (!own) {
          for (let attempt = 0; attempt < 5; attempt++) {
            try { const connection = await connectContent(access, selected, false, undefined, next => { if (!abort.signal.aborted) setStream(next); }, abort.signal); close = connection.close; if (abort.signal.aborted) await connection.close(); return; }
            catch (failure) { if (abort.signal.aborted || attempt === 4) throw failure; await new Promise(resolve => setTimeout(resolve, Math.min(3000, 750 * 2 ** attempt))); }
          }
        }
      } catch { if (!abort.signal.aborted) setError('The request could not be completed.'); }
    };
    void connect(); return () => { abort.abort(); if (url) URL.revokeObjectURL(url); void close?.(); };
  }, [access, shareId, sourceReference, kind, own]);
  return <section className="shared-content" style={position} data-share-id={share.shareId} aria-label="Presentation content">
    <header><span>{share.kind === 'PDF' ? 'Shared PDF' : own ? 'You are presenting' : 'Shared screen'}</span></header>
    {share.kind === 'PDF' ? pdf ? <iframe title="Shared PDF presentation" src={pdf} /> : <p role="status">Loading PDF…</p> : own && local ? <ContentVideo stream={local} local /> : stream ? <ContentVideo stream={stream} /> : <p role="status">Connecting to shared screen…</p>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
export function ContentSharing({ access, state, presenter = false }: { access: Readonly<SessionAccess>; state?: SessionState; presenter?: boolean }) {
  const share = useContentShare(access, state), [mode, setMode] = useState<'choices' | 'pdf' | 'screen'>();
  const trigger = useRef<HTMLButtonElement>(null), dialog = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<CSSProperties>();
  useEffect(() => {
    if (!presenter) { setPosition(undefined); return; }
    const target = document.querySelector('.layout-presentation');
    if (!target) return;
    const align = () => { const box = target.getBoundingClientRect(); setPosition({ inset: 'auto', left: box.left, top: box.top, width: box.width, height: box.height }); };
    align(); const observer = new ResizeObserver(align); observer.observe(target);
    window.addEventListener('resize', align); window.addEventListener('scroll', align, true);
    return () => { observer.disconnect(); window.removeEventListener('resize', align); window.removeEventListener('scroll', align, true); };
  }, [presenter]);
  const dismiss = () => { if (share.pending) return; share.cancel(); setMode(undefined); trigger.current?.focus(); };
  useEffect(() => { if (mode) dialog.current?.querySelector<HTMLElement>('button:not(:disabled),input')?.focus(); }, [mode]);
  return <>{createPortal(<div className="content-tools" aria-label="Content sharing controls">
    <button ref={trigger} type="button" aria-label="Share presentation content" aria-haspopup="dialog" aria-expanded={!!mode} disabled={!share.canStart || !!share.share || share.pending} onClick={() => setMode('choices')}><span aria-hidden="true">▣</span> Share</button>
    {share.share && <span>{share.share.kind === 'PDF' ? 'PDF' : 'Screen'} sharing</span>}
    {share.canStop && <button type="button" disabled={share.pending} onClick={() => { void share.stop(); }}>{share.pending ? 'Stopping…' : 'Stop Sharing'}</button>}
  </div>, document.body)}
  {share.share && createPortal(<RemoteContent key={share.share.shareId} access={access} share={share.share} own={share.share.ownerParticipantId === share.state?.selfParticipant.participantId} local={share.local} position={position} />, document.body)}
  {mode && createPortal(<div className="share-scrim"><div ref={dialog} role="dialog" aria-modal="true" aria-label={mode === 'choices' ? 'Start Sharing' : mode === 'pdf' ? 'Share PDF' : 'Share Screen'} className={`share-dialog ${mode === 'choices' ? 'share-choices' : ''}`} aria-busy={share.pending} onKeyDown={event => {
    if (event.key === 'Escape') { event.preventDefault(); dismiss(); }
    if (event.key === 'Tab') { const buttons = Array.from(dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled)') ?? []); if (buttons.length) { const index = buttons.indexOf(document.activeElement as HTMLElement); event.preventDefault(); buttons[(index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus(); } }
  }}>
    <div><h2>{mode === 'choices' ? 'Start Sharing' : mode === 'pdf' ? 'Share PDF' : 'Share Screen'}</h2><p>{mode === 'choices' ? 'Choose what you want to share' : mode === 'pdf' ? 'Copy and paste the URL of the PDF to start sharing' : 'Confirm the selected screen to start sharing'}</p></div>
    {mode === 'choices' ? <div className="share-cards">
      <button type="button" onClick={() => { void share.chooseScreen().then(ok => { if (ok) setMode('screen'); }); }}><img src="/participant-assets/92d697766de13f1a04a8348874d75caa6ef5d53cf8c3943ec7c33dd4a6375cda.png" alt="" /><strong>Share Screen</strong><span>Share a tab, window or your entire screen</span></button>
      <button type="button" onClick={() => setMode('pdf')}><img src="/participant-assets/c148eac88967c87c47665fd190e3ec98b4f5f6b6f67e3956f62d9bd75275545f.png" alt="" /><strong>Share PDF</strong><span>Annotate, draw shapes and more over PDFs</span></button>
    </div> : mode === 'pdf' ? <><input aria-label="PDF source reference" placeholder="Paste PDF URL" readOnly value={share.picked === 'PDF' ? 'Selected local PDF' : ''} /><label className="pdf-file">Choose PDF file<input type="file" accept="application/pdf,.pdf" aria-label="Choose PDF file" disabled={share.pending} onChange={event => { const file = event.target.files?.[0]; if (file) share.choosePdf(file); }} /></label><span className="share-file-name">{share.fileName}</span></> : share.local && <div className="share-preview"><ContentVideo stream={share.local} local /></div>}
    {share.error && <p role="alert" className="share-error">{share.error}</p>}
    <div className="share-actions"><button type="button" onClick={dismiss} disabled={share.pending}>Cancel</button>{mode !== 'choices' && <button type="button" className="share-primary" disabled={share.pending || share.picked !== (mode === 'pdf' ? 'PDF' : 'SCREEN')} onClick={() => { void share.start().then(ok => { if (ok) { setMode(undefined); trigger.current?.focus(); } }); }}>{share.pending ? 'Sharing…' : 'Start Sharing'}</button>}</div>
  </div></div>, document.body)}
  {!mode && share.error && createPortal(<p className="content-notice" role="alert">{share.error}</p>, document.body)}</>;
}
