import { useRef } from 'react';
import type { SessionAccess } from '../../api/sessionAccess';
import type { SessionState } from '../../api/sessionApi';
import type { StageResult } from '../../api/stageApi';
import { useStageRequest } from '../../hooks/useStageRequest';
import { useStageDecision } from '../../hooks/useStageDecision';
import './stage.css';

export function StageRequestPanel({ access, enabled }: { access?: Readonly<SessionAccess>; enabled: boolean }) {
  const stage = useStageRequest(access, enabled);
  const self = stage.state?.selfParticipant;
  const latest = stage.state?.stageRequests.filter(request => request.participantId === self?.participantId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.requestId.localeCompare(a.requestId))[0];
  const outcome = self?.role === 'STAGE_PARTICIPANT' ? 'Accepted · You are on stage'
    : stage.pending ? 'Hand raised · Request pending' : latest?.status === 'REJECTED' ? 'Stage request rejected'
    : latest?.status === 'CANCELLED' ? 'Request cancelled' : 'Request stage access';
  if (!enabled || !access) return null;
  return <section className="stage-panel" aria-label="Stage access request">
    <div className="stage-controls"><button type="button" className="stage-action" disabled={stage.busy || (!stage.available && !stage.uncertain)} aria-pressed={!!stage.pending}
      onClick={() => { void stage.submit(); }}><span aria-hidden="true" className="stage-hand" />{stage.busy ? 'Sending…' : stage.uncertain ? 'Retry request' : self?.role === 'STAGE_PARTICIPANT' ? 'On stage' : stage.pending ? 'Lower Hand' : 'Raise Hand'}</button>
      <span role="status" aria-live="polite" data-participation-role={self?.role}>{outcome}</span></div>
    {stage.error && <p className="stage-error" role="alert">{stage.error}</p>}
  </section>;
}

export function HostStageRequests({ access, state, onResult }: { access?: Readonly<SessionAccess>; state: SessionState; onResult: (result: StageResult) => void }) {
  const decision = useStageDecision(access, state, onResult);
  const opener = useRef<HTMLButtonElement | null>(null);
  const pending = state.stageRequests.filter(request => request.status === 'PENDING');
  const accepted = state.stageRequests.filter(request => request.status === 'ACCEPTED' && state.stream?.status === 'LIVE');
  if (!decision.eligible && !decision.selected) return null;
  const selected = decision.latest ?? decision.selected;
  const stale = !decision.eligible || !decision.latest || decision.latest.version !== decision.selected?.version || decision.latest.status !== 'PENDING';
  const close = () => { decision.close(); opener.current?.focus(); };
  return <aside className="stage-host-panel stage-panel" aria-label="Stage requests">
    <h2>Hand Raised ({pending.length})</h2>
    {pending.length === 0 && <p className="stage-empty">No pending stage requests</p>}
    <ul>{pending.map(request => <li key={request.requestId} data-request-id={request.requestId}>
      <span aria-hidden="true" className="stage-hand" /><span className="stage-participant-reference">Participant {request.participantId}</span>
      <button type="button" className="stage-action" disabled={decision.busy || decision.uncertain} aria-expanded={decision.selected?.requestId === request.requestId}
        onClick={event => { opener.current = event.currentTarget; decision.open(request); }}>Respond</button>
    </li>)}</ul>
    {selected && <section className="stage-response" aria-label="Stage response" onKeyDown={event => { if (event.key === 'Escape') close(); }}>
      <h3>Stage request</h3><p>Participant {selected.participantId}</p>
      <p className="stage-request-status" role="status">{decision.busy ? 'Sending…' : selected.status === 'ACCEPTED' ? 'Accepted · Participant is on stage' : selected.status === 'REJECTED' ? 'Stage request rejected' : stale ? 'Request changed. Close and reopen the current request.' : 'Choose a response'}</p>
      <div className="stage-controls">{decision.uncertain
        ? <button type="button" className="stage-action" disabled={decision.busy} onClick={() => { void decision.decide('ACCEPT'); }}>Retry decision</button>
        : <><button type="button" className="stage-action stage-accept" disabled={decision.busy || stale} onClick={() => { void decision.decide('ACCEPT'); }}>Accept</button>
          <button type="button" className="stage-action" disabled={decision.busy || stale} onClick={() => { void decision.decide('REJECT'); }}>Reject</button></>}
        <button type="button" className="stage-action" disabled={decision.busy || decision.uncertain} onClick={close}>Close</button></div>
      {decision.error && <p role="alert" className="stage-error">{decision.error}</p>}
    </section>}
    {accepted.length > 0 && <section aria-label="On-stage participants" className="stage-admitted"><h2>On-stage Participant ({accepted.length})</h2>
      {accepted.map(request => { const participant = decision.results.get(request.requestId)?.participant;
        return <article key={request.requestId} className="stage-tile" data-stage-participant={request.participantId}>
          <span aria-hidden="true" className="stage-avatar">{participant?.displayName.trim().slice(0, 2).toUpperCase() ?? 'P'}</span>
          <p>{participant?.displayName ?? `Participant ${request.participantId}`}</p><span className="stage-request-status">On stage · Camera off</span>
        </article>; })}
    </section>}
  </aside>;
}
