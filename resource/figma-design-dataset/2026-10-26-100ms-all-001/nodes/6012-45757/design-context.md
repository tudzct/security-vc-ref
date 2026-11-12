const imgImage = "../../assets/b057d86729dfa591353e7620f1f02eb2b1d6560e5edcea0359f7826f6804fb0a.png";
const imgIconMic = "../../assets/061b9bc588a8c5919f63423e57d20b95c98416108677bb89d1c48c1458546db9.svg";
const imgProgressIndicatorsCircular = "../../assets/2a60cb184b1bdd7946103f3c5a1f0e054c69e8b3a5449f7e94f7f49e1ce2d2d8.svg";

export default function Joining() {
  return (
    <div className="bg-[var(--background\/dim,black)] relative size-full" data-node-id="6012:45757" data-name="Joining">
      <div className="-translate-x-1/2 absolute bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col h-[852px] items-start left-[calc(50%+0.5px)] opacity-34 overflow-clip rounded-[var(--radius\/2,16px)] top-0 w-[393px]" data-node-id="6012:45758" data-name="Video Tile">
        <div className="flex flex-[1_0_0] items-center justify-center min-h-px relative w-full" data-node-id="I6012:45758;6013:280849" style={{ containerType: "size" }}>
          <div className="-rotate-90 flex-none h-[100cqw] w-[100cqh]">
            <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative size-full" data-name="Aspect Ratio">
              <div className="flex h-[180px] items-center justify-center relative shrink-0 w-full" data-node-id="I6012:45758;6013:280849;6013:435069">
                <div className="-rotate-45 flex-none w-full">
                  <div className="content-stretch flex h-[240px] items-start relative w-full" data-name="Aspect ratio keeper # Additionally 45º rotated Auto Layout">
                    <div className="flex h-full items-center justify-center relative shrink-0 w-[14.559px]" data-node-id="I6012:45758;6013:280849;6013:435070">
                      <div className="flex-none h-full rotate-[3.48deg]">
                        <div className="h-full relative w-0" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6012:45758;6013:280850" data-name="Avatar">
          <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:45758;6013:280850;6013:280887">
            KA
          </p>
        </div>
        <div className="absolute inset-0" data-node-id="I6012:45758;6013:280851" data-name="Image">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
        </div>
        <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex items-center justify-center px-[8px] py-[4px] right-[8px] rounded-[8px] size-[28px]" data-node-id="I6012:45758;6013:280854" data-name="Container/Menu">
          <div className="relative shrink-0 size-[20px]" data-node-id="I6012:45758;6013:280855" data-name="Icon/Mic">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
          </div>
        </div>
      </div>
      <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Inter:Regular'] font-normal leading-[24px] left-1/2 not-italic text-[16px] text-[color:var(--on-surface\/high,#eff0fa)] text-center top-[calc(50%+62px)] tracking-[0.5px] whitespace-nowrap" data-node-id="6012:45759">
        Starting live stream...
      </p>
      <div className="-translate-x-1/2 -translate-y-1/2 absolute left-1/2 size-[56px] top-[calc(50%+5px)]" data-node-id="6012:45760" data-name="Progress Indicators/Circular">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgProgressIndicatorsCircular} />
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

These styles are contained in the design: Desktop/Heading 4-Semibold-34px: Font(family: "Inter", style: Semi Bold, size: 34, weight: 600, lineHeight: 40, letterSpacing: 0.25), Desktop/Body 1-Regular-16px: Font(family: "Inter", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0.5), Primary/200: #BB86FC.

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
