import { DesktopStreamEndDialog } from './DesktopStreamEndDialog';
import { DesktopConferenceEndDialog } from './DesktopConferenceEndDialog';
import { MobileStreamEndDialog } from './MobileStreamEndDialog';
import { MobileConferenceEndDialog } from './MobileConferenceEndDialog';
import { randomIntent } from '../../api/streamApi';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { getSessionAccess, subscribeSessionAccess } from '../../api/sessionAccess';
import { readSessionState, sessionError, isDefinitiveJoinRejection, type SessionSummary, type SessionState } from '../../api/sessionApi';
import { leaveSession, endSession, type DepartureResult } from '../../api/departureApi';
import { DesktopLeaveDialog, MobileLeaveDialog } from './LeaveDialog';
import { SnapshotFrame } from '../broadcast/SnapshotFrame';
import { snapshots, type SnapshotId } from '../design/snapshots';
import './departure.css';
function PostLeave({ result }: { result: DepartureResult }) {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  useEffect(() => { const resize = () => setSize({ width: window.innerWidth, height: window.innerHeight }); window.addEventListener('resize', resize); return () => window.removeEventListener('resize', resize); }, []);
  const mobile = size.width < 768;
  const id: SnapshotId = result.session.kind === 'LIVE_STREAM' ? mobile ? '6012:90969' : '6007:87163' : mobile ? '6012:54187' : '6007:58163';
  const spec = snapshots[id], scale = Math.min(size.width / spec.width, size.height / spec.height);
  return <main aria-label="You left the session" data-departure-state="LEFT" className="leave-result"><div style={{ width: spec.width * scale, height: spec.height * scale }}><div style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}><SnapshotFrame id={id} /></div></div></main>;
}
function PostEnded({ session }: { session: SessionSummary }) {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  useEffect(() => { const resize = () => setSize({ width: window.innerWidth, height: window.innerHeight }); window.addEventListener('resize', resize); return () => window.removeEventListener('resize', resize); }, []);
  const id: SnapshotId = size.width < 768 ? '6066:112591' : session.kind === 'LIVE_STREAM' ? '6007:87130' : '6007:58147';
  const spec = snapshots[id], scale = Math.min(size.width / spec.width, size.height / spec.height);
  return <main aria-label="Session ended" data-departure-state="ENDED" className="leave-result"><div style={{ width: spec.width * scale, height: spec.height * scale }}><div style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}><SnapshotFrame id={id} /></div></div></main>;
}
export function LeaveBoundary({ children, joinedPreview = false }: { children: ReactNode; joinedPreview?: boolean }) {
  // Native reference canvases are read-only and must not start an application session.
  return new URLSearchParams(window.location.search).has('frame') ? children : <JoinedLeaveBoundary joinedPreview={joinedPreview}>{children}</JoinedLeaveBoundary>;
}
function JoinedLeaveBoundary({ children, joinedPreview }: { children: ReactNode; joinedPreview: boolean }) {
  const access = useSyncExternalStore(subscribeSessionAccess, getSessionAccess);
  const [state, setState] = useState<SessionState>(), [left, setLeft] = useState<DepartureResult>();
  const [ended, setEnded] = useState<SessionSummary>();
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const root = useRef<HTMLDivElement>(null), dialog = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null);
  const running = useRef(false), epoch = useRef(0), leaveAbort = useRef<AbortController>();
  const intent = useRef<{ key: string; version: number }>();
  useEffect(() => {
    const ticket = ++epoch.current; setState(undefined); setLeft(undefined); setEnded(undefined); setOpen(false); setBusy(false); setError(''); running.current = false; intent.current = undefined;
    return () => { epoch.current = ticket + 1; leaveAbort.current?.abort(); };
  }, [access]);
  useEffect(() => {
    if (!access || left || ended) return;
    const controller = new AbortController(); let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = async () => {
      try { if (!joinedPreview || root.current?.querySelector('.joined-session')) { const next = await readSessionState(access, undefined, controller.signal); if (!controller.signal.aborted) { if (next.session.status === 'ENDED') { setEnded(next.session); setOpen(false); return; } setState(current => current && current.session.version > next.session.version ? current : next); } } }
      catch { /* Other page controls present read failures. A read failure cannot imply successful departure. */ }
      if (!controller.signal.aborted) timer = setTimeout(() => { void refresh(); }, 3000);
    };
    void refresh(); return () => { controller.abort(); clearTimeout(timer); };
  }, [access, left, ended, joinedPreview]);
  useEffect(() => {
    if (root.current) root.current.inert = open;
    if (open) Array.from(dialog.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []).find(button => button.getClientRects().length)?.focus();
  }, [open]);
  const cancel = useCallback(() => { if (running.current) return; setOpen(false); setError(''); requestAnimationFrame(() => trigger.current?.focus()); }, []);
  const submit = useCallback(async () => {
    if (!access || !state || left || ended || running.current) return;
    const ending = state.selfParticipant.role === 'HOST';
    const version = state.session.version;
    if (!Number.isSafeInteger(version) || version < 1 || version > 2_147_483_647) { setError('The request could not be completed.'); return; }
    const command = intent.current ?? { key: randomIntent(), version }; intent.current = command;
    const controller = new AbortController(), ticket = epoch.current; leaveAbort.current = controller;
    running.current = true; setBusy(true); setError('');
    try {
      const result = await (ending ? endSession : leaveSession)(access, command.version, command.key, controller.signal);
      if (ticket !== epoch.current || controller.signal.aborted) return;
      // Unmount the complete joined subtree: polling, background/device work and all media owners dispose.
      if (ending) {
        setEnded(result.session);
        // Preserve the mandatory own ended-state read even after disposing the joined subtree.
        try { const final = await readSessionState(access, undefined, controller.signal); if (ticket === epoch.current && !controller.signal.aborted && final.session.status === 'ENDED') setEnded(final.session); } catch { /* The committed response already proves END; read failure is not fabricated success. */ }
      } else setLeft(result);
      setOpen(false); intent.current = undefined; setState(undefined);
    } catch (failure: unknown) {
      if (ticket !== epoch.current || controller.signal.aborted) return;
      setError(sessionError(failure));
      if (isDefinitiveJoinRejection(failure)) {
        intent.current = undefined;
        try { const fresh = await readSessionState(access, undefined, controller.signal); if (ticket === epoch.current && !controller.signal.aborted) { if (fresh.session.status === 'ENDED') { setEnded(fresh.session); setOpen(false); } else setState(current => current && current.session.version > fresh.session.version ? current : fresh); } } catch { /* Retain the existing joined interface and safe error. */ }
      }
      // Unknown transport outcomes preserve the original version and key for exact replay.
    } finally { if (ticket === epoch.current) { running.current = false; setBusy(false); } }
  }, [access, state, left, ended]);
  if (ended) return <PostEnded session={ended} />;
  const ending = state?.selfParticipant.role === 'HOST';
  const DesktopDialog = ending ? state?.session.kind === 'LIVE_STREAM' ? DesktopStreamEndDialog : DesktopConferenceEndDialog : DesktopLeaveDialog;
  const MobileDialog = ending ? state?.session.kind === 'LIVE_STREAM' ? MobileStreamEndDialog : MobileConferenceEndDialog : MobileLeaveDialog;
  if (left) return <PostLeave result={left} />;
  return <>
    <div ref={root} data-departure-state="JOINED">{children}
      {state?.selfParticipant.status === 'JOINED' && <button ref={trigger} className="leave-trigger" type="button" onClick={() => { setOpen(true); setError(''); }}>{ending ? 'End Session' : 'Leave Session'}</button>}
    </div>
    {open && <div ref={dialog} className="leave-overlay" role="dialog" aria-modal="true" aria-label={ending ? 'End session confirmation' : 'Leave session confirmation'} aria-busy={busy} onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); cancel(); }
      if (event.key === 'Tab') { const buttons = Array.from(dialog.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []).filter(button => button.getClientRects().length); if (buttons.length) { event.preventDefault(); const index = buttons.indexOf(document.activeElement as HTMLButtonElement); buttons[(index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus(); } else event.preventDefault(); }
    }}>
      <div className="leave-desktop"><DesktopDialog busy={busy} onCancel={cancel} onConfirm={() => { void submit(); }} /></div>
      <div className="leave-mobile"><MobileDialog busy={busy} onCancel={cancel} onConfirm={() => { void submit(); }} /></div>
      {busy && <p className="leave-feedback" role="status">{ending ? 'Ending session…' : 'Leaving…'}</p>}
      {error && <p className="leave-feedback" role="alert">{error}</p>}
    </div>}
  </>;
}
