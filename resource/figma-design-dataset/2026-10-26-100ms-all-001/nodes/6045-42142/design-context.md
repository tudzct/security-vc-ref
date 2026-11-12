type EmojiReactionProps = {
  className?: string;
  emoji?: string;
  state?: "Default" | "Hover";
};

function EmojiReaction({ className, emoji = "👍", state = "Default" }: EmojiReactionProps) {
  const isHover = state === "Hover";
  return (
    <div className={className || `content-stretch flex gap-[var(--$2,8px)] items-center justify-center p-[var(--$2,8px)] relative size-[48px] ${isHover ? String.raw`bg-[var(--surface\/brighter,#2e3038)] rounded-[var(--radius\/1,8px)]` : ""}`} id={isHover ? "node-6012_274085" : "node-6012_274083"}>
      {state === "Default" && (
        <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[32px] not-italic relative shrink-0 text-[30px] text-[color:var(--base\/white,white)] text-center whitespace-nowrap" data-node-id="6012:274084">
          {emoji}
        </p>
      )}
      {isHover && (
        <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[32px] not-italic relative shrink-0 text-[32px] text-[color:var(--base\/white,white)] text-center whitespace-nowrap" data-node-id="6012:274086">
          {emoji}
        </p>
      )}
    </div>
  );
}

export default function Base() {
  return (
    <div className="bg-[#131313] content-stretch flex flex-col items-start relative size-full" data-node-id="6045:42142" data-name="_Base">
      <div className="bg-[#131313] border-b-4 border-black border-solid content-stretch flex flex-col gap-[16px] items-start p-[64px] relative shrink-0 w-full" data-node-id="6045:42143" data-name="Figma File Header">
        <div className="[word-break:break-word] flex flex-col font-['Inter:Semi_Bold'] font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[20px] text-[rgba(255,255,255,0.6)] tracking-[1.6px] uppercase whitespace-nowrap" data-node-id="I6045:42143;4703:103125">
          <p className="leading-[1.2]">Components</p>
        </div>
        <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="I6045:42143;4703:103126" data-name="Heading and supporting text">
          <div className="content-stretch flex gap-[24px] items-center relative shrink-0 w-full" data-node-id="I6045:42143;4703:103127" data-name="Heading">
            <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[72px] not-italic relative shrink-0 text-[56px] text-[rgba(255,255,255,0.9)] tracking-[-1.12px] whitespace-nowrap" data-node-id="I6045:42143;4703:103128">
              _Base
            </p>
          </div>
          <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[30px] not-italic relative shrink-0 text-[20px] text-[rgba(255,255,255,0.4)] w-full" data-node-id="I6045:42143;4703:103131">
            Quickly make changes to the main published components to the right
          </p>
        </div>
      </div>
      <div className="h-[240px] relative shrink-0 w-[624px]" data-node-id="6045:42144" data-name="Unit" />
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

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
