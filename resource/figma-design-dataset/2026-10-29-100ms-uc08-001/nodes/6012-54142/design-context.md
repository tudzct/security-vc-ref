const imgImage = "../../assets/be6ca96b5a23667c981122b3e2148bee764a09364aaab7d3d36cc6bcf93030e8.png";
const imgImage1 = "../../assets/b057d86729dfa591353e7620f1f02eb2b1d6560e5edcea0359f7826f6804fb0a.png";
const imgImage2 = "../../assets/9367a4f165d47739b3a32e1bb1c16972ca8b8ea878466aaeaf596ae1872381f2.png";
const imgImage3 = "../../assets/5942182b00a73e4301cc141751a4c5995e4395439bb7e0863eb87e8d58e87a20.png";
const imgIconMic = "../../assets/ca0d9f4c4b19c9bbd06990fb433756944bb7dfd19353f3bfc5deb2741b67fa99.svg";
const imgIconMic1 = "../../assets/cdbd428ad7f0d01c413fa2511732599c1da9ce9268207a34fbcc9eb681bf4541.svg";

type PiPMobileProps = {
  className?: string;
  peers?: "1" | "3" | "Screenshare";
  state?: "Default";
};

function PiPMobile({ className, peers = "1", state = "Default" }: PiPMobileProps) {
  const is3AndDefault = peers === "3" && state === "Default";
  const isScreenshareAndDefault = peers === "Screenshare" && state === "Default";
  return (
    <div className={className || `${String.raw`bg-[var(--background\/dim,black)] content-stretch flex flex-col gap-[var(--$2,8px)] h-[151px] items-start overflow-clip relative rounded-[var(--radius\/1,8px)] `}${is3AndDefault ? "w-[240px]" : "w-[81px]"}`} id={isScreenshareAndDefault ? "node-6016_3416731" : is3AndDefault ? "node-6016_3416725" : "node-6016_3416719"}>
      {state === "Default" && ["1", "Screenshare"].includes(peers) && (
        <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col h-[151px] items-start overflow-clip relative rounded-[var(--radius\/2,16px)] shrink-0 w-[81px]" id={isScreenshareAndDefault ? "node-6016_3416732" : "node-6016_3416720"} data-name="Video Tile">
          <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" id={isScreenshareAndDefault ? "node-I6016_3416732-6013_280836" : "node-I6016_3416720-6013_280836"} data-name="Aspect Ratio">
            <div className="flex h-[426.667px] items-center justify-center relative shrink-0 w-full" id={isScreenshareAndDefault ? "node-I6016_3416732-6013_280836-6013_435017" : "node-I6016_3416720-6013_280836-6013_435017"}>
              <div className="flex-none rotate-[-44.16deg] w-full">
                <div className="content-stretch flex flex-col items-start relative w-full" data-name="Aspect ratio keeper # Additionally rotated Auto Layout">
                  <div className="flex h-[361.681px] items-center justify-center relative shrink-0 w-full" id={isScreenshareAndDefault ? "node-I6016_3416732-6013_280836-6013_435018" : "node-I6016_3416720-6013_280836-6013_435018"}>
                    <div className="flex-none rotate-[31.06deg] w-full">
                      <div className="content-stretch flex flex-col items-start relative w-full" data-name="Aspect ratio keeper # Additionally rotated Auto Layout">
                        <div className="flex h-[277.662px] items-center justify-center relative shrink-0 w-full" id={isScreenshareAndDefault ? "node-I6016_3416732-6013_280836-6013_435019" : "node-I6016_3416720-6013_280836-6013_435019"}>
                          <div className="flex-none rotate-[44.66deg] w-full">
                            <div className="content-stretch flex flex-col items-start relative w-full" data-name="Aspect ratio keeper # Additionally rotated Auto Layout">
                              <div className="flex h-[153.189px] items-center justify-center relative shrink-0 w-full" id={isScreenshareAndDefault ? "node-I6016_3416732-6013_280836-6013_435020" : "node-I6016_3416720-6013_280836-6013_435020"}>
                                <div className="flex-none rotate-[-140.34deg] w-full">
                                  <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" id={isScreenshareAndDefault ? "node-I6016_3416732-6013_280837" : "node-I6016_3416720-6013_280837"} data-name="Avatar">
            <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" id={isScreenshareAndDefault ? "node-I6016_3416732-6013_280837-6013_280887" : "node-I6016_3416720-6013_280837-6013_280887"}>
              KA
            </p>
          </div>
          <div className="absolute inset-0" id={isScreenshareAndDefault ? "node-I6016_3416732-6013_280838" : "node-I6016_3416720-6013_280838"} data-name="Image">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={isScreenshareAndDefault ? imgImage3 : imgImage} />
          </div>
          <div className="absolute bg-[var(--secondary\/dim,#293042)] content-stretch flex items-center justify-center p-[8px] right-[8px] rounded-[20px] size-[32px] top-[8px]" id={isScreenshareAndDefault ? "node-I6016_3416732-6013_280840" : "node-I6016_3416720-6013_280840"} data-name="Container/Mic">
            <div className="relative shrink-0 size-[16px]" id={isScreenshareAndDefault ? "node-I6016_3416732-6013_280841" : "node-I6016_3416720-6013_280841"} data-name="Icon/Mic">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
            </div>
          </div>
        </div>
      )}
      {is3AndDefault && (
        <div className="bg-[var(--background\/dim,black)] content-stretch flex items-end p-[2.628px] relative shrink-0 w-[240px]" data-node-id="6016:3416726" data-name="Tiles">
          <div className="content-stretch flex gap-[3.942px] h-[145px] items-center justify-center relative shrink-0 w-[237px]" data-node-id="6016:3416727" data-name="Container">
            <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,2.628px)]" data-node-id="6016:3416728" data-name="Tile/01">
              <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6016:3416728;6013:280836" data-name="Aspect Ratio">
                <div className="flex h-[22.172px] items-center justify-center relative shrink-0 w-full" data-node-id="I6016:3416728;6013:280836;6013:435024">
                  <div className="flex-none rotate-[-34.23deg] w-full">
                    <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,1.9708027839660645px)] items-center justify-center left-1/2 p-[var(--spacing\/3,1.971px)] rounded-[80px] size-[14.453px] top-1/2" data-node-id="I6016:3416728;6013:280837" data-name="Avatar">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[6.569px] not-italic relative shrink-0 text-[5.58px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6016:3416728;6013:280837;6013:280887">
                  KA
                </p>
              </div>
              <div className="absolute inset-0" data-node-id="I6016:3416728;6013:280838" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
              </div>
            </div>
            <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,2.628px)]" data-node-id="6016:3416729" data-name="Tile/01">
              <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6016:3416729;6013:280836" data-name="Aspect Ratio">
                <div className="flex h-[22.172px] items-center justify-center relative shrink-0 w-full" data-node-id="I6016:3416729;6013:280836;6013:435024">
                  <div className="flex-none rotate-[-34.23deg] w-full">
                    <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,1.9708027839660645px)] items-center justify-center left-1/2 p-[var(--spacing\/3,1.971px)] rounded-[80px] size-[14.453px] top-1/2" data-node-id="I6016:3416729;6013:280837" data-name="Avatar">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[6.569px] not-italic relative shrink-0 text-[5.58px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6016:3416729;6013:280837;6013:280887">
                  KA
                </p>
              </div>
              <div className="absolute inset-0" data-node-id="I6016:3416729;6013:280838" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
              </div>
            </div>
            <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,2.628px)]" data-node-id="6016:3416730" data-name="Tile/01">
              <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6016:3416730;6013:280836" data-name="Aspect Ratio">
                <div className="flex h-[22.172px] items-center justify-center relative shrink-0 w-full" data-node-id="I6016:3416730;6013:280836;6013:435024">
                  <div className="flex-none rotate-[-34.23deg] w-full">
                    <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,1.9708027839660645px)] items-center justify-center left-1/2 p-[var(--spacing\/3,1.971px)] rounded-[80px] size-[14.453px] top-1/2" data-node-id="I6016:3416730;6013:280837" data-name="Avatar">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[6.569px] not-italic relative shrink-0 text-[5.58px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6016:3416730;6013:280837;6013:280887">
                  KA
                </p>
              </div>
              <div className="absolute inset-0" data-node-id="I6016:3416730;6013:280838" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage2} />
              </div>
              <div className="absolute bg-[var(--secondary\/dim,#293042)] content-stretch flex items-center justify-center p-[1.314px] right-[1.31px] rounded-[20px] size-[5.255px] top-[1.31px]" data-node-id="I6016:3416730;6013:280840" data-name="Container/Mic">
                <div className="relative shrink-0 size-[2.628px]" data-node-id="I6016:3416730;6013:280841" data-name="Icon/Mic">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic1} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PiPMobileInstanceTable() {
  return (
    <div className="relative size-full" data-node-id="6012:54142" data-name="PiP/Mobile Instance Table">
      <div className="absolute border border-[#9747ff] border-dashed content-stretch flex flex-col items-end left-[83px] rounded-[5px] top-[25px]" data-node-id="6012:54143" data-name="Instances">
        <div className="content-stretch flex h-[199px] items-center relative shrink-0" data-node-id="6012:54144" data-name="Row">
          <div className="border-[#9747ff] border-b border-dashed content-stretch flex h-full items-center justify-center relative shrink-0 w-[288px]" data-node-id="6012:54145" data-name="Instance">
            <PiPMobile className="bg-[var(--background\/dim,black)] content-stretch flex flex-col gap-[var(--$2,8px)] h-[151px] items-start overflow-clip relative rounded-[var(--radius\/1,8px)] shrink-0 w-[81px]" />
          </div>
        </div>
        <div className="content-stretch flex h-[199px] items-center relative shrink-0" data-node-id="6012:54147" data-name="Row">
          <div className="border-[#9747ff] border-b border-dashed content-stretch flex h-full items-center justify-center relative shrink-0 w-[288px]" data-node-id="6012:54148" data-name="Instance">
            <div className="bg-[var(--background\/dim,black)] content-stretch flex flex-col gap-[var(--$2,8px)] h-[151px] items-start overflow-clip relative rounded-[var(--radius\/1,8px)] shrink-0 w-[240px]" data-node-id="6012:54149" data-name="PiP/Mobile">
              <div className="content-stretch flex flex-[1_0_0] gap-[5.255px] items-center min-h-px relative w-full" data-node-id="I6012:54149;6016:3416722" data-name="Unit">
                <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,3.504px)]" data-node-id="I6012:54149;6016:3416723" data-name="Tile/01">
                  <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6012:54149;6016:3416723;6013:280836" data-name="Aspect Ratio">
                    <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6012:54149;6016:3416723;6013:280836;6013:435024">
                      <div className="flex-none rotate-[-34.23deg] w-full">
                        <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                      </div>
                    </div>
                  </div>
                  <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing\/3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6012:54149;6016:3416723;6013:280837" data-name="Avatar">
                    <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:54149;6016:3416723;6013:280837;6013:280887">
                      KA
                    </p>
                  </div>
                  <div className="absolute inset-0" data-node-id="I6012:54149;6016:3416723;6013:280838" data-name="Image">
                    <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
                  </div>
                </div>
                <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,3.504px)]" data-node-id="I6012:54149;6016:3416724" data-name="Tile/01">
                  <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6012:54149;6016:3416724;6013:280836" data-name="Aspect Ratio">
                    <div className="flex h-[29.562px] items-center justify-center relative shrink-0 w-full" data-node-id="I6012:54149;6016:3416724;6013:280836;6013:435024">
                      <div className="flex-none rotate-[-34.23deg] w-full">
                        <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                      </div>
                    </div>
                  </div>
                  <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,2.6277371048927307px)] items-center justify-center left-1/2 p-[var(--spacing\/3,2.628px)] rounded-[80px] size-[19.27px] top-1/2" data-node-id="I6012:54149;6016:3416724;6013:280837" data-name="Avatar">
                    <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[8.759px] not-italic relative shrink-0 text-[7.45px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:54149;6016:3416724;6013:280837;6013:280887">
                      KA
                    </p>
                  </div>
                  <div className="absolute inset-0" data-node-id="I6012:54149;6016:3416724;6013:280838" data-name="Image">
                    <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex h-[199px] items-center relative shrink-0" data-node-id="6012:54150" data-name="Row">
          <div className="border-[#9747ff] border-b border-dashed content-stretch flex h-full items-center justify-center relative shrink-0 w-[288px]" data-node-id="6012:54151" data-name="Instance">
            <PiPMobile className="bg-[var(--background\/dim,black)] content-stretch flex flex-col gap-[var(--$2,8px)] h-[151px] items-start overflow-clip relative rounded-[var(--radius\/1,8px)] shrink-0 w-[240px]" peers="3" />
          </div>
        </div>
        <div className="content-stretch flex h-[199px] items-center relative shrink-0" data-node-id="6012:54153" data-name="Row">
          <div className="content-stretch flex h-full items-center justify-center relative shrink-0 w-[288px]" data-node-id="6012:54154" data-name="Instance">
            <PiPMobile className="bg-[var(--background\/dim,black)] content-stretch flex flex-col gap-[var(--$2,8px)] h-[151px] items-start overflow-clip relative rounded-[var(--radius\/1,8px)] shrink-0 w-[81px]" peers="Screenshare" />
          </div>
        </div>
      </div>
      <div className="absolute contents left-0 top-0" data-node-id="6012:54156" data-name="Labels">
        <div className="absolute content-stretch flex h-[179px] items-center justify-end left-[28px] overflow-clip pr-[5px] top-[35px]" data-node-id="6012:54157" data-name="Label">
          <p className="[word-break:break-word] font-['Inter:Medium'] font-medium leading-[normal] not-italic relative shrink-0 text-[#9747ff] text-[12px] whitespace-nowrap" data-node-id="6012:54158">
            Peers: 1
          </p>
        </div>
        <div className="absolute content-stretch flex h-[179px] items-center justify-end left-[26px] overflow-clip pr-[5px] top-[234px]" data-node-id="6012:54159" data-name="Label">
          <p className="[word-break:break-word] font-['Inter:Medium'] font-medium leading-[normal] not-italic relative shrink-0 text-[#9747ff] text-[12px] whitespace-nowrap" data-node-id="6012:54160">
            Peers: 2
          </p>
        </div>
        <div className="absolute content-stretch flex h-[179px] items-center justify-end left-[25px] overflow-clip pr-[5px] top-[433px]" data-node-id="6012:54161" data-name="Label">
          <p className="[word-break:break-word] font-['Inter:Medium'] font-medium leading-[normal] not-italic relative shrink-0 text-[#9747ff] text-[12px] whitespace-nowrap" data-node-id="6012:54162">
            Peers: 3
          </p>
        </div>
        <div className="absolute content-stretch flex h-[179px] items-center justify-end left-0 overflow-clip pr-[5px] top-[632px]" data-node-id="6012:54163" data-name="Label">
          <p className="[word-break:break-word] font-['Inter:Medium'] font-medium leading-[normal] not-italic relative shrink-0 text-[#9747ff] text-[12px] whitespace-nowrap" data-node-id="6012:54164">
            Screenshare
          </p>
        </div>
        <div className="absolute content-stretch flex flex-col items-center justify-end left-[93px] overflow-clip pb-[5px] top-0 w-[268px]" data-node-id="6012:54165" data-name="Label">
          <p className="[word-break:break-word] font-['Inter:Medium'] font-medium leading-[normal] not-italic relative shrink-0 text-[#9747ff] text-[12px] whitespace-nowrap" data-node-id="6012:54166">
            Default
          </p>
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

These styles are contained in the design: Desktop/Heading 4-Semibold-34px: Font(family: "Inter", style: Semi Bold, size: 34, weight: 600, lineHeight: 40, letterSpacing: 0.25).

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
