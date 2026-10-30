const imgImage = "../../assets/02b0198920857a8efc35bf6459d4896d3c5f9efce48f5a5196ba1ecd1ddf4ee7.png";
const imgImage1 = "../../assets/554bb3fda9e81717c1807d54ac805371ab1f9bc25bb05b192d00575acb4b8ebb.png";
const imgImage2 = "../../assets/3ae84b2f7f046c243ad265b99317aa71fe85251a026ba663a7ab00ad17095660.png";
const imgIcon = "../../assets/86f06ad7067dfa9b8b07396ec5da86cc21198948009bfee187a561631035cfc3.svg";
const imgIcon1 = "../../assets/82c11b6e8f286820ca99d1ace081aa6defaaf4fd02dc431c4a33e8ad372e5c50.svg";
const imgIcon2 = "../../assets/3d071cda1c2bd247a95884773328bd142049cf8f9443478e2cffae8c1c964ca4.svg";
const imgIcon3 = "../../assets/6911945e89a35b1281b2fc53e8adefca5d2d940d3e336a095a40af672f0e9333.svg";
const imgIcon4 = "../../assets/b281e19a825d43948f2b5b5f95b9ea83a0f3675f48aa57481792a51c0700596a.svg";
const imgIcon5 = "../../assets/dd27f53e3ea54fdfa8b59fb1e1ddbdb102a7f184c31e38fe968f6631ddc4598e.svg";
const imgIcon6 = "../../assets/0819f1f3255c6793d7d5b352db11e03b3eea6b2de03d29c2bd4774e854f19443.svg";
const imgIcon7 = "../../assets/5018e4c1d77809c9630c8a817baafd986afc6223345a6b9bbe688b7f276aa478.svg";
const imgUnit = "../../assets/f9c310cc580786205812a6634b4257adfc94dcae5b91cd4292d9eaf9438cf17a.svg";
const imgOutlineSend = "../../assets/e0bf109429db92b6d2c7972e159521b978f12edf9db3450322d1be8170c88d7f.svg";
const imgIcon8 = "../../assets/899634291f6109dbb3c1686159fb15f1fb7bac219489fe3e3a7937d2afd58346.svg";
const imgOutlineClose = "../../assets/30b969ae1290c85262e98ef36972ae9caa982cac03685b5e642997a236681158.svg";
const imgDivider = "../../assets/f3b1afec5146205a32c9ea8d23f985076a82ebe8b73c31b0560998ad86739709.svg";
const imgIconTime = "../../assets/0d6832aa6764803f0761e25a2c480ad7d64ec2da7258459b7d98fb151bcf9869.svg";
const imgIconTime1 = "../../assets/994e2b66cd4469c6f04431490a4b07d105a8449db16e0e552a4442649bede0bc.svg";

function ScrimMobile({ className }: { className?: string }) {
  return <div className={className || "bg-[var(--background\\/dim,black)] h-[780px] opacity-48 relative w-[390px]"} data-node-id="6015:1228533" data-name="Scrim/Mobile" />;
}

export default function SessionMenu() {
  return (
    <div className="bg-[var(--background\/dim,black)] relative size-full" data-node-id="6012:90658" data-name="Session Menu">
      <div className="absolute bg-[var(--background\/dim,black)] content-stretch flex flex-col h-[852px] items-center justify-between left-0 top-0 w-[393px]" data-node-id="6012:90659" data-name="Call Screen">
        <div className="absolute bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col h-[766px] items-start left-0 overflow-clip rounded-[var(--radius\/2,16px)] top-[-2px] w-[393px]" data-node-id="6012:90660" data-name="Video Tile">
          <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6012:90660;6013:280836" data-name="Aspect Ratio">
            <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6012:90660;6013:280836;6013:435024">
              <div className="flex-none rotate-[-34.23deg] w-full">
                <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
              </div>
            </div>
          </div>
          <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6012:90660;6013:280837" data-name="Avatar">
            <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:90660;6013:280837;6013:280887">
              KA
            </p>
          </div>
          <div className="absolute inset-0" data-node-id="I6012:90660;6013:280838" data-name="Image">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
          </div>
          <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6012:90660;6013:280839" data-name="Name Tag">
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6012:90660;6013:280839;6013:280819" data-name="Unit">
              <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:90660;6013:280839;6013:280820">
                Karen A (You)
              </p>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-b content-stretch flex flex-col from-[38.543%] from-[rgba(0,0,0,0.64)] gap-[var(--$1,8px)] items-start justify-center overflow-clip relative shrink-0 to-[rgba(0,0,0,0)] w-[393px]" data-node-id="6012:90661" data-name="Top Bar/Mobile">
          <div className="h-[47px] relative shrink-0 w-[390px]" data-node-id="I6012:90661;6012:265888" data-name="image 1">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
          </div>
          <div className="content-stretch flex gap-[var(--$2,16px)] items-center pb-[var(--$2,16px)] px-[var(--$2,16px)] relative shrink-0 w-full" data-node-id="I6012:90661;6012:265889" data-name="Unit">
            <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-w-px relative" data-node-id="I6012:90661;6012:265890" data-name="Unit">
              <div className="content-stretch flex items-center relative shrink-0" data-node-id="I6012:90661;6012:265891" data-name="Logo / Generic">
                <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="I6012:90661;6012:265891;6012:265665">
                  <div className="bg-[var(--primary\/bright,#538dff)] col-1 h-[32px] ml-[14.44px] mt-0 relative row-1 w-[3.122px]" data-node-id="I6012:90661;6012:265891;6012:265688" />
                  <div className="col-1 flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-1 w-[18.704px]" data-node-id="I6012:90661;6012:265891;6012:265689">
                    <div className="flex-none rotate-30">
                      <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                    </div>
                  </div>
                  <div className="col-1 flex h-[3.122px] items-center justify-center ml-0 mt-[14.44px] relative row-1 w-[32px]" data-node-id="I6012:90661;6012:265891;6012:265690">
                    <div className="flex-none rotate-90">
                      <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                    </div>
                  </div>
                  <div className="col-1 flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-1 w-[29.274px]" data-node-id="I6012:90661;6012:265891;6012:265691">
                    <div className="flex-none rotate-120">
                      <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                    </div>
                  </div>
                  <div className="col-1 flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-1 w-[18.704px]" data-node-id="I6012:90661;6012:265891;6012:265692">
                    <div className="flex-none rotate-150">
                      <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                    </div>
                  </div>
                  <div className="col-1 flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-1 w-[29.274px]" data-node-id="I6012:90661;6012:265891;6012:265693">
                    <div className="flex-none rotate-60">
                      <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-center relative shrink-0" data-node-id="I6012:90661;6012:265895" data-name="Unit">
                <div className="bg-[var(--alert\/error\/default,#c74e5b)] content-stretch flex gap-[var(--$1,4px)] items-center px-[var(--$2,8px)] py-[var(--$1,4px)] relative rounded-[var(--radius\/0,4px)] shrink-0" data-node-id="I6012:90661;6012:265896" data-name="Badge">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[16px] not-italic relative shrink-0 text-[10px] text-[color:var(--base\/white,white)] tracking-[1.5px] uppercase whitespace-nowrap" data-node-id="I6012:90661;6012:265896;6012:270494">
                    LIVE
                  </p>
                </div>
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90661;6012:265897" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
                </div>
                <div className="bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex gap-[var(--$1,4px)] items-center px-[var(--$2,8px)] py-[var(--$1,4px)] relative rounded-[var(--radius\/0,4px)] shrink-0" data-node-id="I6012:90661;6012:265898" data-name="Badge">
                  <div className="relative shrink-0 size-[16px]" data-node-id="I6012:90661;6012:265898;6012:270493" data-name="Icon">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
                  </div>
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[16px] not-italic relative shrink-0 text-[10px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[1.5px] uppercase whitespace-nowrap" data-node-id="I6012:90661;6012:265898;6012:270494">
                    1.2K
                  </p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex gap-[var(--$2,16px)] items-center relative shrink-0" data-node-id="I6012:90661;6012:265899" data-name="Unit">
              <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90661;6012:265900" data-name="Action Button/Mobile">
                <div className="bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90661;6012:265900;6012:268332" data-name="Icon Button">
                  <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90661;6012:265900;6012:268333" data-name="Icon">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-[var(--background\/dim,black)] content-stretch flex flex-col gap-[var(--$2,16px)] items-center pb-[var(--spacing\/4,32px)] pt-[var(--$2,16px)] px-[var(--$2,16px)] relative shrink-0 w-[390px]" data-node-id="6012:90662" data-name="Bottom Bar/Mobile">
          <div className="content-stretch flex gap-[var(--spacing\/3,24px)] items-center justify-center relative shrink-0 w-full" data-node-id="I6012:90662;6012:265696" data-name="Unit">
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90662;6012:265697" data-name="Action Button/Mobile">
              <div className="bg-[var(--alert\/error\/default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90662;6012:265697;6012:268454" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90662;6012:265697;6012:268455" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90662;6012:265698" data-name="Action Button/Mobile">
              <div className="bg-[var(--surface\/brighter,#2e3038)] border border-[var(--surface\/brighter,#2e3038)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90662;6012:265698;6012:268424" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90662;6012:265698;6012:268425" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon4} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90662;6012:265699" data-name="Action Button/Mobile">
              <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90662;6012:265699;6012:268318" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90662;6012:265699;6012:268319" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon5} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90662;6012:265700" data-name="Action Button/Mobile">
              <div className="bg-[var(--surface\/brighter,#2e3038)] border border-[var(--surface\/brighter,#2e3038)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90662;6012:265700;6012:268424" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90662;6012:265700;6012:268425" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon6} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90662;6012:265701" data-name="Action Button/Mobile">
              <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90662;6012:265701;6012:268318" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90662;6012:265701;6012:268319" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon7} />
                </div>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 h-[13px] left-[129px] w-[134px]" data-node-id="I6012:90662;6012:265702" data-name="image 2">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage2} />
          </div>
        </div>
      </div>
      <ScrimMobile className="-translate-y-1/2 absolute bg-[var(--background\/dim,black)] h-[780px] left-[1.5px] opacity-24 top-[calc(50%+8px)] w-[393px]" />
      <div className="-translate-x-1/2 absolute bg-gradient-to-b bottom-[-64px] content-stretch flex flex-col from-[rgba(0,0,0,0)] gap-[var(--$1,8px)] h-[360px] isolate items-center justify-end left-1/2 overflow-clip to-[61.458%] to-[rgba(0,0,0,0.64)] w-[393px]" data-node-id="6012:90664" data-name="Chat/Mobile/Panel">
        <div className="content-stretch flex flex-col gap-[var(--$0,4px)] items-start px-[var(--$1,8px)] relative shrink-0 w-full z-[3]" data-node-id="I6012:90664;6016:2948558" data-name="Unit">
          <div className="content-stretch flex flex-col gap-[var(--$1,8px)] items-start mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-8px_54px] mask-size-[393px_254px] pb-[var(--$1,8px)] relative shrink-0 w-full" data-node-id="I6012:90664;6016:2948560" style={{ maskImage: `url("${imgUnit}")` }} data-name="Unit">
            <div className="content-stretch flex gap-[8px] items-start px-[var(--$1,8px)] relative shrink-0 w-full" data-node-id="I6012:90664;6016:2948561" data-name="Chat/Message">
              <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px relative" data-node-id="I6012:90664;6016:2948561;6108:83329" data-name="Unit">
                <div className="content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.64)] flex gap-[4px] items-center relative shrink-0 w-full" data-node-id="I6012:90664;6016:2948561;6108:83333" data-name="Unit">
                  <div className="content-stretch flex flex-[1_0_0] gap-[4px] items-center min-w-px relative" data-node-id="I6012:90664;6016:2948561;6108:83334" data-name="Unit">
                    <div className="[word-break:break-word] flex flex-[1_0_0] flex-col font-['Inter:Semi_Bold'] font-semibold justify-center leading-[0] min-w-px not-italic relative text-[14px] text-[color:var(--base\/white,white)] tracking-[0.1px]" data-node-id="I6012:90664;6016:2948561;6108:83335">
                      <p className="leading-[20px]">Karen A</p>
                    </div>
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] min-w-full not-italic relative shrink-0 text-[14px] text-[color:var(--base\/white,white)] text-shadow-[0px_1px_3px_rgba(0,0,0,0.64)] tracking-[0.25px] w-[min-content]" data-node-id="I6012:90664;6016:2948561;6108:83338">
                  Heyyy
                </p>
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] min-w-full not-italic relative shrink-0 text-[14px] text-[color:var(--base\/white,white)] text-shadow-[0px_1px_3px_rgba(0,0,0,0.64)] tracking-[0.25px] w-[min-content]" data-node-id="I6012:90664;6016:2948561;6108:83339">
                  What’s up
                </p>
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] min-w-full not-italic relative shrink-0 text-[14px] text-[color:var(--base\/white,white)] text-shadow-[0px_1px_3px_rgba(0,0,0,0.64)] tracking-[0.25px] w-[min-content]" data-node-id="I6012:90664;6016:2948561;6108:83340">
                  How’s it going?
                </p>
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] min-w-full not-italic relative shrink-0 text-[14px] text-[color:var(--base\/white,white)] text-shadow-[0px_1px_3px_rgba(0,0,0,0.64)] tracking-[0.25px] w-[min-content]" data-node-id="I6012:90664;6016:2948561;6108:83341">{`Can we discuss how the data is being provided to the clients on an "as is" and "where-is" basis.`}</p>
              </div>
            </div>
            <div className="content-stretch flex gap-[8px] items-start px-[var(--$1,8px)] relative shrink-0 w-full" data-node-id="I6012:90664;6016:2948562" data-name="Chat/Message">
              <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px relative" data-node-id="I6012:90664;6016:2948562;6108:83329" data-name="Unit">
                <div className="content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.64)] flex gap-[4px] items-center relative shrink-0 w-full" data-node-id="I6012:90664;6016:2948562;6108:83333" data-name="Unit">
                  <div className="content-stretch flex flex-[1_0_0] gap-[4px] items-center min-w-px relative" data-node-id="I6012:90664;6016:2948562;6108:83334" data-name="Unit">
                    <div className="[word-break:break-word] flex flex-[1_0_0] flex-col font-['Inter:Semi_Bold'] font-semibold justify-center leading-[0] min-w-px not-italic relative text-[14px] text-[color:var(--base\/white,white)] tracking-[0.1px]" data-node-id="I6012:90664;6016:2948562;6108:83335">
                      <p className="leading-[20px]">Karen A</p>
                    </div>
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] min-w-full not-italic relative shrink-0 text-[14px] text-[color:var(--base\/white,white)] text-shadow-[0px_1px_3px_rgba(0,0,0,0.64)] tracking-[0.25px] w-[min-content]" data-node-id="I6012:90664;6016:2948562;6108:83340">
                  How’s it going?
                </p>
              </div>
            </div>
            <div className="content-stretch flex gap-[8px] items-start px-[var(--$1,8px)] relative shrink-0 w-full" data-node-id="I6012:90664;6016:2948564" data-name="Chat/Message">
              <div className="content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px relative" data-node-id="I6012:90664;6016:2948564;6108:83329" data-name="Unit">
                <div className="content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.64)] flex gap-[4px] items-center relative shrink-0 w-full" data-node-id="I6012:90664;6016:2948564;6108:83333" data-name="Unit">
                  <div className="content-stretch flex flex-[1_0_0] gap-[4px] items-center min-w-px relative" data-node-id="I6012:90664;6016:2948564;6108:83334" data-name="Unit">
                    <div className="[word-break:break-word] flex flex-[1_0_0] flex-col font-['Inter:Semi_Bold'] font-semibold justify-center leading-[0] min-w-px not-italic relative text-[14px] text-[color:var(--base\/white,white)] tracking-[0.1px]" data-node-id="I6012:90664;6016:2948564;6108:83335">
                      <p className="leading-[20px]">Karen A</p>
                    </div>
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] min-w-full not-italic relative shrink-0 text-[14px] text-[color:var(--base\/white,white)] text-shadow-[0px_1px_3px_rgba(0,0,0,0.64)] tracking-[0.25px] w-[min-content]" data-node-id="I6012:90664;6016:2948564;6108:83341">{`Can we discuss how the data is being provided to the clients on an "as is" and "where-is" basis.`}</p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex gap-[var(--$1,8px)] items-center mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-8px_-206px] mask-size-[393px_254px] relative shrink-0 w-full" data-node-id="I6012:90664;6016:2948565" style={{ maskImage: `url("${imgUnit}")` }} data-name="Unit">
            <div className="content-stretch flex flex-[1_0_0] gap-[var(--$1,8px)] items-center min-w-px relative" data-node-id="I6012:90664;6016:2948566" data-name="Chat/Message Input/Mobile">
              <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] items-center justify-between min-w-px pl-[var(--$2,16px)] pr-[var(--$1,8px)] py-[var(--$1,8px)] relative rounded-[var(--radius\/1,8px)]" data-node-id="I6012:90664;6016:2948566;6108:83544" data-name="Send">
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/low,#8f9099)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:90664;6016:2948566;6108:83545">
                  Send a message...
                </p>
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90664;6016:2948566;6108:83546" data-name="Outline/Send">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineSend} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[var(--$2,16px)] items-center pb-[var(--spacing\/4,32px)] pt-[var(--$1,8px)] px-[var(--$2,16px)] relative shrink-0 w-[393px] z-[1]" data-node-id="I6012:90664;6016:2948568" data-name="Bottom Bar/Mobile">
          <div className="content-stretch flex gap-[var(--spacing\/3,24px)] items-start justify-center relative shrink-0 w-full" data-node-id="I6012:90664;6016:2948568;6012:265712" data-name="Unit">
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90664;6016:2948568;6012:265713" data-name="Action Button/Mobile">
              <div className="bg-[var(--alert\/error\/default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90664;6016:2948568;6012:265713;6012:268454" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90664;6016:2948568;6012:265713;6012:268455" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90664;6016:2948568;6012:265714" data-name="Action Button/Mobile">
              <div className="bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90664;6016:2948568;6012:265714;6012:268332" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90664;6016:2948568;6012:265714;6012:268333" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon8} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90664;6016:2948568;6012:265716" data-name="Action Button/Mobile">
              <div className="bg-[var(--surface\/brighter,#2e3038)] border border-[var(--surface\/brighter,#2e3038)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90664;6016:2948568;6012:265716;6012:268424" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90664;6016:2948568;6012:265716;6012:268425" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon6} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90664;6016:2948568;6012:265717" data-name="Action Button/Mobile">
              <div className="bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90664;6016:2948568;6012:265717;6012:268332" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90664;6016:2948568;6012:265717;6012:268333" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon7} />
                </div>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 h-[13px] left-[129px] w-[134px]" data-node-id="I6012:90664;6016:2948568;6012:265718" data-name="image 2">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage2} />
          </div>
        </div>
      </div>
      <div className="-translate-x-1/2 absolute bg-[var(--surface\/dim,#11131a)] bottom-0 content-stretch flex flex-col gap-[var(--spacing\/4,16px)] items-center left-1/2 overflow-clip rounded-tl-[var(--radius\/2,16px)] rounded-tr-[var(--radius\/2,16px)] w-[393px]" data-node-id="6012:90665" data-name="Options Panel/Mobile">
        <div className="content-stretch flex flex-col gap-[var(--spacing\/4,16px)] items-start pt-[var(--spacing\/4,16px)] px-[var(--spacing\/5,24px)] relative shrink-0 w-full" data-node-id="I6012:90665;6016:3083978" data-name="Modal Header">
          <div className="content-stretch flex items-center justify-between relative shrink-0 w-full" data-node-id="I6012:90665;6016:3083979" data-name="Container/Content">
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6012:90665;6016:3083980" data-name="Unit">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.15px] whitespace-nowrap" data-node-id="I6012:90665;6016:3083981">
                Options
              </p>
            </div>
            <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90665;6016:3083982" data-name="Outline/Close">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineClose} />
            </div>
          </div>
        </div>
        <div className="h-0 relative shrink-0 w-full" data-node-id="I6012:90665;6016:3083983" data-name="Divider">
          <div className="absolute inset-[-1px_0_0_0]">
            <img alt="" className="block max-w-none size-full" src={imgDivider} />
          </div>
        </div>
        <div className="content-start flex flex-wrap gap-[var(--spacing\/3,16px_12px)] items-start px-[var(--spacing\/5,24px)] relative shrink-0 w-full" data-node-id="I6012:90665;6016:3083984" data-name="Unit">
          <div className="content-stretch flex flex-col gap-[8px] items-center px-[4px] py-[8px] relative rounded-[4px] shrink-0 w-[107px]" data-node-id="I6012:90665;6016:3083985" data-name="_Feature Card">
            <div className="relative shrink-0 size-[20px]" data-node-id="I6012:90665;6016:3083986" data-name="Icon/Time">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconTime} />
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="I6012:90665;6016:3083987" data-name="Details">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[16px] not-italic relative shrink-0 text-[12px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.4px] w-full" data-node-id="I6012:90665;6016:3083988">
                Participants
              </p>
            </div>
            <div className="absolute bg-[var(--surface\/bright,#272a31)] content-stretch flex items-center justify-center min-w-[20px] px-[4px] py-[2px] right-0 rounded-[40px] top-0" data-node-id="I6012:90665;6016:3083990" data-name="Notification">
              <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[16px] min-w-px not-italic relative text-[10px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[1.5px] uppercase" data-node-id="I6012:90665;6016:3083991">
                450
              </p>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[var(--$1,8px)] items-center px-[var(--$0,4px)] py-[var(--$1,8px)] relative rounded-[var(--radius\/0,4px)] shrink-0 w-[107px]" data-node-id="I6012:90665;6016:3083992" data-name="Menu Item">
            <div className="relative shrink-0 size-[20px]" data-node-id="I6012:90665;6016:3083992;6015:2218685" data-name="Icon/Time">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconTime1} />
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="I6012:90665;6016:3083992;6015:2218686" data-name="Details">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[16px] not-italic relative shrink-0 text-[12px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.4px] w-full" data-node-id="I6012:90665;6016:3083992;6015:2218687">
                Change Name
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col items-center pb-[8px] relative shrink-0" data-node-id="I6012:90665;6016:3083993" data-name="Home">
          <div className="bg-white h-[5px] relative rounded-[100px] shrink-0 w-[134px]" data-node-id="I6012:90665;6016:3083994" data-name="Home Indicator" />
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

These styles are contained in the design: Desktop/Heading 4-Semibold-34px: Font(family: "Inter", style: Semi Bold, size: 34, weight: 600, lineHeight: 40, letterSpacing: 0.25), Desktop/Body 2-Regular-14px: Font(family: "Inter", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0.25), Desktop/Overline-Medium-10px: Font(family: "Inter", style: Semi Bold, size: 10, weight: 600, lineHeight: 16, letterSpacing: 1.5), Desktop/Subtitle 2-Semibold-14px: Font(family: "Inter", style: Semi Bold, size: 14, weight: 600, lineHeight: 20, letterSpacing: 0.10000000149011612), Desktop/Subtitle 1-Semibold-16px: Font(family: "Inter", style: Semi Bold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0.15000000596046448), Desktop/Caption-Semibold-12px: Font(family: "Inter", style: Semi Bold, size: 12, weight: 600, lineHeight: 16, letterSpacing: 0.4000000059604645).

Component descriptions: The following components have usage descriptions or documentation links defined in Figma. These descriptions provide important context about the intended usage, best practices, and any constraints for each component. Follow these guidelines when implementing or using these components.

## Action Button/Mobile
**Node ID:** 6012:268316

To be used in control bars and pre-join flows.

## Chat/Mobile/Panel
**Node ID:** 6016:2948868

Used to show the messages within the app on the right side of the screen.

## Chat/Message
**Node ID:** 6108:83287

Used within the chats panel to show a message.

## Outline/People-2
**Node ID:** 6013:634717

user, person

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
