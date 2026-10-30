const imgImage = "/broadcast-assets/be6ca96b5a23667c981122b3e2148bee764a09364aaab7d3d36cc6bcf93030e8.png";
const imgImage1 = "/broadcast-assets/b057d86729dfa591353e7620f1f02eb2b1d6560e5edcea0359f7826f6804fb0a.png";
const imgImage2 = "/broadcast-assets/1dccfae1bd01415e6983c05dbc21125d7dcfe0782262c4d215a045bf35b62c42.png";
const imgIconMic = "/broadcast-assets/ca0d9f4c4b19c9bbd06990fb433756944bb7dfd19353f3bfc5deb2741b67fa99.svg";
const imgIcon = "/broadcast-assets/914ef90216d6f35b6a95848e207c86ee218902b468d58e0cadc3a8cf6708eb7d.svg";
const imgIcon1 = "/broadcast-assets/3305bfd773dc865255a535cd7213313bad27235d1fe758fddb6e211aeded2985.svg";
const imgIcon2 = "/broadcast-assets/dd27f53e3ea54fdfa8b59fb1e1ddbdb102a7f184c31e38fe968f6631ddc4598e.svg";
const imgIcon3 = "/broadcast-assets/e5a143fa63ed92777dfc89cdab89c3114d931ff78bd4e3d1a910cadc33f56022.svg";
const imgIcon4 = "/broadcast-assets/4f715fd64a172569b95c92c7cbcaa1230cc0f8d3e37450ca933baa250ad4ba9c.svg";
const imgIcon5 = "/broadcast-assets/67a368b8d6e1a19a4d17d7c45690beaa7df7d60562a3a5b159cc38e5d73b7eb1.svg";
const imgIcon6 = "/broadcast-assets/b281e19a825d43948f2b5b5f95b9ea83a0f3675f48aa57481792a51c0700596a.svg";
const imgIcon7 = "/broadcast-assets/dd27f53e3ea54fdfa8b59fb1e1ddbdb102a7f184c31e38fe968f6631ddc4598e.svg";
const imgImage3 = "/broadcast-assets/9367a4f165d47739b3a32e1bb1c16972ca8b8ea878466aaeaf596ae1872381f2.png";
const imgIconMic1 = "/broadcast-assets/6df788944323cae741d804e805b0121d913c8bac1f420e37cc583edf576f5c5a.svg";
const imgIconMic2 = "/broadcast-assets/769a77823ba56e07563442083b79f6df13936128c4a4d19d2accc697996e2292.svg";

type PiPDesktopProps = {
  className?: string;
  peers?: "1" | "2" | "Screenshare";
  state?: "Default" | "Hover";
};

function PiPDesktop({ className, peers = "1", state = "Default" }: PiPDesktopProps) {
  const is1AndDefault = peers === "1" && state === "Default";
  const is2AndHover = peers === "2" && state === "Hover";
  const isScreenshareAndHover = peers === "Screenshare" && state === "Hover";
  return (
    <div className={className || "bg-[var(--background-dim,black)] content-stretch flex flex-col gap-[8px] h-[180px] items-start overflow-clip relative rounded-[16px] w-[320px]"} id={isScreenshareAndHover ? "node-6016_3416708" : is2AndHover ? "node-6016_3416636" : "node-6016_3416588"}>
      {(is1AndDefault || isScreenshareAndHover) && (
        <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col h-[180px] items-start overflow-clip relative rounded-[var(--radius-2,16px)] shrink-0 w-[320px]" id={isScreenshareAndHover ? "node-6016_3416709" : "node-6016_3416589"} data-name="Video Tile">
          <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" id={isScreenshareAndHover ? "node-I6016_3416709-6013_280836" : "node-I6016_3416589-6013_280836"} data-name="Aspect Ratio">
            <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" id={isScreenshareAndHover ? "node-I6016_3416709-6013_280836-6013_435024" : "node-I6016_3416589-6013_280836-6013_435024"}>
              <div className="flex-none rotate-[-34.23deg] w-full">
                <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
              </div>
            </div>
          </div>
          <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center left-1/2 p-[var(--spacing-3,12px)] rounded-[80px] size-[88px] top-1/2" id={isScreenshareAndHover ? "node-I6016_3416709-6013_280837" : "node-I6016_3416589-6013_280837"} data-name="Avatar">
            <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" id={isScreenshareAndHover ? "node-I6016_3416709-6013_280837-6013_280887" : "node-I6016_3416589-6013_280837-6013_280887"}>
              KA
            </p>
          </div>
          <div className="absolute inset-0" id={isScreenshareAndHover ? "node-I6016_3416709-6013_280838" : "node-I6016_3416589-6013_280838"} data-name="Image">
            <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={isScreenshareAndHover ? imgImage2 : imgImage} />
          </div>
          {is1AndDefault && (
            <div className="absolute bg-[var(--secondary-dim,#293042)] content-stretch flex items-center justify-center p-[8px] right-[8px] rounded-[20px] size-[32px] top-[8px]" data-node-id="I6016:3416589;6013:280840" data-name="Container/Mic">
              <div className="relative shrink-0 size-[16px]" data-node-id="I6016:3416589;6013:280841" data-name="Icon/Mic">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
              </div>
            </div>
          )}
        </div>
      )}
      {is1AndDefault && (
        <div className="-translate-x-1/2 absolute bottom-[8px] content-stretch flex gap-[12px] items-center left-1/2 opacity-0" data-node-id="6016:3416590" data-name="General Controls">
          <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="6016:3416591" data-name="Action Button/Mweb">
            <div className="bg-[var(--alert-error-default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[8px] relative rounded-[8px] shrink-0" data-node-id="6016:3416592" data-name="Icon Button">
              <div className="relative shrink-0 size-[24px]" data-node-id="6016:3416593" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="6016:3416598" data-name="Action Button/Mobile">
            <div className="bg-white border-0 border-[var(--surface-brighter,#2e3038)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--surface-brighter,#2e3038)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6016:3416598;6012:268424" data-name="Icon Button">
              <div className="relative shrink-0 size-[24px]" data-node-id="I6016:3416598;6012:268425" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="6016:3416599" data-name="Action Button/Mweb">
            <div className="bg-[var(--secondary-dim,#293042)] border-0 border-[var(--secondary-dim,#293042)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--secondary-dim,#293042)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[8px] relative rounded-[8px] shrink-0" data-node-id="6016:3416600" data-name="Icon Button">
              <div className="relative shrink-0 size-[24px]" data-node-id="6016:3416601" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
              </div>
            </div>
          </div>
        </div>
      )}
      {is2AndHover && (
        <div className="content-stretch flex flex-[1_0_0] gap-[5.255px] items-center min-h-px relative w-full" data-node-id="6016:3416637" data-name="Unit">
          <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius-2,3.504px)]" data-node-id="6016:3416638" data-name="Tile/01">
            <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6016:3416638;6013:280836" data-name="Aspect Ratio">
              <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6016:3416638;6013:280836;6013:435024">
                <div className="flex-none rotate-[-34.23deg] w-full">
                  <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                </div>
              </div>
            </div>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing-3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6016:3416638;6013:280837" data-name="Avatar">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6016:3416638;6013:280837;6013:280887">
                KA
              </p>
            </div>
            <div className="absolute inset-0" data-node-id="I6016:3416638;6013:280838" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
            </div>
          </div>
          <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius-2,3.504px)]" data-node-id="6016:3416639" data-name="Tile/01">
            <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6016:3416639;6013:280836" data-name="Aspect Ratio">
              <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6016:3416639;6013:280836;6013:435024">
                <div className="flex-none rotate-[-34.23deg] w-full">
                  <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                </div>
              </div>
            </div>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing-3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6016:3416639;6013:280837" data-name="Avatar">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6016:3416639;6013:280837;6013:280887">
                KA
              </p>
            </div>
            <div className="absolute inset-0" data-node-id="I6016:3416639;6013:280838" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
            </div>
          </div>
        </div>
      )}
      {state === "Hover" && ["2", "Screenshare"].includes(peers) && <div className="absolute bg-[var(--background-dim,black)] h-[180px] left-0 opacity-[0.48] top-0 w-[320px]" id={isScreenshareAndHover ? "node-6016_3416710" : "node-6016_3416640"} data-name="Scrim/Desktop" />}
      {is2AndHover && (
        <>
          <div className="absolute content-stretch flex gap-[8px] items-center left-[16px] top-[16px]" data-node-id="6016:3416641" data-name="Unit">
            <div className="relative shrink-0 size-[24px]" data-node-id="6016:3416642" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
            </div>
            <div className="relative shrink-0 size-[24px]" data-node-id="6016:3416643" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon4} />
            </div>
          </div>
          <div className="-translate-x-1/2 absolute bottom-[8px] content-stretch flex gap-[12px] items-center left-1/2" data-node-id="6016:3416644" data-name="General Controls">
            <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="6016:3416645" data-name="Action Button/Mobile">
              <div className="bg-[var(--alert-error-default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6016:3416645;6012:268454" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6016:3416645;6012:268455" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon5} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="6016:3416646" data-name="Action Button/Mobile">
              <div className="bg-[var(--surface-brighter,#2e3038)] border-0 border-[var(--surface-brighter,#2e3038)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--surface-brighter,#2e3038)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6016:3416646;6012:268424" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6016:3416646;6012:268425" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon6} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="6016:3416647" data-name="Action Button/Mobile">
              <div className="border-0 border-[var(--border-bright,#272a31)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--border-bright,#272a31)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6016:3416647;6012:268318" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6016:3416647;6012:268319" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon7} />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      {isScreenshareAndHover && (
        <>
          <div className="absolute content-stretch flex gap-[8px] items-center left-[16px] top-[16px]" data-node-id="6016:3416711" data-name="Unit">
            <div className="relative shrink-0 size-[24px]" data-node-id="6016:3416712" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
            </div>
            <div className="relative shrink-0 size-[24px]" data-node-id="6016:3416713" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon4} />
            </div>
          </div>
          <div className="-translate-x-1/2 absolute bottom-[8px] content-stretch flex gap-[12px] items-center left-1/2" data-node-id="6016:3416714" data-name="General Controls">
            <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="6016:3416715" data-name="Action Button/Mobile">
              <div className="bg-[var(--alert-error-default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6016:3416715;6012:268454" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6016:3416715;6012:268455" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon5} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="6016:3416716" data-name="Action Button/Mobile">
              <div className="bg-[var(--surface-brighter,#2e3038)] border-0 border-[var(--surface-brighter,#2e3038)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--surface-brighter,#2e3038)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6016:3416716;6012:268424" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6016:3416716;6012:268425" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon6} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="6016:3416717" data-name="Action Button/Mobile">
              <div className="border-0 border-[var(--border-bright,#272a31)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--border-bright,#272a31)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6016:3416717;6012:268318" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6016:3416717;6012:268319" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon7} />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function Snapshot50() {
  return (
    <div className="relative size-full" data-node-id="6007:87366" data-name="PiP Instance Table">
      <div className="absolute border-0 [outline:1px_dashed_#9747ff] [outline-offset:-1px] content-stretch flex flex-col items-end left-[83px] rounded-[5px] top-[25px]" data-node-id="6007:87367" data-name="Instances">
        <div className="content-stretch flex h-[228px] items-center relative shrink-0" data-node-id="6007:87368" data-name="Row">
          <div className="border-[#9747ff] border-b border-dashed border-r content-stretch flex h-full items-center justify-center relative shrink-0 w-[368px]" data-node-id="6007:87369" data-name="Instance">
            <div className="bg-[var(--background-dim,black)] content-stretch flex flex-col gap-[8px] h-[180px] items-start overflow-clip relative rounded-[16px] shrink-0 w-[320px]" data-node-id="6007:87370" data-name="PiP/Desktop">
              <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col h-[180px] items-start overflow-clip relative rounded-[var(--radius-2,16px)] shrink-0 w-[320px]" data-node-id="I6007:87370;6016:3416589" data-name="Video Tile">
                <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:87370;6016:3416589;6013:280836" data-name="Aspect Ratio">
                  <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:87370;6016:3416589;6013:280836;6013:435024">
                    <div className="flex-none rotate-[-34.23deg] w-full">
                      <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                    </div>
                  </div>
                </div>
                <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center left-1/2 p-[var(--spacing-3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:87370;6016:3416589;6013:280837" data-name="Avatar">
                  <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:87370;6016:3416589;6013:280837;6013:280887">
                    KA
                  </p>
                </div>
                <div className="absolute inset-0" data-node-id="I6007:87370;6016:3416589;6013:280838" data-name="Image">
                  <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgImage} />
                </div>
                <div className="absolute bg-[var(--secondary-dim,#293042)] content-stretch flex items-center justify-center p-[8px] right-[8px] rounded-[20px] size-[32px] top-[8px]" data-node-id="I6007:87370;6016:3416589;6013:280840" data-name="Container/Mic">
                  <div className="relative shrink-0 size-[16px]" data-node-id="I6007:87370;6016:3416589;6013:280841" data-name="Icon/Mic">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 absolute bottom-[8px] content-stretch flex gap-[12px] items-center left-1/2 opacity-0" data-node-id="I6007:87370;6016:3416590" data-name="General Controls">
                <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="I6007:87370;6016:3416591" data-name="Action Button/Mweb">
                  <div className="bg-[var(--alert-error-default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[8px] relative rounded-[8px] shrink-0" data-node-id="I6007:87370;6016:3416592" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87370;6016:3416593" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="I6007:87370;6016:3416598" data-name="Action Button/Mobile">
                  <div className="bg-white border-0 border-[var(--surface-brighter,#2e3038)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--surface-brighter,#2e3038)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:87370;6016:3416598;6012:268424" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87370;6016:3416598;6012:268425" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="I6007:87370;6016:3416599" data-name="Action Button/Mweb">
                  <div className="bg-[var(--secondary-dim,#293042)] border-0 border-[var(--secondary-dim,#293042)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--secondary-dim,#293042)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[8px] relative rounded-[8px] shrink-0" data-node-id="I6007:87370;6016:3416600" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87370;6016:3416601" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="border-[#9747ff] border-b border-dashed content-stretch flex h-full items-center justify-center relative shrink-0 w-[368px]" data-node-id="6007:87371" data-name="Instance">
            <div className="bg-[var(--background-dim,black)] content-stretch flex flex-col gap-[8px] h-[180px] items-start overflow-clip relative rounded-[16px] shrink-0 w-[320px]" data-node-id="6007:87372" data-name="PiP/Desktop">
              <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col h-[180px] items-start overflow-clip relative rounded-[var(--radius-2,16px)] shrink-0 w-[320px]" data-node-id="I6007:87372;6016:3416607" data-name="Video Tile">
                <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:87372;6016:3416607;6013:280836" data-name="Aspect Ratio">
                  <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:87372;6016:3416607;6013:280836;6013:435024">
                    <div className="flex-none rotate-[-34.23deg] w-full">
                      <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                    </div>
                  </div>
                </div>
                <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center left-1/2 p-[var(--spacing-3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:87372;6016:3416607;6013:280837" data-name="Avatar">
                  <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:87372;6016:3416607;6013:280837;6013:280887">
                    KA
                  </p>
                </div>
                <div className="absolute inset-0" data-node-id="I6007:87372;6016:3416607;6013:280838" data-name="Image">
                  <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgImage} />
                </div>
                <div className="absolute bg-[var(--secondary-dim,#293042)] content-stretch flex items-center justify-center p-[8px] right-[8px] rounded-[20px] size-[32px] top-[8px]" data-node-id="I6007:87372;6016:3416607;6013:280840" data-name="Container/Mic">
                  <div className="relative shrink-0 size-[16px]" data-node-id="I6007:87372;6016:3416607;6013:280841" data-name="Icon/Mic">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
                  </div>
                </div>
              </div>
              <div className="absolute bg-[var(--background-dim,black)] h-[180px] left-0 opacity-[0.48] top-0 w-[320px]" data-node-id="I6007:87372;6016:3416608" data-name="Scrim/Desktop" />
              <div className="-translate-x-1/2 absolute bottom-[8px] content-stretch flex gap-[12px] items-center left-1/2" data-node-id="I6007:87372;6016:3416609" data-name="General Controls">
                <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="I6007:87372;6016:3416610" data-name="Action Button/Mobile">
                  <div className="bg-[var(--alert-error-default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:87372;6016:3416610;6012:268454" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87372;6016:3416610;6012:268455" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon5} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="I6007:87372;6016:3416611" data-name="Action Button/Mobile">
                  <div className="bg-[var(--surface-brighter,#2e3038)] border-0 border-[var(--surface-brighter,#2e3038)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--surface-brighter,#2e3038)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:87372;6016:3416611;6012:268424" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87372;6016:3416611;6012:268425" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon6} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="I6007:87372;6016:3416612" data-name="Action Button/Mobile">
                  <div className="border-0 border-[var(--border-bright,#272a31)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--border-bright,#272a31)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:87372;6016:3416612;6012:268318" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87372;6016:3416612;6012:268319" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon7} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute content-stretch flex gap-[8px] items-center left-[16px] top-[16px]" data-node-id="I6007:87372;6016:3416613" data-name="Unit">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87372;6016:3416614" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
                </div>
                <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87372;6016:3416615" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon4} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex h-[228px] items-center relative shrink-0" data-node-id="6007:87373" data-name="Row">
          <div className="border-[#9747ff] border-b border-dashed border-r content-stretch flex h-full items-center justify-center relative shrink-0 w-[368px]" data-node-id="6007:87374" data-name="Instance">
            <div className="bg-[var(--background-dim,black)] content-stretch flex flex-col gap-[8px] h-[180px] items-start overflow-clip relative rounded-[16px] shrink-0 w-[320px]" data-node-id="6007:87375" data-name="PiP/Desktop">
              <div className="content-stretch flex flex-[1_0_0] gap-[5.255px] items-center min-h-px relative w-full" data-node-id="I6007:87375;6016:3416617" data-name="Unit">
                <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius-2,3.504px)]" data-node-id="I6007:87375;6016:3416618" data-name="Tile/01">
                  <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:87375;6016:3416618;6013:280836" data-name="Aspect Ratio">
                    <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:87375;6016:3416618;6013:280836;6013:435024">
                      <div className="flex-none rotate-[-34.23deg] w-full">
                        <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                      </div>
                    </div>
                  </div>
                  <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing-3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6007:87375;6016:3416618;6013:280837" data-name="Avatar">
                    <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:87375;6016:3416618;6013:280837;6013:280887">
                      KA
                    </p>
                  </div>
                  <div className="absolute inset-0" data-node-id="I6007:87375;6016:3416618;6013:280838" data-name="Image">
                    <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
                  </div>
                </div>
                <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius-2,3.504px)]" data-node-id="I6007:87375;6016:3416619" data-name="Tile/01">
                  <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:87375;6016:3416619;6013:280836" data-name="Aspect Ratio">
                    <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:87375;6016:3416619;6013:280836;6013:435024">
                      <div className="flex-none rotate-[-34.23deg] w-full">
                        <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                      </div>
                    </div>
                  </div>
                  <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing-3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6007:87375;6016:3416619;6013:280837" data-name="Avatar">
                    <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:87375;6016:3416619;6013:280837;6013:280887">
                      KA
                    </p>
                  </div>
                  <div className="absolute inset-0" data-node-id="I6007:87375;6016:3416619;6013:280838" data-name="Image">
                    <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 absolute bottom-[8px] content-stretch flex gap-[12px] items-center left-1/2 opacity-0" data-node-id="I6007:87375;6016:3416620" data-name="General Controls">
                <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="I6007:87375;6016:3416621" data-name="Action Button/Mweb">
                  <div className="bg-[var(--alert-error-default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[8px] relative rounded-[8px] shrink-0" data-node-id="I6007:87375;6016:3416622" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87375;6016:3416623" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="I6007:87375;6016:3416628" data-name="Action Button/Mobile">
                  <div className="bg-white border-0 border-[var(--surface-brighter,#2e3038)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--surface-brighter,#2e3038)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:87375;6016:3416628;6012:268424" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87375;6016:3416628;6012:268425" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="I6007:87375;6016:3416629" data-name="Action Button/Mweb">
                  <div className="bg-[var(--secondary-dim,#293042)] border-0 border-[var(--secondary-dim,#293042)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--secondary-dim,#293042)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[8px] relative rounded-[8px] shrink-0" data-node-id="I6007:87375;6016:3416630" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87375;6016:3416631" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="border-[#9747ff] border-b border-dashed content-stretch flex h-full items-center justify-center relative shrink-0 w-[368px]" data-node-id="6007:87376" data-name="Instance">
            <PiPDesktop className="bg-[var(--background-dim,black)] content-stretch flex flex-col gap-[8px] h-[180px] items-start overflow-clip relative rounded-[16px] shrink-0 w-[320px]" peers="2" state="Hover" />
          </div>
        </div>
        <div className="content-stretch flex h-[228px] items-center relative shrink-0" data-node-id="6007:87378" data-name="Row">
          <div className="border-[#9747ff] border-b border-dashed border-r content-stretch flex h-full items-center justify-center relative shrink-0 w-[368px]" data-node-id="6007:87379" data-name="Instance">
            <div className="bg-[var(--background-dim,black)] content-stretch flex flex-col gap-[8px] h-[180px] items-start overflow-clip relative rounded-[16px] shrink-0 w-[320px]" data-node-id="6007:87380" data-name="PiP/Desktop">
              <div className="bg-[var(--background-dim,black)] content-stretch flex items-end p-[3.504px] relative shrink-0 w-[320px]" data-node-id="I6007:87380;6016:3416649" data-name="Tiles">
                <div className="content-stretch flex flex-col gap-[5.255px] h-[172px] items-center justify-center relative shrink-0 w-[316px]" data-node-id="I6007:87380;6016:3416650" data-name="Container">
                  <div className="content-stretch flex flex-[1_0_0] gap-[5.255px] items-center min-h-px relative w-full" data-node-id="I6007:87380;6016:3416651" data-name="Unit">
                    <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius-2,3.504px)]" data-node-id="I6007:87380;6016:3416652" data-name="Tile/01">
                      <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:87380;6016:3416652;6013:280836" data-name="Aspect Ratio">
                        <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:87380;6016:3416652;6013:280836;6013:435024">
                          <div className="flex-none rotate-[-34.23deg] w-full">
                            <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                          </div>
                        </div>
                      </div>
                      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing-3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6007:87380;6016:3416652;6013:280837" data-name="Avatar">
                        <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:87380;6016:3416652;6013:280837;6013:280887">
                          KA
                        </p>
                      </div>
                      <div className="absolute inset-0" data-node-id="I6007:87380;6016:3416652;6013:280838" data-name="Image">
                        <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgImage} />
                      </div>
                    </div>
                    <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius-2,3.504px)]" data-node-id="I6007:87380;6016:3416653" data-name="Tile/01">
                      <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:87380;6016:3416653;6013:280836" data-name="Aspect Ratio">
                        <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:87380;6016:3416653;6013:280836;6013:435024">
                          <div className="flex-none rotate-[-34.23deg] w-full">
                            <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                          </div>
                        </div>
                      </div>
                      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing-3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6007:87380;6016:3416653;6013:280837" data-name="Avatar">
                        <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:87380;6016:3416653;6013:280837;6013:280887">
                          KA
                        </p>
                      </div>
                      <div className="absolute inset-0" data-node-id="I6007:87380;6016:3416653;6013:280838" data-name="Image">
                        <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgImage1} />
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-[1_0_0] gap-[5.255px] items-center min-h-px relative w-full" data-node-id="I6007:87380;6016:3416654" data-name="Unit">
                    <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius-2,3.504px)]" data-node-id="I6007:87380;6016:3416655" data-name="Tile/01">
                      <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:87380;6016:3416655;6013:280836" data-name="Aspect Ratio">
                        <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:87380;6016:3416655;6013:280836;6013:435024">
                          <div className="flex-none rotate-[-34.23deg] w-full">
                            <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                          </div>
                        </div>
                      </div>
                      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing-3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6007:87380;6016:3416655;6013:280837" data-name="Avatar">
                        <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:87380;6016:3416655;6013:280837;6013:280887">
                          KA
                        </p>
                      </div>
                      <div className="absolute inset-0" data-node-id="I6007:87380;6016:3416655;6013:280838" data-name="Image">
                        <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgImage3} />
                      </div>
                      <div className="absolute bg-[var(--secondary-dim,#293042)] content-stretch flex items-center justify-center p-[1.752px] right-[1.75px] rounded-[20px] size-[7.007px] top-[1.75px]" data-node-id="I6007:87380;6016:3416655;6013:280840" data-name="Container/Mic">
                        <div className="relative shrink-0 size-[3.504px]" data-node-id="I6007:87380;6016:3416655;6013:280841" data-name="Icon/Mic">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic1} />
                        </div>
                      </div>
                    </div>
                    <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius-2,3.504px)]" data-node-id="I6007:87380;6016:3416656" data-name="Tile/01">
                      <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:87380;6016:3416656;6013:280836" data-name="Aspect Ratio">
                        <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:87380;6016:3416656;6013:280836;6013:435024">
                          <div className="flex-none rotate-[-34.23deg] w-full">
                            <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                          </div>
                        </div>
                      </div>
                      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing-3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6007:87380;6016:3416656;6013:280837" data-name="Avatar">
                        <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:87380;6016:3416656;6013:280837;6013:280887">
                          KA
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 absolute bottom-[8px] content-stretch flex gap-[12px] items-center left-1/2 opacity-0" data-node-id="I6007:87380;6016:3416657" data-name="General Controls">
                <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="I6007:87380;6016:3416658" data-name="Action Button/Mweb">
                  <div className="bg-[var(--alert-error-default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[8px] relative rounded-[8px] shrink-0" data-node-id="I6007:87380;6016:3416659" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87380;6016:3416660" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="I6007:87380;6016:3416665" data-name="Action Button/Mobile">
                  <div className="bg-white border-0 border-[var(--surface-brighter,#2e3038)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--surface-brighter,#2e3038)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:87380;6016:3416665;6012:268424" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87380;6016:3416665;6012:268425" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="I6007:87380;6016:3416666" data-name="Action Button/Mweb">
                  <div className="bg-[var(--secondary-dim,#293042)] border-0 border-[var(--secondary-dim,#293042)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--secondary-dim,#293042)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[8px] relative rounded-[8px] shrink-0" data-node-id="I6007:87380;6016:3416667" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87380;6016:3416668" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="border-[#9747ff] border-b border-dashed content-stretch flex h-full items-center justify-center relative shrink-0 w-[368px]" data-node-id="6007:87381" data-name="Instance">
            <div className="bg-[var(--background-dim,black)] content-stretch flex flex-col gap-[8px] h-[180px] items-start overflow-clip relative rounded-[16px] shrink-0 w-[320px]" data-node-id="6007:87382" data-name="PiP/Desktop">
              <div className="bg-[var(--background-dim,black)] content-stretch flex items-end p-[3.504px] relative shrink-0 w-[320px]" data-node-id="I6007:87382;6016:3416674" data-name="Tiles">
                <div className="content-stretch flex flex-col gap-[5.255px] h-[172px] items-center justify-center relative shrink-0 w-[316px]" data-node-id="I6007:87382;6016:3416675" data-name="Container">
                  <div className="content-stretch flex flex-[1_0_0] gap-[5.255px] items-center min-h-px relative w-full" data-node-id="I6007:87382;6016:3416676" data-name="Unit">
                    <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius-2,3.504px)]" data-node-id="I6007:87382;6016:3416677" data-name="Tile/01">
                      <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:87382;6016:3416677;6013:280836" data-name="Aspect Ratio">
                        <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:87382;6016:3416677;6013:280836;6013:435024">
                          <div className="flex-none rotate-[-34.23deg] w-full">
                            <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                          </div>
                        </div>
                      </div>
                      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing-3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6007:87382;6016:3416677;6013:280837" data-name="Avatar">
                        <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:87382;6016:3416677;6013:280837;6013:280887">
                          KA
                        </p>
                      </div>
                      <div className="absolute inset-0" data-node-id="I6007:87382;6016:3416677;6013:280838" data-name="Image">
                        <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgImage} />
                      </div>
                    </div>
                    <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius-2,3.504px)]" data-node-id="I6007:87382;6016:3416678" data-name="Tile/01">
                      <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:87382;6016:3416678;6013:280836" data-name="Aspect Ratio">
                        <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:87382;6016:3416678;6013:280836;6013:435024">
                          <div className="flex-none rotate-[-34.23deg] w-full">
                            <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                          </div>
                        </div>
                      </div>
                      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing-3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6007:87382;6016:3416678;6013:280837" data-name="Avatar">
                        <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:87382;6016:3416678;6013:280837;6013:280887">
                          KA
                        </p>
                      </div>
                      <div className="absolute inset-0" data-node-id="I6007:87382;6016:3416678;6013:280838" data-name="Image">
                        <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgImage1} />
                      </div>
                      <div className="absolute bg-[var(--background-dim-64,rgba(0,0,0,0.64))] bottom-[1.75px] content-stretch flex items-center justify-center px-[1.752px] py-[0.876px] right-[1.75px] rounded-[8px] size-[6.131px]" data-node-id="I6007:87382;6016:3416678;6013:280843" data-name="Container/Menu">
                        <div className="relative shrink-0 size-[4.38px]" data-node-id="I6007:87382;6016:3416678;6013:280844" data-name="Icon/Mic">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic2} />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-[1_0_0] gap-[5.255px] items-center min-h-px relative w-full" data-node-id="I6007:87382;6016:3416679" data-name="Unit">
                    <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius-2,3.504px)]" data-node-id="I6007:87382;6016:3416680" data-name="Tile/01">
                      <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:87382;6016:3416680;6013:280836" data-name="Aspect Ratio">
                        <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:87382;6016:3416680;6013:280836;6013:435024">
                          <div className="flex-none rotate-[-34.23deg] w-full">
                            <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                          </div>
                        </div>
                      </div>
                      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing-3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6007:87382;6016:3416680;6013:280837" data-name="Avatar">
                        <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:87382;6016:3416680;6013:280837;6013:280887">
                          KA
                        </p>
                      </div>
                      <div className="absolute inset-0" data-node-id="I6007:87382;6016:3416680;6013:280838" data-name="Image">
                        <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgImage3} />
                      </div>
                      <div className="absolute bg-[var(--secondary-dim,#293042)] content-stretch flex items-center justify-center p-[1.752px] right-[1.75px] rounded-[20px] size-[7.007px] top-[1.75px]" data-node-id="I6007:87382;6016:3416680;6013:280840" data-name="Container/Mic">
                        <div className="relative shrink-0 size-[3.504px]" data-node-id="I6007:87382;6016:3416680;6013:280841" data-name="Icon/Mic">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic1} />
                        </div>
                      </div>
                    </div>
                    <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius-2,3.504px)]" data-node-id="I6007:87382;6016:3416681" data-name="Tile/01">
                      <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:87382;6016:3416681;6013:280836" data-name="Aspect Ratio">
                        <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:87382;6016:3416681;6013:280836;6013:435024">
                          <div className="flex-none rotate-[-34.23deg] w-full">
                            <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                          </div>
                        </div>
                      </div>
                      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing-3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6007:87382;6016:3416681;6013:280837" data-name="Avatar">
                        <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:87382;6016:3416681;6013:280837;6013:280887">
                          KA
                        </p>
                      </div>
                      <div className="absolute bg-[var(--background-dim-64,rgba(0,0,0,0.64))] bottom-[1.75px] content-stretch flex items-center justify-center px-[1.752px] py-[0.876px] right-[1.75px] rounded-[8px] size-[6.131px]" data-node-id="I6007:87382;6016:3416681;6013:280843" data-name="Container/Menu">
                        <div className="relative shrink-0 size-[4.38px]" data-node-id="I6007:87382;6016:3416681;6013:280844" data-name="Icon/Mic">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic2} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute bg-[var(--background-dim,black)] h-[180px] left-0 opacity-[0.48] top-0 w-[320px]" data-node-id="I6007:87382;6016:3416682" data-name="Scrim/Desktop" />
              <div className="absolute content-stretch flex gap-[8px] items-center left-[16px] top-[16px]" data-node-id="I6007:87382;6016:3416683" data-name="Unit">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87382;6016:3416684" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
                </div>
                <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87382;6016:3416685" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon4} />
                </div>
              </div>
              <div className="-translate-x-1/2 absolute bottom-[8px] content-stretch flex gap-[12px] items-center left-1/2" data-node-id="I6007:87382;6016:3416686" data-name="General Controls">
                <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="I6007:87382;6016:3416687" data-name="Action Button/Mobile">
                  <div className="bg-[var(--alert-error-default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:87382;6016:3416687;6012:268454" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87382;6016:3416687;6012:268455" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon5} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="I6007:87382;6016:3416688" data-name="Action Button/Mobile">
                  <div className="bg-[var(--surface-brighter,#2e3038)] border-0 border-[var(--surface-brighter,#2e3038)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--surface-brighter,#2e3038)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:87382;6016:3416688;6012:268424" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87382;6016:3416688;6012:268425" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon6} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="I6007:87382;6016:3416689" data-name="Action Button/Mobile">
                  <div className="border-0 border-[var(--border-bright,#272a31)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--border-bright,#272a31)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:87382;6016:3416689;6012:268318" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87382;6016:3416689;6012:268319" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon7} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex h-[228px] items-center relative shrink-0" data-node-id="6007:87383" data-name="Row">
          <div className="border-[#9747ff] border-dashed border-r content-stretch flex h-full items-center justify-center relative shrink-0 w-[368px]" data-node-id="6007:87384" data-name="Instance">
            <div className="bg-[var(--background-dim,black)] content-stretch flex flex-col gap-[8px] h-[180px] items-start overflow-clip relative rounded-[16px] shrink-0 w-[320px]" data-node-id="6007:87385" data-name="PiP/Desktop">
              <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col h-[180px] items-start overflow-clip relative rounded-[var(--radius-2,16px)] shrink-0 w-[320px]" data-node-id="I6007:87385;6016:3416691" data-name="Video Tile">
                <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:87385;6016:3416691;6013:280836" data-name="Aspect Ratio">
                  <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:87385;6016:3416691;6013:280836;6013:435024">
                    <div className="flex-none rotate-[-34.23deg] w-full">
                      <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                    </div>
                  </div>
                </div>
                <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center left-1/2 p-[var(--spacing-3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:87385;6016:3416691;6013:280837" data-name="Avatar">
                  <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:87385;6016:3416691;6013:280837;6013:280887">
                    KA
                  </p>
                </div>
                <div className="absolute inset-0" data-node-id="I6007:87385;6016:3416691;6013:280838" data-name="Image">
                  <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgImage2} />
                </div>
              </div>
              <div className="-translate-x-1/2 absolute bottom-[8px] content-stretch flex gap-[12px] items-center left-1/2 opacity-0" data-node-id="I6007:87385;6016:3416692" data-name="General Controls">
                <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="I6007:87385;6016:3416693" data-name="Action Button/Mweb">
                  <div className="bg-[var(--alert-error-default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[8px] relative rounded-[8px] shrink-0" data-node-id="I6007:87385;6016:3416694" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87385;6016:3416695" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[var(--figma-placeholder-1,4px)] items-center relative shrink-0" data-node-id="I6007:87385;6016:3416700" data-name="Action Button/Mobile">
                  <div className="bg-white border-0 border-[var(--surface-brighter,#2e3038)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--surface-brighter,#2e3038)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[var(--figma-placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:87385;6016:3416700;6012:268424" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87385;6016:3416700;6012:268425" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="I6007:87385;6016:3416701" data-name="Action Button/Mweb">
                  <div className="bg-[var(--secondary-dim,#293042)] border-0 border-[var(--secondary-dim,#293042)] border-solid [outline-style:solid] [outline-width:1px] [outline-offset:-1px] [outline-color:var(--secondary-dim,#293042)] content-stretch flex items-center justify-center overflow-clip px-[var(--figma-placeholder-1,8px)] py-[8px] relative rounded-[8px] shrink-0" data-node-id="I6007:87385;6016:3416702" data-name="Icon Button">
                    <div className="relative shrink-0 size-[24px]" data-node-id="I6007:87385;6016:3416703" data-name="Icon">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-full items-center justify-center relative shrink-0 w-[368px]" data-node-id="6007:87386" data-name="Instance">
            <PiPDesktop className="bg-[var(--background-dim,black)] content-stretch flex flex-col gap-[8px] h-[180px] items-start overflow-clip relative rounded-[16px] shrink-0 w-[320px]" peers="Screenshare" state="Hover" />
          </div>
        </div>
      </div>
      <div className="absolute contents left-0 top-0" data-node-id="6007:87388" data-name="Labels">
        <div className="absolute content-stretch flex h-[208px] items-center justify-end left-[28px] overflow-clip pr-[5px] top-[35px]" data-node-id="6007:87389" data-name="Label">
          <p className="[word-break:break-word] font-['Inter'] font-medium leading-[normal] not-italic relative shrink-0 text-[#9747ff] text-[12px] whitespace-nowrap" data-node-id="6007:87390">
            Peers: 1
          </p>
        </div>
        <div className="absolute content-stretch flex h-[208px] items-center justify-end left-[26px] overflow-clip pr-[5px] top-[263px]" data-node-id="6007:87391" data-name="Label">
          <p className="[word-break:break-word] font-['Inter'] font-medium leading-[normal] not-italic relative shrink-0 text-[#9747ff] text-[12px] whitespace-nowrap" data-node-id="6007:87392">
            Peers: 2
          </p>
        </div>
        <div className="absolute content-stretch flex h-[208px] items-center justify-end left-[27px] overflow-clip pr-[5px] top-[491px]" data-node-id="6007:87393" data-name="Label">
          <p className="[word-break:break-word] font-['Inter'] font-medium leading-[normal] not-italic relative shrink-0 text-[#9747ff] text-[12px] whitespace-nowrap" data-node-id="6007:87394">
            Multiple
          </p>
        </div>
        <div className="absolute content-stretch flex h-[208px] items-center justify-end left-0 overflow-clip pr-[5px] top-[719px]" data-node-id="6007:87395" data-name="Label">
          <p className="[word-break:break-word] font-['Inter'] font-medium leading-[normal] not-italic relative shrink-0 text-[#9747ff] text-[12px] whitespace-nowrap" data-node-id="6007:87396">
            Screenshare
          </p>
        </div>
        <div className="absolute content-stretch flex flex-col items-center justify-end left-[93px] overflow-clip pb-[5px] top-0 w-[348px]" data-node-id="6007:87397" data-name="Label">
          <p className="[word-break:break-word] font-['Inter'] font-medium leading-[normal] not-italic relative shrink-0 text-[#9747ff] text-[12px] whitespace-nowrap" data-node-id="6007:87398">
            Default
          </p>
        </div>
        <div className="absolute content-stretch flex flex-col items-center justify-end left-[461px] overflow-clip pb-[5px] top-0 w-[348px]" data-node-id="6007:87399" data-name="Label">
          <p className="[word-break:break-word] font-['Inter'] font-medium leading-[normal] not-italic relative shrink-0 text-[#9747ff] text-[12px] whitespace-nowrap" data-node-id="6007:87400">
            Hover
          </p>
        </div>
      </div>
    </div>
  );
}
