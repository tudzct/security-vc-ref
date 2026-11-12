const imgImage = "../../assets/62565362e5c77cd20444b0726229aa71dce391f7d9a52cd83755052b64e4c368.png";
const imgProgressIndicatorsCircular = "../../assets/4666c01a42411445f39b0157d4e30cdd3e2a0c6055268894574a8e9082157871.svg";

export default function Starting() {
  return (
    <div className="bg-[var(--background\/dim,black)] relative size-full" data-node-id="6007:51391" data-name="Starting">
      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col h-[912px] items-start left-1/2 overflow-clip rounded-[var(--radius\/2,16px)] top-1/2 w-[1216px]" data-node-id="6007:51392" data-name="Video Tile">
        <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:51392;6013:280836" data-name="Aspect Ratio">
          <div className="flex h-[180px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:51392;6013:280836;6013:435069">
            <div className="-rotate-45 flex-none w-full">
              <div className="content-stretch flex h-[240px] items-start relative w-full" data-name="Aspect ratio keeper # Additionally 45º rotated Auto Layout">
                <div className="flex h-full items-center justify-center relative shrink-0 w-[14.559px]" data-node-id="I6007:51392;6013:280836;6013:435070">
                  <div className="flex-none h-full rotate-[3.48deg]">
                    <div className="h-full relative w-0" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:51392;6013:280837" data-name="Avatar">
          <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:51392;6013:280837;6013:280887">
            KA
          </p>
        </div>
        <div className="absolute inset-0" data-node-id="I6007:51392;6013:280838" data-name="Image">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
        </div>
      </div>
      <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] h-[982px] left-0 top-0 w-[1512px]" data-node-id="6007:51393" data-name="Scrim/Desktop" />
      <div className="-translate-x-1/2 -translate-y-1/2 absolute content-stretch flex flex-col gap-[29px] items-center left-[calc(50%+0.5px)] top-[calc(50%-0.5px)]" data-node-id="6007:51394" data-name="Unit">
        <div className="relative shrink-0 size-[56px]" data-node-id="6007:51395" data-name="Progress Indicators/Circular">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgProgressIndicatorsCircular} />
        </div>
        <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[32px] not-italic relative shrink-0 text-[24px] text-[color:var(--on-surface\/high,#eff0fa)] text-center whitespace-nowrap" data-node-id="6007:51396">
          Going live...
        </p>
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

These styles are contained in the design: Desktop/Heading 4-Semibold-34px: Font(family: "Inter", style: Semi Bold, size: 34, weight: 600, lineHeight: 40, letterSpacing: 0.25), Primary/200: #BB86FC, Desktop/Heading 5-Semibold-24px: Font(family: "Inter", style: Semi Bold, size: 24, weight: 600, lineHeight: 32, letterSpacing: 0).

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
