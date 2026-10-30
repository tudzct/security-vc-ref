import { ContentSharing } from '../content/ContentSharing';
import type { SessionState } from '../../api/sessionApi';
import { useCallback, useState } from 'react';
import type { SessionAccess } from '../../api/sessionAccess';
import { ParticipantsPanel } from '../participants/ParticipantsPanel';
import { ChatPanel } from './ChatPanel';
import { ReactionPanel } from '../reactions/ReactionPanel';
import type { ReactionEvent } from '../../api/reactionApi';
import type { ViewControl } from '../../hooks/useViewPreference';

function ScopedPanels({ access, selfId, embedded, reactions, sessionState, viewControl }: { access?: Readonly<SessionAccess>; selfId?: string; embedded?: boolean; reactions?: readonly ReactionEvent[]; sessionState?: SessionState; viewControl?: ViewControl }) {
  const [localPanel, setLocalPanel] = useState<'chat' | 'participants'>();
  const panel = viewControl ? viewControl.view?.sidePanel === 'CHAT' ? 'chat' : viewControl.view?.sidePanel === 'PARTICIPANTS' ? 'participants' : undefined : localPanel;
  const setPanel = useCallback((value: 'chat' | 'participants' | undefined) => {
    if (viewControl) { if (!viewControl.disabled && !viewControl.view?.pictureInPicture) void viewControl.change({ sidePanel: value === 'chat' ? 'CHAT' : value === 'participants' ? 'PARTICIPANTS' : null }); }
    else setLocalPanel(value);
  }, [viewControl]);
  const changeChat = useCallback((open: boolean) => setPanel(open ? 'chat' : undefined), [setPanel]);
  const changeParticipants = useCallback((open: boolean) => setPanel(open ? 'participants' : undefined), [setPanel]);
  const openChat = useCallback(() => setPanel('chat'), [setPanel]), openParticipants = useCallback(() => setPanel('participants'), [setPanel]);
  return <>{access && <ContentSharing access={access} state={sessionState} presenter={viewControl?.view?.layout === 'PRESENTER'} />}<ReactionPanel access={access} reactions={reactions} /><ParticipantsPanel access={access} selfId={selfId} embedded={embedded} controlledOpen={panel === 'participants'} onOpenChange={changeParticipants} onChat={openChat} /><ChatPanel access={access} selfId={selfId} open={panel === 'chat'} onOpenChange={changeChat} onParticipants={openParticipants} /></>;
}
export function SessionPanels(props: { access?: Readonly<SessionAccess>; selfId?: string; embedded?: boolean; reactions?: readonly ReactionEvent[]; sessionState?: SessionState; viewControl?: ViewControl }) {
  // A credential/scope change unmounts all draft, intent and conversation state.
  return <ScopedPanels key={props.access ? `${props.access.sessionId}:${props.access.accessToken}` : 'no-access'} {...props} />;
}
