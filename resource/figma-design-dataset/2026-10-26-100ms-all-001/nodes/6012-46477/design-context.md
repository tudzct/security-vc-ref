const imgImage = "../../assets/03a550ba62c133ddbdb44d6ae9741096210236c9457a4f31209a93884834fe63.png";
const imgImage1 = "../../assets/554bb3fda9e81717c1807d54ac805371ab1f9bc25bb05b192d00575acb4b8ebb.png";
const imgImage2 = "../../assets/3ae84b2f7f046c243ad265b99317aa71fe85251a026ba663a7ab00ad17095660.png";
const imgIconLeft = "../../assets/84304ed4ce2ce72b19f5405dc7cc356fac7729cd16c05e5e72c9bc20d01da921.svg";
const imgOutlineChevronLeft = "../../assets/8bdb98583c332df47dbb0a087e40509db7be5cee812d47e3b6a8987e0bface48.svg";

export default function PreviewQrCode() {
  return (
    <div className="bg-[var(--background\/dim,black)] relative size-full" data-node-id="6012:46477" data-name="Preview - QR Code">
      <div className="absolute content-stretch flex h-[756px] items-center justify-center left-0 p-[10px] rounded-[8px] top-0 w-[390px]" data-node-id="6012:46478" data-name="Image">
        <div aria-hidden className="absolute inset-0 pointer-events-none rounded-[8px]">
          <img alt="" className="absolute max-w-none object-cover rounded-[8px] size-full" src={imgImage} />
          <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] inset-0 rounded-[8px]" />
        </div>
        <div className="border-4 border-[var(--primary\/default,#2572ed)] border-dashed relative rounded-[8px] shrink-0 size-[280px]" data-node-id="6012:46479">
          <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[8px]">
            <img alt="" className="absolute h-[267.62%] left-[-50.36%] max-w-none top-[-83.81%] w-[200.71%]" src={imgImage} />
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex flex-col items-center left-[128px] pb-[8px] top-[839px]" data-node-id="6012:46480" data-name="Home">
        <div className="bg-white h-[5px] relative rounded-[100px] shrink-0 w-[134px]" data-node-id="6012:46481" data-name="Home Indicator" />
      </div>
      <div className="absolute bg-gradient-to-b from-[41.667%] from-black h-[138px] left-0 to-[rgba(0,0,0,0)] top-0 w-[393px]" data-node-id="6012:46482" />
      <div className="absolute bg-[var(--background\/dim,black)] content-stretch flex flex-col gap-[var(--$1,8px)] items-start justify-center left-[1.5px] overflow-clip top-0 w-[390px]" data-node-id="6012:46483" data-name="Top Bar/Mobile">
        <div className="h-[47px] relative shrink-0 w-[390px]" data-node-id="I6012:46483;6012:265865" data-name="image 1">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
        </div>
      </div>
      <div className="-translate-x-1/2 absolute bg-[var(--background\/default,#0b0e15)] bottom-0 content-stretch flex flex-col gap-[var(--$2,16px)] items-center left-[calc(50%+0.5px)] pb-[var(--spacing\/4,32px)] pt-[var(--$2,16px)] px-[var(--$2,16px)] rounded-tl-[16px] rounded-tr-[16px] w-[390px]" data-node-id="6012:46484" data-name="Preview Bottom Bar">
        <div className="absolute bottom-0 h-[13px] left-[128px] w-[134px]" data-node-id="6012:46485" data-name="image 2">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage2} />
        </div>
        <div className="border border-[var(--secondary\/default,#444954)] border-solid content-stretch flex h-[48px] items-center justify-center px-[var(--spacing\/4,16px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0 w-full" data-node-id="6012:46487" data-name="Button">
          <div className="relative shrink-0 size-[24px]" data-node-id="I6012:46487;6012:269053" data-name="Icon/Left">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconLeft} />
          </div>
          <div className="content-stretch flex gap-[var(--$2,8px)] items-start px-[var(--$2,8px)] relative shrink-0" data-node-id="I6012:46487;6012:269054" data-name="Text">
            <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6012:46487;6012:269055">
              Join with link or code Instead
            </p>
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex flex-col items-center left-[8px] top-[57px] w-[377px]" data-node-id="6012:46488">
        <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.15px] whitespace-nowrap" data-node-id="6012:46489">
          Scan QR Code
        </p>
      </div>
      <button className="absolute content-stretch cursor-pointer flex items-start left-[16px] top-[49px]" data-node-id="6012:46490" data-name="Action Icon/Mweb">
        <div className="bg-[var(--surface\/default,#191b23)] content-stretch flex items-start p-[8px] relative rounded-[40px] shrink-0" data-node-id="I6012:46490;1616:104627" data-name="Button">
          <div className="relative shrink-0 size-[24px]" data-node-id="I6012:46490;1616:104628" data-name="Chevron/Left">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineChevronLeft} />
          </div>
        </div>
      </button>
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

These styles are contained in the design: Background/GradientDark: , Desktop/Button-Semibold-16px: Font(family: "Inter", style: Semi Bold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0.5), Desktop/Subtitle 1-Semibold-16px: Font(family: "Inter", style: Semi Bold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0.15000000596046448).

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
