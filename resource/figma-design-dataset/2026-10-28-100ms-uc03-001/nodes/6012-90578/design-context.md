const imgImage = "../../assets/02b0198920857a8efc35bf6459d4896d3c5f9efce48f5a5196ba1ecd1ddf4ee7.png";
const imgImage1 = "../../assets/554bb3fda9e81717c1807d54ac805371ab1f9bc25bb05b192d00575acb4b8ebb.png";
const imgImage2 = "../../assets/3ae84b2f7f046c243ad265b99317aa71fe85251a026ba663a7ab00ad17095660.png";

export default function UiHidden() {
  return (
    <a className="bg-[var(--background\/dim,black)] block cursor-pointer relative size-full" data-node-id="6012:90578" data-name="UI Hidden">
      <div className="absolute bg-[var(--background\/dim,black)] content-stretch flex flex-col h-[852px] items-center justify-center left-0 top-0 w-[393px]" data-node-id="6012:90579" data-name="Call Screen">
        <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col items-start min-h-px overflow-clip relative rounded-[var(--radius\/2,16px)] w-full" data-node-id="6012:90581" data-name="Video Tile">
          <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6012:90581;6013:280836" data-name="Aspect Ratio">
            <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6012:90581;6013:280836;6013:435024">
              <div className="flex-none rotate-[-34.23deg] w-full">
                <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
              </div>
            </div>
          </div>
          <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6012:90581;6013:280837" data-name="Avatar">
            <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:90581;6013:280837;6013:280887">
              KA
            </p>
          </div>
          <div className="absolute inset-0" data-node-id="I6012:90581;6013:280838" data-name="Image">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img alt="" className="absolute h-[108.37%] left-[-7.38%] max-w-none top-[-4.19%] w-[114.76%]" src={imgImage} />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex flex-col gap-[var(--$1,8px)] items-start justify-center left-0 overflow-clip top-0 w-[393px]" data-node-id="6012:90583" data-name="Top Bar/Mobile">
        <div className="h-[47px] relative shrink-0 w-[390px]" data-node-id="I6012:90583;6012:265839" data-name="image 1">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
        </div>
      </div>
      <div className="absolute bottom-0 content-stretch flex flex-col gap-[var(--$2,16px)] h-[113px] items-center left-[1.5px] pb-[var(--spacing\/4,32px)] pt-[var(--$2,16px)] px-[var(--$2,16px)] w-[390px]" data-node-id="6012:90584" data-name="Bottom Bar/Mobile">
        <div className="absolute bottom-0 h-[13px] left-[129px] w-[134px]" data-node-id="I6012:90584;6012:265702" data-name="image 2">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage2} />
        </div>
      </div>
    </a>
  );
}

SUPER CRITICAL: The generated React+Tailwind code MUST be converted to match the target project's technology stack and styling system.
1. Analyze the target codebase to identify: technology stack, styling approach, component patterns, and design tokens
2. Convert React syntax to the target framework/library
3. Transform all Tailwind classes to the target styling system while preserving exact visual design
4. Follow the project's existing patterns and conventions
DO NOT install any Tailwind as a dependency unless the user instructs you to do so.


Node ids have been added to the code as data attributes, e.g. `data-node-id="1:2"`.

These styles are contained in the design: Desktop/Heading 4-Semibold-34px: Font(family: "Inter", style: Semi Bold, size: 34, weight: 600, lineHeight: 40, letterSpacing: 0.25).

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
