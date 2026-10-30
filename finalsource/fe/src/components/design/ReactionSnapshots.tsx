import { EmojiChoices } from '../reactions/ReactionPanel';
import '../reactions/reactions.css';
function SpecHeader({ base = false }: { base?: boolean }) {
  return <header className="emoji-spec-header" data-name="Figma File Header" style={{ height: base ? 308 : 296 }}>
    <small>Components</small><div data-name="Heading and supporting text"><div data-name="Heading"><h1>{base ? '_Base' : 'Emoji Reactions'}</h1></div><p style={base ? { lineHeight: '30px' } : undefined}>{base ? 'Quickly make changes to the main published components to the right' : 'Helps to send emoji reactions live within the session'}</p></div>
  </header>;
}
export function ReactionSnapshot6045_42131() {
  return <div className="emoji-spec" data-node-id="6045:42131" data-name="Emoji Reactions" style={{ width: 558, height: 596 }}><SpecHeader /><div className="emoji-spec-unit" data-node-id="6045:42111" data-name="Unit" style={{ height: 300 }}><EmojiChoices reference /></div></div>;
}
export function ReactionSnapshot6045_42142() {
  return <div className="emoji-spec" data-node-id="6045:42142" data-name="_Base" style={{ width: 624, height: 548 }}><SpecHeader base /><div className="emoji-spec-unit" data-node-id="6045:42144" data-name="Unit" style={{ height: 240 }}><div className="emoji-base-states" data-node-id="6012:274082" data-name="_Emoji Reaction"><div className="emoji-choice" data-node-id="6012:274083">👍</div><div className="emoji-choice" data-hover="true" data-node-id="6012:274085">👍</div></div></div></div>;
}
