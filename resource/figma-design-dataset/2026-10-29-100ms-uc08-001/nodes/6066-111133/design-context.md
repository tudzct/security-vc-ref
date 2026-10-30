const imgIcon = "../../assets/361b2362fedca038aa04d3d7c8a2e21897f4b89856425d8649b4690d7769ddea.svg";

export default function TopBarDesktop() {
  return (
    <div className="bg-[var(--background\/dim,black)] content-stretch flex items-center justify-between p-[var(--spacing\/5,24px)] relative size-full" data-node-id="6066:111133" data-name="Top Bar/Desktop">
      <div className="content-stretch flex gap-[var(--spacing\/5,24px)] items-center relative shrink-0" data-node-id="I6066:111133;6012:265620" data-name="Left Controls">
        <div className="content-stretch flex items-center relative shrink-0" data-node-id="I6066:111133;6012:265621" data-name="Logo / Generic">
          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="I6066:111133;6012:265621;6012:265665">
            <div className="bg-[var(--primary\/bright,#538dff)] col-1 h-[32px] ml-[14.44px] mt-0 relative row-1 w-[3.122px]" data-node-id="I6066:111133;6012:265621;6012:265688" />
            <div className="col-1 flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-1 w-[18.704px]" data-node-id="I6066:111133;6012:265621;6012:265689">
              <div className="flex-none rotate-30">
                <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
              </div>
            </div>
            <div className="col-1 flex h-[3.122px] items-center justify-center ml-0 mt-[14.44px] relative row-1 w-[32px]" data-node-id="I6066:111133;6012:265621;6012:265690">
              <div className="flex-none rotate-90">
                <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
              </div>
            </div>
            <div className="col-1 flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-1 w-[29.274px]" data-node-id="I6066:111133;6012:265621;6012:265691">
              <div className="flex-none rotate-120">
                <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
              </div>
            </div>
            <div className="col-1 flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-1 w-[18.704px]" data-node-id="I6066:111133;6012:265621;6012:265692">
              <div className="flex-none rotate-150">
                <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
              </div>
            </div>
            <div className="col-1 flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-1 w-[29.274px]" data-node-id="I6066:111133;6012:265621;6012:265693">
              <div className="flex-none rotate-60">
                <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6066:111133;6064:79499" data-name="Action Button/Desktop">
        <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6066:111133;6064:79499;6012:268516" data-name="Icon Button">
          <div className="relative shrink-0 size-[32px]" data-node-id="I6066:111133;6064:79499;6012:268517" data-name="Icon">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
          </div>
          <div className="content-stretch flex items-start px-[8px] relative shrink-0" data-node-id="I6066:111133;6064:79499;6012:268518" data-name="Text Box">
            <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6066:111133;6064:79499;6012:268519">
              REC
            </p>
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

These styles are contained in the design: Desktop/Button-Semibold-16px: Font(family: "Inter", style: Semi Bold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0.5).

Component descriptions: The following components have usage descriptions or documentation links defined in Figma. These descriptions provide important context about the intended usage, best practices, and any constraints for each component. Follow these guidelines when implementing or using these components.

## Top Bar/Desktop
**Node ID:** 6012:265477

Used in the top of the screen with controls and information about the stream.

## Action Button/Desktop
**Node ID:** 6012:268514

To be used in control bars and pre-join flows.

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
