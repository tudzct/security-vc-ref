const imgImage1 = "../../assets/554bb3fda9e81717c1807d54ac805371ab1f9bc25bb05b192d00575acb4b8ebb.png";
const imgImage = "../../assets/5942182b00a73e4301cc141751a4c5995e4395439bb7e0863eb87e8d58e87a20.png";
const imgImage2 = "../../assets/3ae84b2f7f046c243ad265b99317aa71fe85251a026ba663a7ab00ad17095660.png";
const imgIcon = "../../assets/d6d9baa56be79f75830ce5c4cfc6d15e42f2486438b66d07bb7249b7f3de0e9f.svg";
const imgIconMic = "../../assets/bd620687d8b4914ded32460775e33f30542fc49df9d22ef0b0bfe68702cbae1c.svg";

export default function FullScreen() {
  return (
    <div className="bg-[var(--background\/dim,black)] relative size-full" data-node-id="6012:78241" data-name="Full Screen">
      <div className="absolute bg-[var(--background\/dim,black)] content-stretch flex flex-col h-[852px] items-center left-0 top-0 w-[393px]" data-node-id="6012:78242" data-name="Call Screen">
        <div className="bg-[var(--background\/dim,black)] content-stretch flex flex-col gap-[var(--$1,8px)] items-start justify-center overflow-clip relative shrink-0 w-[390px]" data-node-id="6012:78243" data-name="Top Bar/Mobile">
          <div className="h-[47px] relative shrink-0 w-[390px]" data-node-id="I6012:78243;6012:265865" data-name="image 1">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col items-center justify-center min-h-px relative w-full" data-node-id="6012:78244" data-name="Tiles">
          <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col gap-[var(--$2,8px)] items-center min-h-px overflow-clip relative rounded-[var(--radius\/2,16px)] w-full" data-node-id="6012:78245" data-name="Screenshare Tile/Desktop">
            <div className="flex-[1_0_0] min-h-px relative w-full" data-node-id="I6012:78245;6015:1294449" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgImage} />
            </div>
            <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[6px] items-center justify-center left-[9px] px-[8px] py-[4px] rounded-[8px]" data-node-id="I6012:78245;6015:1294450" data-name="Name">
              <div className="relative shrink-0 size-[20px]" data-node-id="I6012:78245;6015:1294451" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
              </div>
              <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:78245;6015:1294452">
                Mathew’s Screen
              </p>
            </div>
            <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] content-stretch flex items-center justify-center px-[8px] py-[4px] right-[8px] rounded-[8px] size-[40px] top-[8px]" data-node-id="I6012:78245;6015:1294453" data-name="Container/Full">
              <div className="relative shrink-0 size-[24px]" data-node-id="I6012:78245;6015:1294454" data-name="Icon/Mic">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[var(--$2,16px)] h-[19px] items-center pb-[var(--spacing\/4,32px)] pt-[var(--$2,16px)] px-[var(--$2,16px)] relative rounded-tl-[8px] rounded-tr-[8px] shrink-0 w-[390px]" data-node-id="6012:78246" data-name="Bottom Bar/Mobile">
          <div className="absolute bottom-0 h-[13px] left-[129px] w-[134px]" data-node-id="I6012:78246;6012:265726" data-name="image 2">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage2} />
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
