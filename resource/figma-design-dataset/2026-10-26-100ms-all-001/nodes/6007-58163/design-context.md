const imgColouredIconsHand = "../../assets/2c1f6b1f83266ca03d71acb3e11a23912bb14e5c85722bc30d6b0e1125ef3977.svg";
const imgIconLeft = "../../assets/e770a6db0e6d068c9b39af50a0f8131368a615d4186509b879f63c37fb1421d9.svg";

export default function Left() {
  return (
    <div className="bg-[var(--background\/dim,black)] relative size-full" data-node-id="6007:58163" data-name="Left">
      <div className="absolute content-stretch flex flex-col gap-[var(--spacing\/8,48px)] items-center left-[585px] top-[351px]" data-node-id="6007:58164" data-name="Post-Leave Message/Desktop">
        <div className="content-stretch flex flex-col gap-[var(--spacing\/5,24px)] items-center relative shrink-0" data-node-id="I6007:58164;6016:3616908" data-name="Unit">
          <div className="relative shrink-0 size-[80px]" data-node-id="I6007:58164;6016:3682746" data-name="Coloured Icons/Hand">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgColouredIconsHand} />
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-col gap-[var(--spacing\/4,16px)] items-center not-italic relative shrink-0 text-center w-[342px]" data-node-id="I6007:58164;6016:3616910" data-name="Unit">
            <p className="font-['Inter:Semi_Bold'] font-semibold leading-[40px] relative shrink-0 text-[34px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:58164;6016:3616911">
              You left the meeting
            </p>
            <p className="font-['Inter:Regular'] font-normal leading-[24px] min-w-full relative shrink-0 text-[16px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[0.5px] w-[min-content]" data-node-id="I6007:58164;6016:3616912">
              Have a nice day!
            </p>
          </div>
        </div>
        <div className="content-stretch flex gap-[var(--spacing\/4,16px)] items-center relative shrink-0" data-node-id="I6007:58164;6016:3616913" data-name="Unit">
          <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:58164;6016:3616914">
            Left by mistake?
          </p>
          <div className="bg-[var(--primary\/default,#2572ed)] content-stretch flex h-[48px] items-center justify-center px-[var(--spacing\/4,16px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6007:58164;6016:3616915" data-name="Button">
            <div className="relative shrink-0 size-[24px]" data-node-id="I6007:58164;6016:3616915;6012:268741" data-name="Icon/Left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconLeft} />
            </div>
            <div className="content-stretch flex gap-[var(--$2,8px)] items-start px-[var(--$2,8px)] relative shrink-0" data-node-id="I6007:58164;6016:3616915;6012:268742" data-name="Text">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-primary\/high,white)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:58164;6016:3616915;6012:268743">
                Rejoin
              </p>
            </div>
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

These styles are contained in the design: Desktop/Heading 4-Semibold-34px: Font(family: "Inter", style: Semi Bold, size: 34, weight: 600, lineHeight: 40, letterSpacing: 0.25), Desktop/Body 1-Regular-16px: Font(family: "Inter", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0.5), Desktop/Button-Semibold-16px: Font(family: "Inter", style: Semi Bold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0.5).

Component descriptions: The following components have usage descriptions or documentation links defined in Figma. These descriptions provide important context about the intended usage, best practices, and any constraints for each component. Follow these guidelines when implementing or using these components.

## Post-Leave Message/Desktop
**Node ID:** 6016:3616956

Shown after leaving the room. Used in post-leave screen.

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
