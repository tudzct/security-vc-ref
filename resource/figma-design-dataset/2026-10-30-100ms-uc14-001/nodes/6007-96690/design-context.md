const imgImage = "../../assets/1dccfae1bd01415e6983c05dbc21125d7dcfe0782262c4d215a045bf35b62c42.png";
const imgIcon = "../../assets/d6d9baa56be79f75830ce5c4cfc6d15e42f2486438b66d07bb7249b7f3de0e9f.svg";
const imgIconMic = "../../assets/bd620687d8b4914ded32460775e33f30542fc49df9d22ef0b0bfe68702cbae1c.svg";

export default function FullScreen() {
  return (
    <div className="bg-[var(--background\/dim,black)] relative size-full" data-node-id="6007:96690" data-name="Full Screen">
      <div className="absolute bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col gap-[var(--$2,8px)] h-[982px] items-center left-0 overflow-clip rounded-[var(--radius\/2,16px)] top-0 w-[1512px]" data-node-id="6007:96691" data-name="Screenshare Tile/Desktop">
        <div className="flex-[1_0_0] min-h-px relative rounded-[16px] w-full" data-node-id="I6007:96691;6015:1294449" data-name="Image">
          <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none rounded-[16px] size-full" src={imgImage} />
        </div>
        <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[6px] items-center justify-center left-[9px] px-[8px] py-[4px] rounded-[8px]" data-node-id="I6007:96691;6015:1294450" data-name="Name">
          <div className="relative shrink-0 size-[20px]" data-node-id="I6007:96691;6015:1294451" data-name="Icon">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
          </div>
          <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96691;6015:1294452">
            Karen A is sharing their screen
          </p>
        </div>
        <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] content-stretch flex items-center justify-center px-[8px] py-[4px] right-[8px] rounded-[8px] size-[40px] top-[8px]" data-node-id="I6007:96691;6015:1294453" data-name="Container/Full">
          <div className="relative shrink-0 size-[24px]" data-node-id="I6007:96691;6015:1294454" data-name="Icon/Mic">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
          </div>
        </div>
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

These styles are contained in the design: Desktop/Body 2-Regular-14px: Font(family: "Inter", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0.25).

Component descriptions: The following components have usage descriptions or documentation links defined in Figma. These descriptions provide important context about the intended usage, best practices, and any constraints for each component. Follow these guidelines when implementing or using these components.

## Screenshare Tile/Desktop
**Node ID:** 6015:1294447

Used when a user turns screenshare on

The generated code contains image and SVG URL constants, e.g. const image = '[illustrative-temporary-asset-example]'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
