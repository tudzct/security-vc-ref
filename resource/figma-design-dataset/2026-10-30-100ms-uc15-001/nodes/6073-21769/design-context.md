const imgOutlineClose = "../../assets/30b969ae1290c85262e98ef36972ae9caa982cac03685b5e642997a236681158.svg";
const imgDivider = "../../assets/f3b1afec5146205a32c9ea8d23f985076a82ebe8b73c31b0560998ad86739709.svg";
const imgIconLeft = "../../assets/790d114dd1f5d9a0df554f1ae83b501bafd71d37da9fed45ee91d83c37a49303.svg";
const imgIconLeft1 = "../../assets/18a9b1c0655f6ca0619918e90c1ffbbcc69da467b26a2e3d2913648e255f3e2d.svg";
const imgIconLeft2 = "../../assets/74b42f5b193c34add11f1deccd8c5702e70d3b9f2be2ccab078597f85a7f4e46.svg";
const imgIconLeft3 = "../../assets/05da19e3d80f75374dc32b411aa598e7de9caf9c943f05ad6eac760160ad05ec.svg";
const imgIconLeft4 = "../../assets/43189325a842a010c974dd87716a834928fc267ca86a6f51449a72922cb44c28.svg";
const imgIconLeft5 = "../../assets/7b5c516c73bc814d9a5308249f3a6d782e63afc98b36b5a707f7493436ca9ca5.svg";
const imgIconLeft6 = "../../assets/f814858d8357a253001f75d09c67fedcfac59c2a89cd27dfc4ab109b01165f13.svg";
const imgKnob = "../../assets/f41a4e17103c338ce2e299e0d20277abd8277a4e059abdb0d0126b3fc88d5584.svg";
const imgIconLeft7 = "../../assets/40286a88c053f20e8ba6522c521912eb6c9af1d42523d72df2bc81ffa0b719b1.svg";

type TileMenuProps = {
  className?: string;
  peer?: "Local" | "Remote";
};

export default function TileMenu({ className, peer = "Local" }: TileMenuProps) {
  const isRemote = peer === "Remote";
  return (
    <div className={className || "bg-[var(--surface\\/dim,#11131a)] content-stretch flex flex-col gap-[var(--spacing\\/4,16px)] items-center overflow-clip relative rounded-tl-[var(--radius\\/2,16px)] rounded-tr-[var(--radius\\/2,16px)] w-[393px]"} id={isRemote ? "node-6073_21770" : "node-6073_15972"}>
      <div className="content-stretch flex flex-col gap-[var(--$2,8px)] items-center pt-[var(--spacing\/4,16px)] px-[var(--spacing\/5,24px)] relative shrink-0 w-full" id={isRemote ? "node-6073_21771" : "node-6073_15914"} data-name="Modal Header">
        <div className="content-stretch flex items-center justify-between relative shrink-0 w-full" id={isRemote ? "node-6073_21772" : "node-6073_15915"} data-name="Container/Content">
          <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start not-italic relative shrink-0 text-center whitespace-nowrap" id={isRemote ? "node-6073_21773" : "node-6073_15916"} data-name="Unit">
            <p className="font-['Inter:Semi_Bold'] font-semibold leading-[24px] relative shrink-0 text-[16px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.15px]" id={isRemote ? "node-6073_21774" : "node-6073_15917"}>
              {isRemote ? "Mathew" : "Karen A (You)"}
            </p>
            <p className="font-['Inter:Regular'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[0.4px]" id={isRemote ? "node-6073_21775" : "node-6073_15918"}>
              Broadcaster
            </p>
          </div>
          <div className="relative shrink-0 size-[24px]" id={isRemote ? "node-6073_21776" : "node-6073_15919"} data-name="Outline/Close">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineClose} />
          </div>
        </div>
      </div>
      <div className="h-0 relative shrink-0 w-full" id={isRemote ? "node-6073_21777" : "node-6073_15920"} data-name="Divider">
        <div className="absolute inset-[-1px_0_0_0]">
          <img alt="" className="block max-w-none size-full" src={imgDivider} />
        </div>
      </div>
      <div className="content-stretch flex flex-col gap-[var(--$2,8px)] items-start pb-[var(--spacing\/4,16px)] relative shrink-0 w-full" id={isRemote ? "node-6073_21778" : "node-6073_15921"} data-name="Modal Content/Settings">
        <div className="content-stretch flex flex-col gap-[var(--$2,16px)] items-start justify-center px-[var(--spacing\/4,16px)] py-[var(--$2,16px)] relative shrink-0 w-full" id={isRemote ? "node-6073_21779" : "node-6073_15922"} data-name="List Item">
          <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" id={isRemote ? "node-I6073_21779-6012_272836" : "node-I6073_15922-6012_272836"} data-name="Content">
            <div className="relative shrink-0 size-[20px]" id={isRemote ? "node-I6073_21779-6012_272837" : "node-I6073_15922-6012_272837"} data-name="Icon/Left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconLeft} />
            </div>
            <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" id={isRemote ? "node-I6073_21779-6012_272838" : "node-I6073_15922-6012_272838"} data-name="Text">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.1px] whitespace-nowrap" id={isRemote ? "node-I6073_21779-6012_272839" : "node-I6073_15922-6012_272839"}>
                Pin Tile for Myself
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[var(--$2,16px)] items-start justify-center px-[var(--spacing\/4,16px)] py-[var(--$2,16px)] relative shrink-0 w-full" id={isRemote ? "node-6073_21780" : "node-6073_15923"} data-name="List Item">
          <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" id={isRemote ? "node-I6073_21780-6012_272836" : "node-I6073_15923-6012_272836"} data-name="Content">
            <div className="relative shrink-0 size-[20px]" id={isRemote ? "node-I6073_21780-6012_272837" : "node-I6073_15923-6012_272837"} data-name="Icon/Left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconLeft1} />
            </div>
            <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" id={isRemote ? "node-I6073_21780-6012_272838" : "node-I6073_15923-6012_272838"} data-name="Text">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.1px] whitespace-nowrap" id={isRemote ? "node-I6073_21780-6012_272839" : "node-I6073_15923-6012_272839"}>
                Spotlight Tile for Everyone
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[var(--$2,16px)] items-start justify-center px-[var(--spacing\/4,16px)] py-[var(--$2,16px)] relative shrink-0 w-full" id={isRemote ? "node-6073_21862" : "node-6073_15925"} data-name="List Item">
          <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" id={isRemote ? "node-I6073_21862-6012_272836" : "node-I6073_15925-6012_272836"} data-name="Content">
            <div className="relative shrink-0 size-[20px]" id={isRemote ? "node-I6073_21862-6012_272837" : "node-I6073_15925-6012_272837"} data-name="Icon/Left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={isRemote ? imgIconLeft4 : imgIconLeft2} />
            </div>
            <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" id={isRemote ? "node-I6073_21862-6012_272838" : "node-I6073_15925-6012_272838"} data-name="Text">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.1px] whitespace-nowrap" id={isRemote ? "node-I6073_21862-6012_272839" : "node-I6073_15925-6012_272839"}>
                {isRemote ? "Mute Audio" : "Change Name"}
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[var(--$2,16px)] items-start justify-center px-[var(--spacing\/4,16px)] py-[var(--$2,16px)] relative shrink-0 w-full" id={isRemote ? "node-6073_21863" : "node-6073_15926"} data-name="List Item">
          <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" id={isRemote ? "node-I6073_21863-6012_272836" : "node-I6073_15926-6012_272826"} data-name="Content">
            <div className="relative shrink-0 size-[20px]" id={isRemote ? "node-I6073_21863-6012_272837" : "node-I6073_15926-6012_272827"} data-name="Icon/Left">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={isRemote ? imgIconLeft5 : imgIconLeft3} />
            </div>
            <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" id={isRemote ? "node-I6073_21863-6012_272838" : "node-I6073_15926-6012_272828"} data-name="Text">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.1px] whitespace-nowrap" id={isRemote ? "node-I6073_21863-6012_272839" : "node-I6073_15926-6012_272829"}>
                {isRemote ? "Mute Video" : "Minimise Your Tile"}
              </p>
            </div>
          </div>
        </div>
        {isRemote && (
          <>
            <div className="content-stretch flex flex-col gap-[var(--$2,16px)] items-start justify-center px-[var(--spacing\/4,16px)] py-[var(--$2,16px)] relative shrink-0 w-full" data-node-id="6073:21864" data-name="List Item">
              <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" data-node-id="I6073:21864;6012:272836" data-name="Content">
                <div className="relative shrink-0 size-[20px]" data-node-id="I6073:21864;6012:272837" data-name="Icon/Left">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconLeft6} />
                </div>
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="I6073:21864;6012:272838" data-name="Text">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.1px] whitespace-nowrap" data-node-id="I6073:21864;6012:272839">
                    Volume
                  </p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$2,8px)] items-start pb-[var(--spacing\/3,12px)] px-[52px] relative shrink-0 w-full" data-node-id="6073:21865">
              <div className="h-[8px] relative shrink-0 w-full" data-node-id="6073:21866" data-name="Slider">
                <div className="absolute inset-[41.67%_0]" data-node-id="I6073:21866;6012:265328" data-name="Track">
                  <div className="-translate-y-1/2 absolute bg-[var(--secondary\/default,#444954)] h-[2px] left-0 right-0 rounded-[1px] top-1/2" data-node-id="I6073:21866;6012:265329" data-name="— Track" />
                </div>
                <div className="absolute bottom-[41.67%] left-0 top-[41.67%] w-[49px]" data-node-id="I6073:21866;6012:265330" data-name="Highlight">
                  <div className="-translate-y-1/2 absolute bg-[var(--primary\/default,#2572ed)] h-[2px] left-0 right-0 rounded-[1px] top-1/2" data-node-id="I6073:21866;6012:265331" data-name="✨ Highlight" />
                </div>
                <div className="-translate-y-1/2 absolute left-[43px] size-[12px] top-1/2" data-node-id="I6073:21866;6012:265332" data-name="Knob">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgKnob} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$2,16px)] items-start justify-center px-[var(--spacing\/4,16px)] py-[var(--$2,16px)] relative shrink-0 w-full" data-node-id="6073:21867" data-name="List Item">
              <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" data-node-id="I6073:21867;6012:272836" data-name="Content">
                <div className="relative shrink-0 size-[20px]" data-node-id="I6073:21867;6012:272837" data-name="Icon/Left">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconLeft7} />
                </div>
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="I6073:21867;6012:272838" data-name="Text">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--alert\/error\/default,#c74e5b)] tracking-[0.1px] whitespace-nowrap" data-node-id="I6073:21867;6012:272839">
                    Remove Participant
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      <div className="content-stretch flex flex-col items-center pb-[8px] relative shrink-0" id={isRemote ? "node-6073_21784" : "node-6073_15927"} data-name="Home">
        <div className="bg-white h-[5px] relative rounded-[100px] shrink-0 w-[134px]" id={isRemote ? "node-6073_21785" : "node-6073_15928"} data-name="Home Indicator" />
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

These styles are contained in the design: Desktop/Subtitle 1-Semibold-16px: Font(family: "Inter", style: Semi Bold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0.15000000596046448), Desktop/Caption-Regular-12px: Font(family: "Inter", style: Regular, size: 12, weight: 400, lineHeight: 16, letterSpacing: 0.4000000059604645), Desktop/Subtitle 2-Semibold-14px: Font(family: "Inter", style: Semi Bold, size: 14, weight: 600, lineHeight: 20, letterSpacing: 0.10000000149011612).

Component descriptions: The following components have usage descriptions or documentation links defined in Figma. These descriptions provide important context about the intended usage, best practices, and any constraints for each component. Follow these guidelines when implementing or using these components.

## Outline/People-Remove
**Node ID:** 6013:634565

user, person

The generated code contains image and SVG URL constants, e.g. const image = '[illustrative-temporary-asset-example]'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
