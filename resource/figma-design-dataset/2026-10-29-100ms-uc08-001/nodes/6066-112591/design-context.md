const imgImage1 = "../../assets/554bb3fda9e81717c1807d54ac805371ab1f9bc25bb05b192d00575acb4b8ebb.png";
const imgImage2 = "../../assets/3ae84b2f7f046c243ad265b99317aa71fe85251a026ba663a7ab00ad17095660.png";
const imgColouredIconsHand = "../../assets/5c35dda8699d09664a347bcb6d70de61e15f28c0f0267835431f33c99f762fc3.svg";
const imgIconLeft = "../../assets/e770a6db0e6d068c9b39af50a0f8131368a615d4186509b879f63c37fb1421d9.svg";
const imgOutlineClose = "../../assets/30b969ae1290c85262e98ef36972ae9caa982cac03685b5e642997a236681158.svg";

export default function Message() {
  return (
    <div className="bg-[var(--background\/dim,black)] relative size-full" data-node-id="6066:112591" data-name="Message">
      <div className="absolute bg-[var(--background\/dim,black)] content-stretch flex flex-col h-[852px] items-center justify-between left-0 top-0 w-[393px]" data-node-id="6066:112592" data-name="Call Screen">
        <div className="bg-[var(--background\/dim,black)] content-stretch flex flex-col gap-[var(--$1,8px)] items-start justify-center overflow-clip relative shrink-0 w-[390px]" data-node-id="6066:112593" data-name="Top Bar/Mobile">
          <div className="h-[47px] relative shrink-0 w-[390px]" data-node-id="I6066:112593;6012:265865" data-name="image 1">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[var(--$2,16px)] h-[88px] items-center pb-[var(--spacing\/4,32px)] pt-[var(--$2,16px)] px-[var(--$2,16px)] relative rounded-tl-[8px] rounded-tr-[8px] shrink-0 w-[393px]" data-node-id="6066:112594" data-name="Bottom Bar/Mobile">
          <div className="absolute bottom-0 h-[13px] left-[129px] w-[134px]" data-node-id="I6066:112594;6012:265726" data-name="image 2">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage2} />
          </div>
        </div>
      </div>
      <div className="-translate-y-1/2 absolute content-stretch flex flex-col gap-[var(--spacing\/8,48px)] items-center left-[24px] top-[calc(50%-4px)]" data-node-id="6066:112595" data-name="Post-Leave Message/Mweb">
        <div className="content-stretch flex flex-col gap-[var(--spacing\/4,16px)] items-center relative shrink-0" data-node-id="I6066:112595;6016:3616918" data-name="Unit">
          <div className="relative shrink-0 size-[64px]" data-node-id="I6066:112595;6016:3682754" data-name="Coloured Icons/Hand">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgColouredIconsHand} />
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-col gap-[var(--$1,4px)] items-center not-italic relative shrink-0 text-center w-[342px]" data-node-id="I6066:112595;6016:3616920" data-name="Unit">
            <p className="font-['Inter:Semi_Bold'] font-semibold leading-[32px] relative shrink-0 text-[24px] text-[color:var(--on-surface\/high,#eff0fa)] whitespace-nowrap" data-node-id="I6066:112595;6016:3616921">
              Session ended
            </p>
            <p className="font-['Inter:Regular'] font-normal leading-[24px] min-w-full relative shrink-0 text-[16px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[0.5px] w-[min-content]" data-node-id="I6066:112595;6016:3616922">
              Have a nice day!
            </p>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[var(--spacing\/4,16px)] items-center relative shrink-0 w-[176px]" data-node-id="I6066:112595;6016:3616923" data-name="Unit">
          <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[0.25px] whitespace-nowrap" data-node-id="I6066:112595;6016:3616924">
            Ended by mistake?
          </p>
          <div className="bg-[var(--primary\/default,#2572ed)] content-stretch flex h-[48px] items-center justify-center px-[var(--spacing\/4,16px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6066:112595;6016:3616925" data-name="Button">
            <div className="relative shrink-0 size-[24px]" data-node-id="I6066:112595;6016:3616925;6012:268741" data-name="Icon/Left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconLeft} />
            </div>
            <div className="content-stretch flex gap-[var(--$2,8px)] items-start px-[var(--$2,8px)] relative shrink-0" data-node-id="I6066:112595;6016:3616925;6012:268742" data-name="Text">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-primary\/high,white)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6066:112595;6016:3616925;6012:268743">
                Restart
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex items-start left-[337px] top-[56px]" data-node-id="6066:112596" data-name="Action Icon/Mweb">
        <div className="bg-[var(--surface\/default,#191b23)] content-stretch flex items-start p-[8px] relative rounded-[40px] shrink-0" data-node-id="I6066:112596;1616:104624" data-name="Button">
          <div className="relative shrink-0 size-[24px]" data-node-id="I6066:112596;1616:104625" data-name="Close">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineClose} />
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

These styles are contained in the design: Desktop/Heading 5-Semibold-24px: Font(family: "Inter", style: Semi Bold, size: 24, weight: 600, lineHeight: 32, letterSpacing: 0), Desktop/Body 1-Regular-16px: Font(family: "Inter", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0.5), Desktop/Body 2-Regular-14px: Font(family: "Inter", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0.25), Desktop/Button-Semibold-16px: Font(family: "Inter", style: Semi Bold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0.5).

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
