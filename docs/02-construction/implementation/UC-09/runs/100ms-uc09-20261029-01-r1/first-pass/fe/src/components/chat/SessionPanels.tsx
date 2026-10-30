import { useCallback, useState } from 'react';
import type { SessionAccess } from '../../api/sessionAccess';
import { ParticipantsPanel } from '../participants/ParticipantsPanel';
import { ChatPanel } from './ChatPanel';

function ScopedPanels({ access, selfId, embedded }: { access?: Readonly<SessionAccess>; selfId?: string; embedded?: boolean }) {
  const [panel, setPanel] = useState<'chat' | 'participants'>();
  const changeChat = useCallback((open: boolean) => setPanel(open ? 'chat' : undefined), []);
  const changeParticipants = useCallback((open: boolean) => setPanel(open ? 'participants' : undefined), []);
  const openChat = useCallback(() => setPanel('chat'), []), openParticipants = useCallback(() => setPanel('participants'), []);
  return <><ParticipantsPanel access={access} selfId={selfId} embedded={embedded} controlledOpen={panel === 'participants'} onOpenChange={changeParticipants} onChat={openChat} /><ChatPanel access={access} selfId={selfId} open={panel === 'chat'} onOpenChange={changeChat} onParticipants={openParticipants} /></>;
}
export function SessionPanels(props: { access?: Readonly<SessionAccess>; selfId?: string; embedded?: boolean }) {
  // A credential/scope change unmounts all draft, intent and conversation state.
  return <ScopedPanels key={props.access ? `${props.access.sessionId}:${props.access.accessToken}` : 'no-access'} {...props} />;
}
