const imgOutlineChevronLeft = "../../assets/8bdb98583c332df47dbb0a087e40509db7be5cee812d47e3b6a8987e0bface48.svg";
const imgOutlineLockLockOff = "../../assets/0c165fd4b8c25b696decb2e7a28eebf7efe82f48e73e9c9d0a05bc48f30f1992.svg";

export default function Permission() {
  return (
    <div className="bg-[var(--background\/dim,black)] content-stretch flex flex-col gap-[16px] items-center justify-end pb-[32px] pt-[24px] px-[8px] relative size-full" data-node-id="6012:46554" data-name="Permission">
      <button className="absolute content-stretch cursor-pointer flex items-start left-[16px] top-[16px]" data-node-id="6012:46555" data-name="Action Icon/Mweb">
        <div className="bg-[var(--surface\/default,#191b23)] content-stretch flex items-start p-[8px] relative rounded-[40px] shrink-0" data-node-id="I6012:46555;1616:104627" data-name="Button">
          <div className="relative shrink-0 size-[24px]" data-node-id="I6012:46555;1616:104628" data-name="Chevron/Left">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineChevronLeft} />
          </div>
        </div>
      </button>
      <div className="-translate-x-1/2 -translate-y-1/2 absolute content-stretch flex flex-col gap-[16px] items-center left-1/2 top-1/2 w-[342px]" data-node-id="6012:46556" data-name="Unit">
        <div className="bg-[var(--surface\/default,#191b23)] content-stretch flex items-center justify-center relative rounded-[100px] shrink-0 size-[80px]" data-node-id="6012:46557">
          <div className="relative shrink-0 size-[56px]" data-node-id="6012:46558" data-name="Outline/Lock/Lock Off">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineLockLockOff} />
          </div>
        </div>
        <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-center not-italic relative shrink-0 text-center" data-node-id="6012:46559">
          <p className="font-['Inter:Semi_Bold'] font-semibold leading-[32px] relative shrink-0 text-[24px] text-[color:var(--on-surface\/high,#eff0fa)] w-[312px]" data-node-id="6012:46560">
            Enable permissions
          </p>
          <p className="font-['Inter:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[0.25px] w-[342px]" data-node-id="6012:46561">
            Just a few things before you join
          </p>
        </div>
      </div>
      <div className="content-stretch flex flex-col items-center relative shrink-0" data-node-id="6012:46562">
        <div className="bg-[var(--primary\/default,#2572ed)] content-stretch flex h-[48px] items-center justify-center px-[var(--spacing\/4,16px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0 w-[342px]" data-node-id="6012:46563" data-name="Button">
          <div className="content-stretch flex gap-[var(--$2,8px)] items-start px-[var(--$2,8px)] relative shrink-0" data-node-id="I6012:46563;6012:268742" data-name="Text">
            <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-primary\/high,white)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6012:46563;6012:268743">
              Grant Permissions
            </p>
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex flex-col items-center left-[128px] pb-[8px] top-[839px]" data-node-id="6012:46564" data-name="Home">
        <div className="bg-white h-[5px] relative rounded-[100px] shrink-0 w-[134px]" data-node-id="6012:46565" data-name="Home Indicator" />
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

These styles are contained in the design: Desktop/Heading 5-Semibold-24px: Font(family: "Inter", style: Semi Bold, size: 24, weight: 600, lineHeight: 32, letterSpacing: 0), Desktop/Body 2-Regular-14px: Font(family: "Inter", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0.25), Desktop/Button-Semibold-16px: Font(family: "Inter", style: Semi Bold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0.5).

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
