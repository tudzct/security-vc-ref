import type { SessionAccess } from '../../api/sessionAccess';
import type { StageRequest } from '../../api/stageApi';
import { useStageRequest } from '../../hooks/useStageRequest';
import './stage.css';

export function StageRequestPanel({ access, enabled }: { access?: Readonly<SessionAccess>; enabled: boolean }) {
  const stage = useStageRequest(access, enabled);
  if (!enabled || !access) return null;
  return <section className="stage-panel" aria-label="Stage access request">
    <div className="stage-controls"><button type="button" className="stage-action" disabled={stage.busy || (!stage.available && !stage.uncertain)} aria-pressed={!!stage.pending}
      onClick={() => { void stage.submit(); }}><span aria-hidden="true" className="stage-hand" />{stage.busy ? 'Sending…' : stage.uncertain ? 'Retry request' : stage.pending ? 'Lower Hand' : 'Raise Hand'}</button>
      <span role="status" aria-live="polite">{stage.pending ? 'Hand raised · Request pending' : 'Request stage access'}</span></div>
    {stage.error && <p className="stage-error" role="alert">{stage.error}</p>}
  </section>;
}

export function HostStageRequests({ requests, live }: { requests: readonly StageRequest[]; live: boolean }) {
  const pending = requests.filter(request => request.status === 'PENDING');
  if (!live || pending.length === 0) return null;
  return <aside className="stage-host-panel stage-panel" aria-label="Stage requests" aria-live="polite"><h2>Hand Raised ({pending.length})</h2>
    <ul>{pending.map(request => <li key={request.requestId} data-request-id={request.requestId}><span aria-hidden="true" className="stage-hand" /><span>Participant {request.participantId} raised hand</span><span className="stage-request-status">Pending</span></li>)}</ul>
  </aside>;
}
