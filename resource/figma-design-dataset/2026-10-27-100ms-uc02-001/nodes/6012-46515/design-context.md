const imgImage = "../../assets/b057d86729dfa591353e7620f1f02eb2b1d6560e5edcea0359f7826f6804fb0a.png";
const imgImage1 = "../../assets/62565362e5c77cd20444b0726229aa71dce391f7d9a52cd83755052b64e4c368.png";
const imgImage2 = "../../assets/3ae84b2f7f046c243ad265b99317aa71fe85251a026ba663a7ab00ad17095660.png";
const imgIconMic = "../../assets/061b9bc588a8c5919f63423e57d20b95c98416108677bb89d1c48c1458546db9.svg";
const imgIcon = "../../assets/93585e3f3e1e1061d6297f52e96a704d3f45e69e7b60d28a2aa1cc40eaea2c90.svg";
const imgOutlineChevronLeft = "../../assets/8bdb98583c332df47dbb0a087e40509db7be5cee812d47e3b6a8987e0bface48.svg";
const imgKey = "../../assets/81fab407fd24c1d6e7f02f5a3eac6d1ff606751b6b93281ab8d6624c0f3f0823.svg";
const imgKey1 = "../../assets/f71a785ccd27cb80411cff864fd4e518c23fb1efb4cbb7602f9a2dd45d7f5043.svg";
const imgIconEmoji = "../../assets/91a3623ebf582b611283cc0b4534d2bc334e6e68db9ba6412b9a25dd336e1d7b.svg";
const imgIconDictation = "../../assets/1be4ee3da7b6ab04249685b479348093b81cdf7c8955cb0338a551b01b1861c5.svg";
const imgIcon1 = "../../assets/e38e25d2e3037bdabc7d0a1faef721dc70f42e7a9be9108d8a408981d13efdcb.svg";
const imgIcon2 = "../../assets/dd27f53e3ea54fdfa8b59fb1e1ddbdb102a7f184c31e38fe968f6631ddc4598e.svg";
const imgIcon3 = "../../assets/06056d315964cdee4fbdea625f81e7c81b5b0a48c450609ff53f4c1900f2f9f7.svg";
const imgIcon4 = "../../assets/0d54e44d24112bffc42b6b29b9efe610060a348c8b7626bc727721777944fdbd.svg";
const imgIcon5 = "../../assets/3d071cda1c2bd247a95884773328bd142049cf8f9443478e2cffae8c1c964ca4.svg";
const imgIBeam = "../../assets/a9c198ef25732a52d4a4e4ca27841f03bea60ec02b9414b8319e13e5a2a8e9f7.svg";

type KeyContainerProps = {
  className?: string;
  color?: "Primary" | "Secondary";
  darkMode?: "True";
};

function KeyContainer({ className, color = "Primary", darkMode = "True" }: KeyContainerProps) {
  const isTrueAndSecondary = darkMode === "True" && color === "Secondary";
  return <div className={className || `h-[42px] relative rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)] w-[32px] ${isTrueAndSecondary ? "bg-[#474747]" : "bg-[#6b6b6b]"}`} id={isTrueAndSecondary ? "node-6012_45432" : "node-6012_45431"} />;
}

export default function EnterName() {
  return (
    <div className="bg-[var(--background\/dim,black)] content-stretch flex flex-col gap-[32px] items-start pb-[16px] pt-[24px] px-[8px] relative size-full" data-node-id="6012:46515" data-name="Enter Name">
      <div className="absolute bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col h-[852px] items-start left-0 overflow-clip rounded-[var(--radius\/2,16px)] top-0 w-[393px]" data-node-id="6012:46516" data-name="Video Tile">
        <div className="flex flex-[1_0_0] items-center justify-center min-h-px relative w-full" data-node-id="I6012:46516;6013:280849" style={{ containerType: "size" }}>
          <div className="-rotate-90 flex-none h-[100cqw] w-[100cqh]">
            <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative size-full" data-name="Aspect Ratio">
              <div className="flex h-[180px] items-center justify-center relative shrink-0 w-full" data-node-id="I6012:46516;6013:280849;39:135">
                <div className="-rotate-45 flex-none w-full">
                  <div className="content-stretch flex h-[240px] items-start relative w-full" data-name="Aspect ratio keeper # Additionally 45º rotated Auto Layout">
                    <div className="flex h-full items-center justify-center relative shrink-0 w-[14.559px]" data-node-id="I6012:46516;6013:280849;39:136">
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
        <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6012:46516;6013:280850" data-name="Avatar">
          <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:46516;6013:280850;6013:280887">
            KA
          </p>
        </div>
        <div className="absolute inset-0" data-node-id="I6012:46516;6013:280851" data-name="Image">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
        </div>
        <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex items-center justify-center px-[8px] py-[4px] right-[8px] rounded-[8px] size-[28px]" data-node-id="I6012:46516;6013:280854" data-name="Container/Menu">
          <div className="relative shrink-0 size-[20px]" data-node-id="I6012:46516;6013:280855" data-name="Icon/Mic">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
          </div>
        </div>
      </div>
      <div className="absolute bg-gradient-to-b from-[41.667%] from-black h-[216px] left-0 to-[rgba(0,0,0,0)] top-0 w-[393px]" data-node-id="6012:46517" />
      <div className="content-stretch flex flex-col gap-[16px] items-center relative shrink-0 w-[377px]" data-node-id="6012:46518">
        <div className="content-stretch flex items-center relative shrink-0" data-node-id="6012:46519" data-name="Logo / Generic">
          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="I6012:46519;6012:265665">
            <div className="bg-[var(--primary\/bright,#538dff)] col-1 h-[32px] ml-[14.44px] mt-0 relative row-1 w-[3.122px]" data-node-id="I6012:46519;6012:265688" />
            <div className="col-1 flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-1 w-[18.704px]" data-node-id="I6012:46519;6012:265689">
              <div className="flex-none rotate-30">
                <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
              </div>
            </div>
            <div className="col-1 flex h-[3.122px] items-center justify-center ml-0 mt-[14.44px] relative row-1 w-[32px]" data-node-id="I6012:46519;6012:265690">
              <div className="flex-none rotate-90">
                <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
              </div>
            </div>
            <div className="col-1 flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-1 w-[29.274px]" data-node-id="I6012:46519;6012:265691">
              <div className="flex-none rotate-120">
                <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
              </div>
            </div>
            <div className="col-1 flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-1 w-[18.704px]" data-node-id="I6012:46519;6012:265692">
              <div className="flex-none rotate-150">
                <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
              </div>
            </div>
            <div className="col-1 flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-1 w-[29.274px]" data-node-id="I6012:46519;6012:265693">
              <div className="flex-none rotate-60">
                <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
              </div>
            </div>
          </div>
        </div>
        <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-center justify-center not-italic relative shrink-0 text-center w-[345px] whitespace-nowrap" data-node-id="6012:46520" data-name="Container/Title and Description">
          <p className="font-['Inter:Semi_Bold'] font-semibold leading-[32px] relative shrink-0 text-[24px] text-[color:var(--on-surface\/high,#eff0fa)]" data-node-id="6012:46521">
            Get Started
          </p>
          <p className="font-['Inter:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[0.25px]" data-node-id="6012:46522">
            Setup your audio and video before joining
          </p>
        </div>
        <div className="content-stretch flex gap-[8px] items-start justify-center relative shrink-0" data-node-id="6012:46523" data-name="Unit">
          <div className="bg-[var(--alert\/error\/default,#c74e5b)] border border-[var(--alert\/error\/default,#c74e5b)] border-solid content-stretch flex gap-[4px] h-[40px] items-center justify-center pl-[8px] pr-[12px] py-[8px] relative rounded-[20px] shrink-0" data-node-id="6012:46524" data-name="Chip">
            <div className="relative shrink-0 size-[20px]" data-node-id="6012:46525" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
            </div>
            <div className="content-stretch flex items-start relative shrink-0" data-node-id="6012:46526" data-name="Text Container">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="6012:46527">
                LIVE
              </p>
            </div>
          </div>
          <div className="bg-[var(--surface\/default,#191b23)] border border-[var(--border\/default,#1d1f27)] border-solid content-stretch flex h-[40px] items-center justify-center p-[var(--$2,8px)] relative rounded-[var(--radius\/5,40px)] shrink-0" data-node-id="6012:46529" data-name="Chip">
            <div className="content-stretch flex items-start px-[8px] relative shrink-0" data-node-id="I6012:46529;6012:265238" data-name="Text Container">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:46529;6012:265239">
                23 others in session
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col items-start min-h-px opacity-0 overflow-clip relative rounded-[var(--radius\/2,16px)] w-full" data-node-id="6012:46530" data-name="Video Tile">
        <div className="flex flex-[1_0_0] items-center justify-center min-h-px relative w-full" data-node-id="I6012:46530;6013:280849" style={{ containerType: "size" }}>
          <div className="-rotate-90 flex-none h-[100cqw] w-[100cqh]">
            <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative size-full" data-name="Aspect Ratio">
              <div className="flex h-[180px] items-center justify-center relative shrink-0 w-full" data-node-id="I6012:46530;6013:280849;39:135">
                <div className="-rotate-45 flex-none w-full">
                  <div className="content-stretch flex h-[240px] items-start relative w-full" data-name="Aspect ratio keeper # Additionally 45º rotated Auto Layout">
                    <div className="flex h-full items-center justify-center relative shrink-0 w-[14.559px]" data-node-id="I6012:46530;6013:280849;39:136">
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
        <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6012:46530;6013:280850" data-name="Avatar">
          <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:46530;6013:280850;6013:280887">
            KA
          </p>
        </div>
        <div className="absolute inset-0" data-node-id="I6012:46530;6013:280851" data-name="Image">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
        </div>
        <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex items-center justify-center px-[8px] py-[4px] right-[8px] rounded-[8px] size-[28px]" data-node-id="I6012:46530;6013:280854" data-name="Container/Menu">
          <div className="relative shrink-0 size-[20px]" data-node-id="I6012:46530;6013:280855" data-name="Icon/Mic">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
          </div>
        </div>
        <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] h-[28px] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px] w-[70px]" data-node-id="I6012:46530;6013:280857" data-name="Name Tag" />
      </div>
      <div className="h-[48px] relative shrink-0 w-full" data-node-id="6012:46531" />
      <button className="absolute content-stretch cursor-pointer flex items-start left-[16px] top-[16px]" data-node-id="6012:46532" data-name="Action Icon/Mweb">
        <div className="bg-[var(--surface\/default,#191b23)] content-stretch flex items-start p-[8px] relative rounded-[40px] shrink-0" data-node-id="I6012:46532;1616:104627" data-name="Button">
          <div className="relative shrink-0 size-[24px]" data-node-id="I6012:46532;1616:104628" data-name="Chevron/Left">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineChevronLeft} />
          </div>
        </div>
      </button>
      <div className="-translate-x-1/2 absolute backdrop-blur-[54.366px] bg-[rgba(21,21,21,0.85)] bottom-0 h-[291px] left-[calc(50%+0.5px)] w-[393px]" data-node-id="6012:46533" data-name="Alphabetic Keyboard">
        <div className="absolute bottom-0 h-[34px] left-0 right-0" data-node-id="I6012:46533;107:6275" data-name="Home Indicator">
          <div className="-translate-x-1/2 absolute bg-white bottom-[8px] h-[5px] left-[calc(50%+0.5px)] rounded-[100px] w-[134px]" data-node-id="I6012:46533;107:6275;36:10050" data-name="Home Indicator" />
        </div>
        <div className="absolute h-[42px] left-[5px] right-[5px] top-[8px]" data-node-id="I6012:46533;107:6276" data-name="Top Row">
          <div className="absolute h-[42px] left-0 right-[calc(90%+4.5px)] top-0" data-node-id="I6012:46533;107:6277" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6277;107:5015">
              <p className="leading-[34px]">q</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(10%+0.5px)] right-[calc(80%+4px)] top-0" data-node-id="I6012:46533;107:6278" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6278;107:5015">
              <p className="leading-[34px]">w</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(20%+1px)] right-[calc(70%+3.5px)] top-0" data-node-id="I6012:46533;107:6279" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6279;107:5015">
              <p className="leading-[34px]">e</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(30%+1.5px)] right-[calc(60%+3px)] top-0" data-node-id="I6012:46533;107:6280" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6280;107:5015">
              <p className="leading-[34px]">r</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(40%+2px)] right-[calc(50%+2.5px)] top-0" data-node-id="I6012:46533;107:6281" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6281;107:5015">
              <p className="leading-[34px]">t</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(50%+2.5px)] right-[calc(40%+2px)] top-0" data-node-id="I6012:46533;107:6282" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6282;107:5015">
              <p className="leading-[34px]">y</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(60%+3px)] right-[calc(30%+1.5px)] top-0" data-node-id="I6012:46533;107:6283" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6283;107:5015">
              <p className="leading-[34px]">u</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(70%+3.5px)] right-[calc(20%+1px)] top-0" data-node-id="I6012:46533;107:6284" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6284;107:5015">
              <p className="leading-[34px]">i</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(80%+4px)] right-[calc(10%+0.5px)] top-0" data-node-id="I6012:46533;107:6285" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6285;107:5015">
              <p className="leading-[34px]">o</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(90%+4.5px)] right-0 top-0" data-node-id="I6012:46533;107:6286" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6286;107:5015">
              <p className="leading-[34px]">p</p>
            </div>
          </div>
        </div>
        <div className="absolute h-[42px] left-[24px] right-[23px] top-[62px]" data-node-id="I6012:46533;107:6287" data-name="Middle Row">
          <div className="absolute h-[42px] left-0 right-[calc(88.89%+4.44px)] top-0" data-node-id="I6012:46533;107:6288" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6288;107:5015">
              <p className="leading-[34px]">a</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(11.11%+0.56px)] right-[calc(77.78%+3.89px)] top-0" data-node-id="I6012:46533;107:6289" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6289;107:5015">
              <p className="leading-[34px]">s</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(22.22%+1.11px)] right-[calc(66.67%+3.33px)] top-0" data-node-id="I6012:46533;107:6290" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6290;107:5015">
              <p className="leading-[34px]">d</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(33.33%+1.67px)] right-[calc(55.56%+2.78px)] top-0" data-node-id="I6012:46533;107:6291" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6291;107:5015">
              <p className="leading-[34px]">f</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(44.44%+2.22px)] right-[calc(44.44%+2.22px)] top-0" data-node-id="I6012:46533;107:6292" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6292;107:5015">
              <p className="leading-[34px]">g</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(55.56%+2.78px)] right-[calc(33.33%+1.67px)] top-0" data-node-id="I6012:46533;107:6293" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6293;107:5015">
              <p className="leading-[34px]">h</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(66.67%+3.33px)] right-[calc(22.22%+1.11px)] top-0" data-node-id="I6012:46533;107:6294" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6294;107:5015">
              <p className="leading-[34px]">j</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(77.78%+3.89px)] right-[calc(11.11%+0.56px)] top-0" data-node-id="I6012:46533;107:6295" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6295;107:5015">
              <p className="leading-[34px]">k</p>
            </div>
          </div>
          <div className="absolute h-[42px] left-[calc(88.89%+4.44px)] right-0 top-0" data-node-id="I6012:46533;107:6296" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6296;107:5015">
              <p className="leading-[34px]">l</p>
            </div>
          </div>
        </div>
        <div className="absolute h-[42px] left-[5px] right-[4px] top-[118px]" data-node-id="I6012:46533;107:6297" data-name="Bottom Row">
          <div className="absolute left-0 size-[42px] top-0" data-node-id="I6012:46533;107:6298" data-name="_Key">
            <div className="absolute inset-[0_0_-2.38%_0]">
              <img alt="" className="block max-w-none size-full" src={imgKey} />
            </div>
          </div>
          <div className="absolute h-[42px] left-[56px] right-[56px] top-0" data-node-id="I6012:46533;107:6299" data-name="Letters">
            <div className="absolute h-[42px] left-0 right-[calc(85.71%+4.29px)] top-0" data-node-id="I6012:46533;107:6300" data-name="_Key">
              <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
              <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6300;107:5015">
                <p className="leading-[34px]">z</p>
              </div>
            </div>
            <div className="absolute h-[42px] left-[calc(14.29%+0.71px)] right-[calc(71.43%+3.57px)] top-0" data-node-id="I6012:46533;107:6301" data-name="_Key">
              <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
              <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6301;107:5015">
                <p className="leading-[34px]">x</p>
              </div>
            </div>
            <div className="absolute h-[42px] left-[calc(28.57%+1.43px)] right-[calc(57.14%+2.86px)] top-0" data-node-id="I6012:46533;107:6302" data-name="_Key">
              <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
              <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6302;107:5015">
                <p className="leading-[34px]">c</p>
              </div>
            </div>
            <div className="absolute h-[42px] left-[calc(42.86%+2.14px)] right-[calc(42.86%+2.14px)] top-0" data-node-id="I6012:46533;107:6303" data-name="_Key">
              <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
              <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6303;107:5015">
                <p className="leading-[34px]">v</p>
              </div>
            </div>
            <div className="absolute h-[42px] left-[calc(57.14%+2.86px)] right-[calc(28.57%+1.43px)] top-0" data-node-id="I6012:46533;107:6304" data-name="_Key">
              <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
              <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6304;107:5015">
                <p className="leading-[34px]">b</p>
              </div>
            </div>
            <div className="absolute h-[42px] left-[calc(71.43%+3.57px)] right-[calc(14.29%+0.71px)] top-0" data-node-id="I6012:46533;107:6305" data-name="_Key">
              <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
              <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6305;107:5015">
                <p className="leading-[34px]">n</p>
              </div>
            </div>
            <div className="absolute h-[42px] left-[calc(85.71%+4.29px)] right-0 top-0" data-node-id="I6012:46533;107:6306" data-name="_Key">
              <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
              <div className="-translate-y-full [word-break:break-word] absolute flex flex-col font-['SF_Pro_Display:Regular'] justify-end leading-[0] left-0 not-italic right-0 text-[26px] text-center text-white top-[calc(50%+14px)] tracking-[0.364px]" data-node-id="I6012:46533;107:6306;107:5015">
                <p className="leading-[34px]">m</p>
              </div>
            </div>
          </div>
          <div className="absolute right-0 size-[42px] top-0" data-node-id="I6012:46533;107:6307" data-name="_Key">
            <div className="absolute inset-[0_0_-2.38%_0]">
              <img alt="" className="block max-w-none size-full" src={imgKey1} />
            </div>
          </div>
        </div>
        <div className="absolute content-stretch flex gap-[6px] items-start left-[5px] right-[5px] top-[174px]" data-node-id="I6012:46533;107:6308" data-name="Bottom Row">
          <div className="h-[42px] relative shrink-0 w-[85.5px]" data-node-id="I6012:46533;107:6309" data-name="_Key">
            <div className="absolute bg-[#474747] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" data-node-id="I6012:46533;107:6309;107:5014" data-name="_Key Container" />
            <div className="-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['SF_Pro_Text:Regular'] justify-center leading-[0] left-0 not-italic right-0 text-[16px] text-center text-white top-1/2 tracking-[-0.32px]" data-node-id="I6012:46533;107:6309;107:5015">
              <p className="leading-[21px]">123</p>
            </div>
          </div>
          <div className="flex-[1_0_0] h-[42px] min-w-px relative" data-node-id="I6012:46533;107:6310" data-name="_Key">
            <KeyContainer className="absolute bg-[#6b6b6b] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" />
            <div className="-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['SF_Pro_Text:Regular'] justify-center leading-[0] left-0 not-italic right-0 text-[16px] text-center text-white top-1/2 tracking-[-0.32px]" data-node-id="I6012:46533;107:6310;107:5015">
              <p className="leading-[21px]">space</p>
            </div>
          </div>
          <div className="h-[42px] relative shrink-0 w-[85.5px]" data-node-id="I6012:46533;107:6311" data-name="_Key">
            <div className="absolute bg-[#474747] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.3)]" data-node-id="I6012:46533;107:6311;107:5014" data-name="_Key Container" />
            <div className="-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['SF_Pro_Text:Regular'] justify-center leading-[0] left-0 not-italic right-0 text-[16px] text-center text-white top-1/2 tracking-[-0.32px]" data-node-id="I6012:46533;107:6311;107:5015">
              <p className="leading-[21px]">return</p>
            </div>
          </div>
        </div>
        <div className="absolute content-stretch flex h-[27px] items-center justify-between left-[24px] right-[24px] top-[233px]" data-node-id="I6012:46533;107:16358" data-name="Emoji & Dictation">
          <div className="relative shrink-0 size-[26.5px]" data-node-id="I6012:46533;107:16359" data-name="Icon / Emoji">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconEmoji} />
          </div>
          <div className="h-[24.998px] relative shrink-0 w-[15px]" data-node-id="I6012:46533;107:16360" data-name="Icon / Dictation">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconDictation} />
          </div>
        </div>
      </div>
      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col gap-[var(--$2,16px)] items-center left-[calc(50%+0.5px)] pb-[var(--spacing\/4,32px)] pt-[var(--$2,16px)] px-[var(--$2,16px)] rounded-tl-[16px] rounded-tr-[16px] top-[calc(50%+63.5px)] w-[393px]" data-node-id="6012:46534" data-name="Bottom Bar/Preview">
        <div className="content-stretch flex items-start justify-between relative shrink-0 w-full" data-node-id="I6012:46534;6012:265781" data-name="Unit">
          <div className="content-stretch flex gap-[var(--$2,16px)] items-center relative shrink-0" data-node-id="I6012:46534;6012:265782" data-name="General Controls">
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:46534;6012:265783" data-name="Action Button/Mobile">
              <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:46534;6012:265783;6012:268318" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:46534;6012:265783;6012:268319" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:46534;6012:265784" data-name="Action Button/Mobile">
              <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:46534;6012:265784;6012:268318" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:46534;6012:265784;6012:268319" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:46534;6012:265785" data-name="Action Button/Mobile">
              <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:46534;6012:265785;6012:268318" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:46534;6012:265785;6012:268319" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:46534;6012:265786" data-name="Action Button/Mobile">
              <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:46534;6012:265786;6012:268318" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:46534;6012:265786;6012:268319" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon4} />
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:46534;6012:265787" data-name="Action Button/Mobile">
            <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:46534;6012:265787;6012:268318" data-name="Icon Button">
              <div className="relative shrink-0 size-[24px]" data-node-id="I6012:46534;6012:265787;6012:268319" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon5} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex gap-[16px] items-start relative shrink-0 w-[358px]" data-node-id="I6012:46534;6012:265788" data-name="Container/Name Input">
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[var(--$2,8px)] items-start justify-center min-w-px relative" data-node-id="I6012:46534;6012:265789" data-name="Input Field">
            <div className="bg-[var(--surface\/default,#191b23)] border-2 border-[var(--primary\/default,#2572ed)] border-solid content-stretch flex gap-[var(--spacing\/4,16px)] h-[48px] items-center px-[var(--spacing\/4,16px)] py-[var(--spacing\/3,12px)] relative rounded-[var(--radius\/1,8px)] shrink-0 w-full" data-node-id="I6012:46534;6012:265789;6012:272927" data-name="Input Box">
              <div className="content-stretch flex flex-[1_0_0] gap-[4px] items-center min-w-px relative" data-node-id="I6012:46534;6012:265789;6012:272927;6012:272906" data-name="Text">
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.5px] whitespace-nowrap" data-node-id="I6012:46534;6012:265789;6012:272927;6012:272906;6293:59770">
                  Karen
                </p>
                <div className="flex h-[24px] items-center justify-center relative shrink-0 w-0" data-node-id="I6012:46534;6012:265789;6012:272927;6012:272906;6293:59771">
                  <div className="flex-none rotate-90">
                    <div className="h-0 relative w-[24px]" data-name="I Beam">
                      <div className="absolute inset-[-2px_0_0_0]">
                        <img alt="" className="block max-w-none size-full" src={imgIBeam} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-[var(--primary\/default,#2572ed)] content-stretch flex h-[48px] items-center justify-center px-[var(--spacing\/4,16px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:46534;6012:265790" data-name="Button">
            <div className="content-stretch flex gap-[var(--$2,8px)] items-start px-[var(--$2,8px)] relative shrink-0" data-node-id="I6012:46534;6012:265790;6012:268742" data-name="Text">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-primary\/high,white)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6012:46534;6012:265790;6012:268743">
                Join Now
              </p>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 h-[13px] left-[128px] w-[134px]" data-node-id="I6012:46534;6012:265791" data-name="image 2">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage2} />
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

These styles are contained in the design: Desktop/Heading 4-Semibold-34px: Font(family: "Inter", style: Semi Bold, size: 34, weight: 600, lineHeight: 40, letterSpacing: 0.25), Background/GradientDark: , Desktop/Heading 5-Semibold-24px: Font(family: "Inter", style: Semi Bold, size: 24, weight: 600, lineHeight: 32, letterSpacing: 0), Desktop/Body 2-Regular-14px: Font(family: "Inter", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0.25), Desktop/Body 2-Semibold-14px: Font(family: "Inter", style: Semi Bold, size: 14, weight: 600, lineHeight: 20, letterSpacing: 0.25), Default/Regular/Callout: Font(family: "SF Pro Text", style: Regular, size: 16, weight: 400, lineHeight: 21, letterSpacing: -0.3199999928474426), Desktop/Body 1-Regular-16px: Font(family: "Inter", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0.5), Desktop/Button-Semibold-16px: Font(family: "Inter", style: Semi Bold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0.5).

Component descriptions: The following components have usage descriptions or documentation links defined in Figma. These descriptions provide important context about the intended usage, best practices, and any constraints for each component. Follow these guidelines when implementing or using these components.

## Home Indicator
**Node ID:** 6012:45389

**Documentation:**
- [https://developer.apple.com/design/human-interface-guidelines/ios/bars/status-bars/](https://developer.apple.com/design/human-interface-guidelines/ios/bars/status-bars/)

## Action Button/Mobile
**Node ID:** 6012:268316

To be used in control bars and pre-join flows.

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
