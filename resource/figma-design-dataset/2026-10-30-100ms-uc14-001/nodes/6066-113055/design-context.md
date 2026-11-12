type ScreenHeaderProps = {
  className?: string;
  description?: string;
  showDescription?: boolean;
  title?: string;
};

function ScreenHeader({ className, description = "Screen Description comes in here", showDescription = true, title = "Screen Title" }: ScreenHeaderProps) {
  return (
    <div className={className || "border-[#eff0fa] border-l-2 border-solid content-stretch flex flex-col items-start pl-[24px] relative w-[390px]"} data-node-id="6012:42466" data-name="Screen Header">
      <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic relative shrink-0 w-full" data-node-id="6012:42461" data-name="Unit">
        <p className="font-['Inter:Semi_Bold'] font-semibold leading-[32px] relative shrink-0 text-[#eff0fa] text-[24px] w-full" data-node-id="6012:42462">
          {title}
        </p>
        {showDescription && (
          <p className="font-['Inter:Regular'] font-normal leading-[24px] relative shrink-0 text-[#c5c6d0] text-[16px] tracking-[0.5px] w-full" data-node-id="6012:42463">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

export default function ScreenHeader1() {
  return (
    <ScreenHeader
      className="border-[#eff0fa] border-l-2 border-solid content-stretch flex flex-col items-start pl-[24px] relative size-full"
      description="How to pin or sportlight a tile to give them more prominence.
Pinning a tile only applies for local peer.
Spotlighting appears for everyone."
      title="Pinned/Spotlighted Tile"
    />
  );
}

SUPER CRITICAL: The generated React+Tailwind code MUST be converted to match the target project's technology stack and styling system.
1. Analyze the target codebase to identify: technology stack, styling approach, component patterns, and design tokens
2. Convert React syntax to the target framework/library
3. Transform all Tailwind classes to the target styling system while preserving exact visual design
4. Follow the project's existing patterns and conventions
DO NOT install any Tailwind as a dependency unless the user instructs you to do so.


Node ids have been added to the code as data attributes, e.g. `data-node-id="1:2"`.

These styles are contained in the design: Desktop/Heading 5-Semibold-24px: Font(family: "Inter", style: Semi Bold, size: 24, weight: 600, lineHeight: 32, letterSpacing: 0), Desktop/Body 1-Regular-16px: Font(family: "Inter", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0.5).

The generated code contains image and SVG URL constants, e.g. const image = '[illustrative-temporary-asset-example]'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
