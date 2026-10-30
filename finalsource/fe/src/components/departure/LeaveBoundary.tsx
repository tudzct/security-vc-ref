import { randomIntent } from '../../api/streamApi';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { getSessionAccess, subscribeSessionAccess } from '../../api/sessionAccess';
import { readSessionState, sessionError, isDefinitiveJoinRejection, type SessionState } from '../../api/sessionApi';
import { leaveSession, type DepartureResult } from '../../api/departureApi';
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
export function LeaveBoundary({ children, joinedPreview = false }: { children: ReactNode; joinedPreview?: boolean }) {
  // Native reference canvases are read-only and must not start an application session.
  return new URLSearchParams(window.location.search).has('frame') ? children : <JoinedLeaveBoundary joinedPreview={joinedPreview}>{children}</JoinedLeaveBoundary>;
}
function JoinedLeaveBoundary({ children, joinedPreview }: { children: ReactNode; joinedPreview: boolean }) {
  const access = useSyncExternalStore(subscribeSessionAccess, getSessionAccess);
  const [state, setState] = useState<SessionState>(), [left, setLeft] = useState<DepartureResult>();
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const root = useRef<HTMLDivElement>(null), dialog = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null);
  const running = useRef(false), epoch = useRef(0), leaveAbort = useRef<AbortController>();
  const intent = useRef<{ key: string; version: number }>();
  useEffect(() => {
    const ticket = ++epoch.current; setState(undefined); setLeft(undefined); setOpen(false); setBusy(false); setError(''); running.current = false; intent.current = undefined;
    return () => { epoch.current = ticket + 1; leaveAbort.current?.abort(); };
  }, [access]);
  useEffect(() => {
    if (!access || left) return;
    const controller = new AbortController(); let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = async () => {
      try { if (!joinedPreview || root.current?.querySelector('.joined-session')) { const next = await readSessionState(access, undefined, controller.signal); if (!controller.signal.aborted) setState(current => current && current.session.version > next.session.version ? current : next); } }
      catch { /* Other page controls present read failures. A read failure cannot imply successful departure. */ }
      if (!controller.signal.aborted) timer = setTimeout(() => { void refresh(); }, 3000);
    };
    void refresh(); return () => { controller.abort(); clearTimeout(timer); };
  }, [access, left, joinedPreview]);
  useEffect(() => {
    if (root.current) root.current.inert = open;
    if (open) Array.from(dialog.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []).find(button => button.getClientRects().length)?.focus();
  }, [open]);
  const cancel = useCallback(() => { if (running.current) return; setOpen(false); setError(''); requestAnimationFrame(() => trigger.current?.focus()); }, []);
  const submit = useCallback(async () => {
    if (!access || !state || left || running.current || state.selfParticipant.role === 'HOST') return;
    const version = state.session.version;
    if (!Number.isSafeInteger(version) || version < 1 || version > 2_147_483_647) { setError('The request could not be completed.'); return; }
    const command = intent.current ?? { key: randomIntent(), version }; intent.current = command;
    const controller = new AbortController(), ticket = epoch.current; leaveAbort.current = controller;
    running.current = true; setBusy(true); setError('');
    try {
      const result = await leaveSession(access, command.version, command.key, controller.signal);
      if (ticket !== epoch.current || controller.signal.aborted) return;
      // Unmount the complete joined subtree: polling, background/device work and all media owners dispose.
      setLeft(result); setOpen(false); intent.current = undefined; setState(undefined);
    } catch (failure: unknown) {
      if (ticket !== epoch.current || controller.signal.aborted) return;
      setError(sessionError(failure));
      if (isDefinitiveJoinRejection(failure)) {
        intent.current = undefined;
        try { const fresh = await readSessionState(access, undefined, controller.signal); if (ticket === epoch.current && !controller.signal.aborted) setState(current => current && current.session.version > fresh.session.version ? current : fresh); } catch { /* Retain the existing joined interface and safe error. */ }
      }
      // Unknown transport outcomes preserve the original version and key for exact replay.
    } finally { if (ticket === epoch.current) { running.current = false; setBusy(false); } }
  }, [access, state, left]);
  if (left) return <PostLeave result={left} />;
  return <>
    <div ref={root} data-departure-state="JOINED">{children}
      {state?.selfParticipant.status === 'JOINED' && state.selfParticipant.role !== 'HOST' && <button ref={trigger} className="leave-trigger" type="button" onClick={() => { setOpen(true); setError(''); }}>Leave Session</button>}
    </div>
    {open && <div ref={dialog} className="leave-overlay" role="dialog" aria-modal="true" aria-label="Leave session confirmation" aria-busy={busy} onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); cancel(); }
      if (event.key === 'Tab') { const buttons = Array.from(dialog.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []).filter(button => button.getClientRects().length); if (buttons.length) { event.preventDefault(); const index = buttons.indexOf(document.activeElement as HTMLButtonElement); buttons[(index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus(); } else event.preventDefault(); }
    }}>
      <div className="leave-desktop"><DesktopLeaveDialog busy={busy} onCancel={cancel} onConfirm={() => { void submit(); }} /></div>
      <div className="leave-mobile"><MobileLeaveDialog busy={busy} onCancel={cancel} onConfirm={() => { void submit(); }} /></div>
      {busy && <p className="leave-feedback" role="status">Leaving…</p>}
      {error && <p className="leave-feedback" role="alert">{error}</p>}
    </div>}
  </>;
}
