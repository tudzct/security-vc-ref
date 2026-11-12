const imgImage = "../../assets/02b0198920857a8efc35bf6459d4896d3c5f9efce48f5a5196ba1ecd1ddf4ee7.png";
const imgImage2 = "../../assets/3ae84b2f7f046c243ad265b99317aa71fe85251a026ba663a7ab00ad17095660.png";
const imgIconMic = "../../assets/ca0d9f4c4b19c9bbd06990fb433756944bb7dfd19353f3bfc5deb2741b67fa99.svg";

export default function UiHidden() {
  return (
    <div className="bg-[var(--background\/dim,black)] relative size-full" data-node-id="6012:53550" data-name="UI Hidden">
      <div className="absolute bg-[var(--background\/dim,black)] content-stretch flex flex-col h-[852px] items-center justify-center left-0 top-0 w-[393px]" data-node-id="6012:53551" data-name="Call Screen">
        <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col items-start min-h-px overflow-clip relative rounded-[var(--radius\/2,16px)] w-full" data-node-id="6012:53553" data-name="Video Tile">
          <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6012:53553;6013:280836" data-name="Aspect Ratio">
            <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6012:53553;6013:280836;6013:435024">
              <div className="flex-none rotate-[-34.23deg] w-full">
                <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
              </div>
            </div>
          </div>
          <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6012:53553;6013:280837" data-name="Avatar">
            <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:53553;6013:280837;6013:280887">
              KA
            </p>
          </div>
          <div className="absolute inset-0" data-node-id="I6012:53553;6013:280838" data-name="Image">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
          </div>
          <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6012:53553;6013:280839" data-name="Name Tag">
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6012:53553;6013:280839;6013:280819" data-name="Unit">
              <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:53553;6013:280839;6013:280820">
                Karen A (You)
              </p>
            </div>
          </div>
          <div className="absolute bg-[var(--secondary\/dim,#293042)] content-stretch flex items-center justify-center p-[8px] right-[8px] rounded-[20px] size-[32px] top-[8px]" data-node-id="I6012:53553;6013:280840" data-name="Container/Mic">
            <div className="relative shrink-0 size-[16px]" data-node-id="I6012:53553;6013:280841" data-name="Icon/Mic">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 content-stretch flex flex-col gap-[var(--$2,16px)] h-[113px] items-center left-[1.5px] pb-[var(--spacing\/4,32px)] pt-[var(--$2,16px)] px-[var(--$2,16px)] w-[390px]" data-node-id="6012:53555" data-name="Bottom Bar/Mobile">
        <div className="absolute bottom-0 h-[13px] left-[129px] w-[134px]" data-node-id="I6012:53555;6012:265702" data-name="image 2">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage2} />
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

These styles are contained in the design: Desktop/Heading 4-Semibold-34px: Font(family: "Inter", style: Semi Bold, size: 34, weight: 600, lineHeight: 40, letterSpacing: 0.25), Desktop/Body 2-Regular-14px: Font(family: "Inter", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0.25).

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
