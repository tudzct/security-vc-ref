import { useEffect, useRef, useState } from 'react';
import type { SessionAccess } from '../api/sessionAccess';
import { isDefinitiveJoinRejection, sessionError, type SessionState } from '../api/sessionApi';
import { stageIntentKey, submitStage, type StageCommand, type StageRequest, type StageResult } from '../api/stageApi';

interface DecisionView {
  access?: Readonly<SessionAccess>;
  busy: boolean;
  uncertain: boolean;
  error: string;
  selected?: StageRequest;
  results: ReadonlyMap<string, StageResult>;
}
interface DecisionScope {
  access: Readonly<SessionAccess>;
  abort: AbortController;
  active: boolean;
  intent?: { key: string; command: StageCommand };
}
export function useStageDecision(access: Readonly<SessionAccess> | undefined, state: SessionState, onResult: (result: StageResult) => void) {
  const [view, setView] = useState<DecisionView>({ busy: false, uncertain: false, error: '', results: new Map() });
  const scope = useRef<DecisionScope>();
  useEffect(() => {
    setView({ access, busy: false, uncertain: false, error: '', results: new Map() });
    if (!access) return;
    const current: DecisionScope = { access, abort: new AbortController(), active: false };
    scope.current = current;
    return () => { current.abort.abort(); if (scope.current === current) scope.current = undefined; };
  }, [access]);
  const currentView = view.access === access ? view : undefined;
  const selected = currentView?.selected;
  const latest = state.stageRequests.find(request => request.requestId === selected?.requestId);
  const eligible = state.selfParticipant.role === 'HOST' && state.selfParticipant.status === 'JOINED'
    && state.session.status !== 'ENDED' && state.stream?.status === 'LIVE';
  const open = (request: StageRequest) => {
    if (!eligible || scope.current?.active || scope.current?.intent) return;
    setView(previous => ({ ...previous, access, selected: request, error: '', uncertain: false }));
  };
  const close = () => {
    if (scope.current?.active || scope.current?.intent) return;
    setView(previous => ({ ...previous, selected: undefined, error: '' }));
  };
  const decide = async (action: 'ACCEPT' | 'REJECT') => {
    const current = scope.current;
    if (!access || current?.access !== access || current.active || !selected) return;
    if (!current.intent && (!eligible || latest?.status !== 'PENDING' || latest.version !== selected.version)) return;
    const intent = current.intent ?? { key: stageIntentKey(), command: { action, requestId: selected.requestId, expectedVersion: selected.version } };
    current.intent = intent; current.active = true;
    setView(previous => ({ ...previous, busy: true, error: '' }));
    try {
      const result = await submitStage(access, intent.command, intent.key, current.abort.signal);
      if (scope.current !== current || current.abort.signal.aborted) return;
      current.intent = undefined;
      onResult(result);
      setView(previous => {
        const results = new Map(previous.results);
        const stored = results.get(result.request.requestId);
        if (!stored || stored.sessionVersion <= result.sessionVersion) results.set(result.request.requestId, result);
        return { ...previous, selected: result.request, uncertain: false, results };
      });
    } catch (failure: unknown) {
      if (scope.current !== current || current.abort.signal.aborted) return;
      const definitive = isDefinitiveJoinRejection(failure);
      if (definitive) current.intent = undefined;
      setView(previous => ({ ...previous, error: sessionError(failure), uncertain: !definitive }));
    } finally {
      current.active = false;
      if (scope.current === current && !current.abort.signal.aborted) setView(previous => ({ ...previous, busy: false }));
    }
  };
  return { open, close, decide, selected, latest, eligible, busy: currentView?.busy ?? false,
    uncertain: currentView?.uncertain ?? false, error: currentView?.error ?? '', results: currentView?.results ?? new Map<string, StageResult>() };
}
