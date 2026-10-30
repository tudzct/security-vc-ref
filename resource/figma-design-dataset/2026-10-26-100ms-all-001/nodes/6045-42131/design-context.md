type EmojiReactionProps = {
  className?: string;
  emoji?: string;
  state?: "Default";
};

function EmojiReaction({ className, emoji = "👍", state = "Default" }: EmojiReactionProps) {
  return (
    <div className={className || "content-stretch flex gap-[var(--$2,8px)] items-center justify-center p-[var(--$2,8px)] relative size-[48px]"} data-node-id="6012:274083">
      <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[32px] not-italic relative shrink-0 text-[30px] text-[color:var(--base\/white,white)] text-center whitespace-nowrap" data-node-id="6012:274084">
        {emoji}
      </p>
    </div>
  );
}

function EmojiReactionsModal({ className }: { className?: string }) {
  return (
    <div className={className || "bg-[var(--surface\\/dim,#11131a)] content-stretch flex gap-[var(--spacing\\/4,16px)] items-center px-[var(--spacing\\/5,24px)] py-[var(--spacing\\/4,16px)] relative rounded-[var(--radius\\/2,16px)] w-[340px]"} data-node-id="6012:274181" data-name="Emoji Reactions Modal">
      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[var(--spacing\/4,16px)] items-center justify-center min-w-px relative" data-node-id="6012:274145">
        <div className="content-stretch flex items-center justify-between relative shrink-0 w-full" data-node-id="6012:274146">
          <EmojiReaction className="content-stretch flex gap-[var(--$2,8px)] items-center justify-center p-[var(--$2,8px)] relative shrink-0 size-[48px]" emoji="👌" />
          <EmojiReaction className="content-stretch flex gap-[var(--$2,8px)] items-center justify-center p-[var(--$2,8px)] relative shrink-0 size-[48px]" emoji="🤯" />
          <EmojiReaction className="content-stretch flex gap-[var(--$2,8px)] items-center justify-center p-[var(--$2,8px)] relative shrink-0 size-[48px]" emoji="👏" />
          <EmojiReaction className="content-stretch flex gap-[var(--$2,8px)] items-center justify-center p-[var(--$2,8px)] relative shrink-0 size-[48px]" emoji="🔥" />
        </div>
        <div className="content-stretch flex items-center justify-between relative shrink-0 w-full" data-node-id="6012:274151">
          <EmojiReaction className="content-stretch flex gap-[var(--$2,8px)] items-center justify-center p-[var(--$2,8px)] relative shrink-0 size-[48px]" emoji="🎉" />
          <EmojiReaction className="content-stretch flex gap-[var(--$2,8px)] items-center justify-center p-[var(--$2,8px)] relative shrink-0 size-[48px]" emoji="😍" />
          <EmojiReaction className="content-stretch flex gap-[var(--$2,8px)] items-center justify-center p-[var(--$2,8px)] relative shrink-0 size-[48px]" emoji="😂" />
          <EmojiReaction className="content-stretch flex gap-[var(--$2,8px)] items-center justify-center p-[var(--$2,8px)] relative shrink-0 size-[48px]" emoji="😮" />
        </div>
      </div>
    </div>
  );
}

export default function EmojiReactions() {
  return (
    <div className="content-stretch flex flex-col items-start relative size-full" data-node-id="6045:42131" data-name="Emoji Reactions">
      <div className="bg-[#131313] border-b-4 border-black border-solid content-stretch flex flex-col gap-[16px] items-start p-[64px] relative shrink-0 w-full" data-node-id="6045:42104" data-name="Figma File Header">
        <div className="[word-break:break-word] flex flex-col font-['Inter:Semi_Bold'] font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[20px] text-[rgba(255,255,255,0.6)] tracking-[1.6px] uppercase whitespace-nowrap" data-node-id="I6045:42104;4703:103125">
          <p className="leading-[1.2]">COMPONENTS</p>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="I6045:42104;4703:103126" data-name="Heading and supporting text">
          <div className="content-stretch flex gap-[24px] items-center relative shrink-0 w-full" data-node-id="I6045:42104;4703:103127" data-name="Heading">
            <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[72px] not-italic relative shrink-0 text-[56px] text-[rgba(255,255,255,0.9)] tracking-[-1.12px] whitespace-nowrap" data-node-id="I6045:42104;4703:103128">
              Emoji Reactions
            </p>
          </div>
          <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[1.2] not-italic relative shrink-0 text-[20px] text-[rgba(255,255,255,0.4)] w-full" data-node-id="I6045:42104;4703:103131">
            Helps to send emoji reactions live within the session
          </p>
        </div>
      </div>
      <div className="bg-[#131313] h-[300px] relative shrink-0 w-[558px]" data-node-id="6045:42111" data-name="Unit">
        <EmojiReactionsModal className="absolute bg-[var(--surface\/dim,#11131a)] content-stretch flex gap-[var(--spacing\/4,16px)] items-center left-[109px] px-[var(--spacing\/5,24px)] py-[var(--spacing\/4,16px)] rounded-[var(--radius\/2,16px)] top-[78px] w-[340px]" />
      </div>
    </div>
  );
}

SUPER CRITICAL: The generated React+Tailwind code MUST be converted to match the target project's technology stack and styling system.
1. Analyze the target codebase to identify: technology stack, styling approach, component patterns, and design tokens
2. Convert React syntax to the target framework/library
3. Transform all Tailwind classes to the target styling system while preserving exact visual design
4. Follow the project's existing patterns and conventions
DO NOT install any Tailwind as a dependency unless the user instructs you to do so.


Node ids have been added to the code as data attributes, e.g. `data-node-id="1:2"`.

Component descriptions: The following components have usage descriptions or documentation links defined in Figma. These descriptions provide important context about the intended usage, best practices, and any constraints for each component. Follow these guidelines when implementing or using these components.

## Emoji Reactions Modal
**Node ID:** 6012:274181

Modal used to show emojis, raise hand and BRB. Opens when emoji or raise hand button is clicked.

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
