const imgOutlineSend = "../../assets/e0bf109429db92b6d2c7972e159521b978f12edf9db3450322d1be8170c88d7f.svg";
const imgImage1 = "../../assets/554bb3fda9e81717c1807d54ac805371ab1f9bc25bb05b192d00575acb4b8ebb.png";
const imgImage = "../../assets/7c15d23cab14b89c47827d7b2726f8196f5a4d7e94ee5510d873904ca31abe22.png";
const imgImage2 = "../../assets/02b0198920857a8efc35bf6459d4896d3c5f9efce48f5a5196ba1ecd1ddf4ee7.png";
const imgImage3 = "../../assets/3ae84b2f7f046c243ad265b99317aa71fe85251a026ba663a7ab00ad17095660.png";
const imgIcon = "../../assets/06056d315964cdee4fbdea625f81e7c81b5b0a48c450609ff53f4c1900f2f9f7.svg";
const imgIcon1 = "../../assets/3d071cda1c2bd247a95884773328bd142049cf8f9443478e2cffae8c1c964ca4.svg";
const imgIconMic = "../../assets/ca0d9f4c4b19c9bbd06990fb433756944bb7dfd19353f3bfc5deb2741b67fa99.svg";
const imgIcon2 = "../../assets/6911945e89a35b1281b2fc53e8adefca5d2d940d3e336a095a40af672f0e9333.svg";
const imgIcon3 = "../../assets/b281e19a825d43948f2b5b5f95b9ea83a0f3675f48aa57481792a51c0700596a.svg";
const imgIcon4 = "../../assets/dd27f53e3ea54fdfa8b59fb1e1ddbdb102a7f184c31e38fe968f6631ddc4598e.svg";
const imgIcon5 = "../../assets/0819f1f3255c6793d7d5b352db11e03b3eea6b2de03d29c2bd4774e854f19443.svg";
const imgIcon6 = "../../assets/5018e4c1d77809c9630c8a817baafd986afc6223345a6b9bbe688b7f276aa478.svg";
const imgOutlineCross = "../../assets/81266674d0d286f769ba016ce096d87632cc4b823f1801bb58ec549b9bf20926.svg";
const imgDivider = "../../assets/96313e0b49c5df69f39f021f2ee7cb00107119cb9a0a87dda40b670a0a1caf28.svg";
const imgIcon7 = "../../assets/abcde7520764d10d4da8dae1086da5664ce099919f90738aa067e0a6d95137fe.svg";
const imgIconLeft = "../../assets/e8a68bb01c1284046a87115cb8d753182384fad6230f666c8a06046ccbbd63f6.svg";
const imgIconRight = "../../assets/cdf9427e6fbdd164f344504bc83d144ca1b7beb6f95185ed264a043a1df19338.svg";
const imgIconChevron = "../../assets/094568f95c2c29f538970cfde1c6ac0c95234bcab6b6b90ea612aecfebba7cd2.svg";
const imgOutlinePeople2 = "../../assets/57f55922082676cf276ba66db33fbe5ff7b383433ac019ce6aefb7cc373287aa.svg";
const imgOutlineChevronRight = "../../assets/f06cc877d0065af83797065cc1697274e69aa65c9f5d1ac784eee47e5d972dee.svg";

type ChatMessageInputMobileProps = {
  className?: string;
  quoteReply?: "No";
  style?: "Opaque";
};

function ChatMessageInputMobile({ className, quoteReply = "No", style = "Opaque" }: ChatMessageInputMobileProps) {
  return (
    <div className={className || "content-stretch flex gap-[var(--$1,8px)] items-center relative w-[358px]"} data-node-id="6108:83543">
      <div className="bg-[var(--surface\/default,#191b23)] content-stretch flex flex-[1_0_0] items-center justify-between min-w-px pl-[var(--$2,16px)] pr-[var(--$1,8px)] py-[var(--$1,8px)] relative rounded-[var(--radius\/1,8px)]" data-node-id="6108:83544" data-name="Send">
        <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/low,#8f9099)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="6108:83545">
          Send a message...
        </p>
        <div className="relative shrink-0 size-[24px]" data-node-id="6108:83546" data-name="Outline/Send">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineSend} />
        </div>
      </div>
    </div>
  );
}

type ChatMessageTagProps = {
  className?: string;
  to?: "DM Local";
};

function ChatMessageTag({ className, to = "DM Local" }: ChatMessageTagProps) {
  return (
    <div className={className || "content-stretch flex gap-[6px] items-center relative rounded-[4px]"} data-node-id="6108:83279">
      <div className="[text-box-edge:cap_alphabetic] [text-box-trim:trim-both] [word-break:break-word] flex flex-col font-['Inter:Regular'] font-normal justify-end leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[0.4px] whitespace-nowrap" data-node-id="6108:83280">
        <p className="leading-[12px]">(DM)</p>
      </div>
    </div>
  );
}

export default function SendToDropdown() {
  return (
    <div className="bg-[var(--background\/dim,black)] relative size-full" data-node-id="6012:54072" data-name="Send to Dropdown">
      <div className="absolute bg-[var(--background\/dim,black)] content-stretch flex flex-col h-[852px] items-center justify-between left-0 top-0 w-[393px]" data-node-id="6012:54073" data-name="Call Screen">
        <div className="bg-[var(--background\/dim,black)] content-stretch flex flex-col gap-[var(--$1,8px)] items-start justify-center overflow-clip relative shrink-0 w-[390px]" data-node-id="6012:54074" data-name="Top Bar/Mobile">
          <div className="h-[47px] relative shrink-0 w-[390px]" data-node-id="I6012:54074;6012:265865" data-name="image 1">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
          </div>
          <div className="content-stretch flex gap-[var(--$2,16px)] items-center pb-[var(--$2,16px)] px-[var(--$2,16px)] relative shrink-0 w-full" data-node-id="I6012:54074;6012:265866" data-name="Unit">
            <div className="content-stretch flex flex-[1_0_0] items-center min-w-px relative" data-node-id="I6012:54074;6012:265867" data-name="Unit">
              <div className="content-stretch flex items-center relative shrink-0" data-node-id="I6012:54074;6012:265868" data-name="Logo / Generic">
                <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="I6012:54074;6012:265868;6012:265665">
                  <div className="bg-[var(--primary\/bright,#538dff)] col-1 h-[32px] ml-[14.44px] mt-0 relative row-1 w-[3.122px]" data-node-id="I6012:54074;6012:265868;6012:265688" />
                  <div className="col-1 flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-1 w-[18.704px]" data-node-id="I6012:54074;6012:265868;6012:265689">
                    <div className="flex-none rotate-30">
                      <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                    </div>
                  </div>
                  <div className="col-1 flex h-[3.122px] items-center justify-center ml-0 mt-[14.44px] relative row-1 w-[32px]" data-node-id="I6012:54074;6012:265868;6012:265690">
                    <div className="flex-none rotate-90">
                      <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                    </div>
                  </div>
                  <div className="col-1 flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-1 w-[29.274px]" data-node-id="I6012:54074;6012:265868;6012:265691">
                    <div className="flex-none rotate-120">
                      <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                    </div>
                  </div>
                  <div className="col-1 flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-1 w-[18.704px]" data-node-id="I6012:54074;6012:265868;6012:265692">
                    <div className="flex-none rotate-150">
                      <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                    </div>
                  </div>
                  <div className="col-1 flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-1 w-[29.274px]" data-node-id="I6012:54074;6012:265868;6012:265693">
                    <div className="flex-none rotate-60">
                      <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="content-stretch flex gap-[var(--$2,16px)] items-center relative shrink-0" data-node-id="I6012:54074;6012:265872" data-name="Unit">
              <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:54074;6012:265873" data-name="Action Button/Mobile">
                <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:54074;6012:265873;6012:268318" data-name="Icon Button">
                  <div className="relative shrink-0 size-[24px]" data-node-id="I6012:54074;6012:265873;6012:268319" data-name="Icon">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:54074;6012:265874" data-name="Action Button/Mobile">
                <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:54074;6012:265874;6012:268318" data-name="Icon Button">
                  <div className="relative shrink-0 size-[24px]" data-node-id="I6012:54074;6012:265874;6012:268319" data-name="Icon">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-center justify-center min-h-px py-[8px] relative w-full" data-node-id="6012:54075" data-name="Tiles">
          <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col h-[313px] items-start overflow-clip relative rounded-[var(--radius\/2,16px)] shrink-0 w-full" data-node-id="6012:54076" data-name="Video Tile">
            <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6012:54076;6013:280836" data-name="Aspect Ratio">
              <div className="flex h-[240px] items-center justify-center relative shrink-0 w-full" data-node-id="I6012:54076;6013:280836;6013:435091" style={{ containerType: "size" }}>
                <div className="-rotate-45 flex-none h-[100cqw]">
                  <div className="content-stretch flex h-full items-start relative w-[99.412px]" data-name="Aspect ratio keeper # Additionally 45º rotated Auto Layout">
                    <div className="flex h-full items-center justify-center relative shrink-0 w-[99.412px]" data-node-id="I6012:54076;6013:280836;6013:435092">
                      <div className="flex-none h-full rotate-[24.47deg]">
                        <div className="h-full relative w-0" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6012:54076;6013:280837" data-name="Avatar">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:54076;6013:280837;6013:280887">
                KW
              </p>
            </div>
            <div className="absolute inset-0" data-node-id="I6012:54076;6013:280838" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
            </div>
            <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6012:54076;6013:280839" data-name="Name Tag">
              <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6012:54076;6013:280839;6013:280819" data-name="Unit">
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:54076;6013:280839;6013:280820">
                  Mathew
                </p>
              </div>
            </div>
          </div>
          <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col h-[313px] items-start overflow-clip relative rounded-[var(--radius\/2,16px)] shrink-0 w-full" data-node-id="6012:54077" data-name="Video Tile">
            <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6012:54077;6013:280836" data-name="Aspect Ratio">
              <div className="flex h-[240px] items-center justify-center relative shrink-0 w-full" data-node-id="I6012:54077;6013:280836;6013:435091" style={{ containerType: "size" }}>
                <div className="-rotate-45 flex-none h-[100cqw]">
                  <div className="content-stretch flex h-full items-start relative w-[99.412px]" data-name="Aspect ratio keeper # Additionally 45º rotated Auto Layout">
                    <div className="flex h-full items-center justify-center relative shrink-0 w-[99.412px]" data-node-id="I6012:54077;6013:280836;6013:435092">
                      <div className="flex-none h-full rotate-[24.47deg]">
                        <div className="h-full relative w-0" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6012:54077;6013:280837" data-name="Avatar">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:54077;6013:280837;6013:280887">
                KW
              </p>
            </div>
            <div className="absolute inset-0" data-node-id="I6012:54077;6013:280838" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgImage2} />
            </div>
            <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6012:54077;6013:280839" data-name="Name Tag">
              <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6012:54077;6013:280839;6013:280819" data-name="Unit">
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:54077;6013:280839;6013:280820">
                  Karen (You)
                </p>
              </div>
            </div>
            <div className="absolute bg-[var(--secondary\/dim,#293042)] content-stretch flex items-center justify-center p-[8px] right-[8px] rounded-[20px] size-[32px] top-[8px]" data-node-id="I6012:54077;6013:280840" data-name="Container/Mic">
              <div className="relative shrink-0 size-[16px]" data-node-id="I6012:54077;6013:280841" data-name="Icon/Mic">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
              </div>
            </div>
          </div>
        </div>
        <div className="bg-[var(--background\/dim,black)] content-stretch flex flex-col gap-[var(--$2,16px)] items-center pb-[var(--spacing\/4,32px)] pt-[var(--$2,16px)] px-[var(--$2,16px)] relative rounded-tl-[8px] rounded-tr-[8px] shrink-0 w-[390px]" data-node-id="6012:54078" data-name="Bottom Bar/Mobile">
          <div className="content-stretch flex gap-[var(--spacing\/3,24px)] items-center justify-center relative shrink-0 w-full" data-node-id="I6012:54078;6012:265720" data-name="Unit">
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:54078;6012:265721" data-name="Action Button/Mobile">
              <div className="bg-[var(--alert\/error\/default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:54078;6012:265721;6012:268454" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:54078;6012:265721;6012:268455" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:54078;6012:265722" data-name="Action Button/Mobile">
              <div className="bg-[var(--surface\/brighter,#2e3038)] border border-[var(--surface\/brighter,#2e3038)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:54078;6012:265722;6012:268424" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:54078;6012:265722;6012:268425" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:54078;6012:265723" data-name="Action Button/Mobile">
              <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:54078;6012:265723;6012:268318" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:54078;6012:265723;6012:268319" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon4} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:54078;6012:265724" data-name="Action Button/Mobile">
              <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:54078;6012:265724;6012:268318" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:54078;6012:265724;6012:268319" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon5} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:54078;6012:265725" data-name="Action Button/Mobile">
              <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:54078;6012:265725;6012:268318" data-name="Icon Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6012:54078;6012:265725;6012:268319" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon6} />
                </div>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 h-[13px] left-[129px] w-[134px]" data-node-id="I6012:54078;6012:265726" data-name="image 2">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage3} />
          </div>
        </div>
      </div>
      <div className="-translate-x-1/2 absolute bg-[var(--surface\/dim,#11131a)] bottom-0 content-stretch flex flex-col h-[732px] isolate items-start justify-between left-1/2 overflow-clip pb-[var(--spacing\/4,32px)] pt-[var(--spacing\/3,12px)] px-[var(--$2,16px)] rounded-tl-[var(--radius\/2,16px)] rounded-tr-[var(--radius\/2,16px)] w-[393px]" data-node-id="6012:54079" data-name="Chat/Mobile/Panel">
        <div className="-translate-x-1/2 absolute bg-[var(--surface\/default,#191b23)] bottom-0 content-stretch flex flex-col gap-[var(--spacing\/4,16px)] h-[352px] items-start left-[calc(50%+0.5px)] overflow-clip rounded-tl-[var(--radius\/2,16px)] rounded-tr-[var(--radius\/2,16px)] w-[393px] z-[4]" data-node-id="I6012:54079;6073:73027" data-name="Role Selector Panel">
          <div className="content-stretch flex flex-col gap-[var(--$2,8px)] items-center pt-[var(--spacing\/4,16px)] px-[var(--spacing\/5,24px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72554" data-name="Modal Header">
            <div className="content-stretch flex items-center justify-between relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72555" data-name="Container/Content">
              <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6012:54079;6073:73027;6073:72556" data-name="Unit">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.15px] whitespace-nowrap" data-node-id="I6012:54079;6073:73027;6073:72557">
                  Send message to
                </p>
              </div>
              <div className="relative shrink-0 size-[24px]" data-node-id="I6012:54079;6073:73027;6073:72558" data-name="Outline/Cross">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineCross} />
              </div>
            </div>
          </div>
          <div className="h-0 relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72559" data-name="Divider">
            <div className="absolute inset-[-1px_0_0_0]">
              <img alt="" className="block max-w-none size-full" src={imgDivider} />
            </div>
          </div>
          <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72560" data-name="Unit">
            <div className="content-stretch flex items-center justify-end px-[24px] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72561" data-name="Unit">
              <div className="content-stretch flex flex-[1_0_0] h-[48px] items-center min-w-px relative" data-node-id="I6012:54079;6073:73027;6073:72562" data-name="Search Field">
                <div className="bg-[var(--surface\/default,#191b23)] border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex flex-[1_0_0] gap-[var(--spacing\/4,16px)] h-[48px] items-center min-w-px px-[var(--spacing\/4,16px)] py-[var(--spacing\/3,12px)] relative rounded-[var(--radius\/1,8px)]" data-node-id="I6012:54079;6073:73027;6073:72562;6070:42861" data-name=".Text Box">
                  <div className="relative shrink-0 size-[24px]" data-node-id="I6012:54079;6073:73027;6073:72562;6070:42861;6012:272921" data-name="Icon">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon7} />
                  </div>
                  <div className="content-stretch flex flex-[1_0_0] gap-[var(--$1,4px)] items-center min-w-px relative" data-node-id="I6012:54079;6073:73027;6073:72562;6070:42861;6012:272922" data-name="Text">
                    <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Regular'] font-normal leading-[24px] min-w-px not-italic relative text-[16px] text-[color:var(--on-surface\/low,#8f9099)] tracking-[0.5px]" data-node-id="I6012:54079;6073:73027;6073:72562;6070:42861;6012:272922;6012:272935">
                      Search
                    </p>
                  </div>
                  <div className="content-stretch flex gap-[var(--spacing\/4,16px)] items-start relative shrink-0 size-[24px]" data-node-id="I6012:54079;6073:73027;6073:72562;6070:42861;6012:272923" data-name="Action Set" />
                </div>
              </div>
            </div>
            <div className="border-[var(--border\/bright,#272a31)] border-b border-solid content-stretch flex flex-col gap-[var(--$2,16px)] items-start justify-center px-[var(--spacing\/5,24px)] py-[var(--$2,16px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72563" data-name="List Item">
              <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72563;6012:272836" data-name="Content">
                <div className="relative shrink-0 size-[20px]" data-node-id="I6012:54079;6073:73027;6073:72563;6012:272837" data-name="Icon/Left">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconLeft} />
                </div>
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="I6012:54079;6073:73027;6073:72563;6012:272838" data-name="Text">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.1px] whitespace-nowrap" data-node-id="I6012:54079;6073:73027;6073:72563;6012:272839">
                    Everyone
                  </p>
                </div>
                <button className="block cursor-pointer relative shrink-0 size-[20px]" data-node-id="I6012:54079;6073:73027;6073:72563;6012:272844" data-name="Icon/Right">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconRight} />
                </button>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$2,16px)] items-start pt-[var(--$2,16px)] px-[var(--spacing\/5,24px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72564" data-name="List Item">
              <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72564;6012:272826" data-name="Content">
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="I6012:54079;6073:73027;6073:72564;6012:272828" data-name="Text">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[16px] not-italic relative shrink-0 text-[10px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[1.5px] uppercase whitespace-nowrap" data-node-id="I6012:54079;6073:73027;6073:72564;6012:272829">
                    ROLES
                  </p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$2,16px)] h-[48px] items-start px-[var(--spacing\/5,24px)] py-[var(--$2,16px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72565" data-name="List Item">
              <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72565;6012:272826" data-name="Content">
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="I6012:54079;6073:73027;6073:72565;6012:272828" data-name="Text">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.1px] whitespace-nowrap" data-node-id="I6012:54079;6073:73027;6073:72565;6012:272829">
                    Broadcaster
                  </p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$2,16px)] h-[48px] items-start justify-center px-[var(--spacing\/5,24px)] py-[var(--$2,16px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72566" data-name="List Item">
              <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72566;6012:272826" data-name="Content">
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="I6012:54079;6073:73027;6073:72566;6012:272828" data-name="Text">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.1px] whitespace-nowrap" data-node-id="I6012:54079;6073:73027;6073:72566;6012:272829">
                    Speaker
                  </p>
                </div>
              </div>
            </div>
            <div className="border-[var(--border\/bright,#272a31)] border-b border-solid content-stretch flex flex-col gap-[var(--$2,16px)] h-[48px] items-start justify-center px-[var(--spacing\/5,24px)] py-[var(--$2,16px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72567" data-name="List Item">
              <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72567;6012:272836" data-name="Content">
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="I6012:54079;6073:73027;6073:72567;6012:272838" data-name="Text">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.1px] whitespace-nowrap" data-node-id="I6012:54079;6073:73027;6073:72567;6012:272839">
                    Viewer
                  </p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$2,16px)] items-start pt-[var(--$2,16px)] px-[var(--spacing\/5,24px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72568" data-name="List Item">
              <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72568;6012:272826" data-name="Content">
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="I6012:54079;6073:73027;6073:72568;6012:272828" data-name="Text">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[16px] not-italic relative shrink-0 text-[10px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[1.5px] uppercase whitespace-nowrap" data-node-id="I6012:54079;6073:73027;6073:72568;6012:272829">
                    PARTICIPANTS
                  </p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$2,16px)] h-[48px] items-start px-[var(--spacing\/5,24px)] py-[var(--$2,16px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72569" data-name="List Item">
              <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72569;6012:272826" data-name="Content">
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="I6012:54079;6073:73027;6073:72569;6012:272828" data-name="Text">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.1px] whitespace-nowrap" data-node-id="I6012:54079;6073:73027;6073:72569;6012:272829">
                    Mathew
                  </p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$2,16px)] h-[48px] items-start justify-center px-[var(--spacing\/5,24px)] py-[var(--$2,16px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72570" data-name="List Item">
              <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72570;6012:272826" data-name="Content">
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="I6012:54079;6073:73027;6073:72570;6012:272828" data-name="Text">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.1px] whitespace-nowrap" data-node-id="I6012:54079;6073:73027;6073:72570;6012:272829">
                    Speaker
                  </p>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[var(--$2,16px)] h-[48px] items-start justify-center px-[var(--spacing\/5,24px)] py-[var(--$2,16px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72571" data-name="List Item">
              <div className="content-stretch flex gap-[var(--$2,8px)] items-center px-[var(--$2,8px)] relative shrink-0 w-full" data-node-id="I6012:54079;6073:73027;6073:72571;6012:272826" data-name="Content">
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="I6012:54079;6073:73027;6073:72571;6012:272828" data-name="Text">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.1px] whitespace-nowrap" data-node-id="I6012:54079;6073:73027;6073:72571;6012:272829">
                    Viewer
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="-translate-x-1/2 absolute bottom-0 content-stretch flex flex-col items-center left-1/2 pb-[8px] z-[3]" data-node-id="I6012:54079;6016:2948917" data-name="Home">
          <div className="bg-white h-[5px] relative rounded-[100px] shrink-0 w-[134px]" data-node-id="I6012:54079;6016:2948918" data-name="Home Indicator" />
        </div>
        <div className="content-stretch flex flex-col gap-[16px] items-center relative shrink-0 w-full z-[2]" data-node-id="I6012:54079;6016:2948919">
          <div className="content-stretch flex gap-[16px] items-center relative shrink-0 w-full" data-node-id="I6012:54079;6016:2948920" data-name="Unit">
            <div className="bg-[var(--surface\/default,#191b23)] content-stretch flex flex-[1_0_0] gap-[var(--$1,8px)] items-start min-w-px p-[var(--$0,4px)] relative rounded-[var(--radius\/1,8px)]" data-node-id="I6012:54079;6016:2948921" data-name="Segmented Tabs">
              <div className="bg-[var(--surface\/bright,#272a31)] content-stretch flex flex-[1_0_0] gap-[var(--$1,8px)] items-center justify-center min-w-px p-[var(--$1,8px)] relative rounded-[var(--radius\/0,4px)]" data-node-id="I6012:54079;6016:2948921;6015:1096689" data-name="_Tab">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:54079;6016:2948921;6015:1096689;6015:1096698">
                  Chat
                </p>
              </div>
              <button className="content-stretch cursor-pointer flex flex-[1_0_0] gap-[var(--$1,8px)] items-center justify-center min-w-px p-[var(--$1,8px)] relative rounded-[var(--radius\/0,4px)]" data-node-id="I6012:54079;6016:2948921;6015:1096690" data-name="_Tab">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/low,#8f9099)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6012:54079;6016:2948921;6015:1096690;6015:1096696">
                  Participants
                </p>
              </button>
            </div>
            <div className="relative shrink-0 size-[24px]" data-node-id="I6012:54079;6016:2948922" data-name="Outline/Cross">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineCross} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full z-[1]" data-node-id="I6012:54079;6108:315873" data-name="Unit">
          <div className="content-stretch flex flex-col gap-[16px] items-center relative shrink-0 w-full" data-node-id="I6012:54079;6108:315874" data-name="Unit">
            <button className="bg-[var(--surface\/default,#191b23)] content-stretch cursor-pointer flex gap-[var(--$1,8px)] items-start p-[var(--$1,8px)] relative rounded-[8px] shrink-0 w-full" data-node-id="I6012:54079;6108:315875" data-name="Chat/Message">
              <div className="content-stretch flex flex-[1_0_0] flex-col gap-[var(--$0,4px)] items-start justify-center min-w-px relative" data-node-id="I6012:54079;6108:315875;6108:83290" data-name="Unit">
                <div className="content-stretch flex gap-[4px] items-center relative shrink-0 w-full" data-node-id="I6012:54079;6108:315875;6108:83294" data-name="Unit">
                  <div className="content-stretch flex flex-[1_0_0] gap-[4px] items-center min-w-px relative" data-node-id="I6012:54079;6108:315875;6108:83295" data-name="Unit">
                    <div className="[word-break:break-word] flex flex-col font-['Inter:Semi_Bold'] font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-left tracking-[0.1px] whitespace-nowrap" data-node-id="I6012:54079;6108:315875;6108:83296">
                      <p className="leading-[20px]">Karen A</p>
                    </div>
                    <div className="[text-box-edge:cap_alphabetic] [text-box-trim:trim-both] [word-break:break-word] flex flex-col font-['Inter:Regular'] font-normal justify-end leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--on-surface\/medium,#c5c6d0)] text-left tracking-[0.4px] whitespace-nowrap" data-node-id="I6012:54079;6108:315875;6108:83297">
                      <p className="leading-[12px]">to You</p>
                    </div>
                    <ChatMessageTag className="content-stretch flex gap-[6px] items-center relative rounded-[4px] shrink-0" />
                  </div>
                  <div className="[word-break:break-word] flex flex-col font-['Inter:Regular'] font-normal h-[18px] justify-end leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--on-surface\/low,#8f9099)] text-left tracking-[0.4px] w-[48px]" data-node-id="I6012:54079;6108:315875;6108:83299">
                    <p className="leading-[16px]">2:12 PM</p>
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] min-w-full not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-left tracking-[0.25px] w-[min-content]" data-node-id="I6012:54079;6108:315875;6108:83303">
                  See u at the top
                </p>
              </div>
            </button>
            <div className="content-stretch flex gap-[var(--$2,8px)] items-start relative shrink-0 w-full" data-node-id="I6012:54079;6108:315876" data-name="Chat Message">
              <div className="content-stretch flex flex-[1_0_0] flex-col gap-[var(--$0,4px)] items-start min-w-px relative" data-node-id="I6012:54079;6108:315876;6016:2948746" data-name="Unit">
                <div className="content-stretch flex gap-[2px] items-center relative shrink-0 w-full" data-node-id="I6012:54079;6108:315876;6016:2948747" data-name="Unit">
                  <div className="content-stretch flex flex-[1_0_0] items-center min-w-px relative" data-node-id="I6012:54079;6108:315876;6016:2948748" data-name="Unit">
                    <div className="[word-break:break-word] flex flex-col font-['Inter:Semi_Bold'] font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.1px] whitespace-nowrap" data-node-id="I6012:54079;6108:315876;6016:2948749">
                      <p className="leading-[20px]">Karen A</p>
                    </div>
                  </div>
                  <div className="[word-break:break-word] flex flex-col font-['Inter:Regular'] font-normal h-[18px] justify-end leading-[0] not-italic relative shrink-0 text-[12px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[0.4px] w-[48px]" data-node-id="I6012:54079;6108:315876;6016:2948750">
                    <p className="leading-[16px]">2:12 PM</p>
                  </div>
                  <div className="relative shrink-0 size-[20px]" data-node-id="I6012:54079;6108:315876;6016:2948751" data-name="Icon/Chevron">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconChevron} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] min-w-full not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] tracking-[0.25px] w-[min-content]" data-node-id="I6012:54079;6108:315876;6016:2948752">
                  Somethimes your words just hipnotize me
                </p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="I6012:54079;6108:315878" data-name="Unit">
            <div className="content-stretch flex gap-[8px] items-center py-[8px] relative shrink-0" data-node-id="I6012:54079;6108:315879" data-name="Unit">
              <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[16px] not-italic relative shrink-0 text-[12px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[0.4px] whitespace-nowrap" data-node-id="I6012:54079;6108:315880">
                To
              </p>
              <button className="bg-[var(--primary\/default,#2572ed)] content-stretch cursor-pointer flex gap-[var(--$0,4px)] items-center pl-[var(--$0,4px)] pr-[var(--$1,8px)] py-[var(--$0,4px)] relative rounded-[4px] shrink-0" data-node-id="I6012:54079;6108:315881" data-name="Chat Role Dropdown">
                <div className="relative shrink-0 size-[16px]" data-node-id="I6012:54079;6108:315881;6108:83267" data-name="Outline/Search">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlinePeople2} />
                </div>
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[16px] not-italic relative shrink-0 text-[12px] text-[color:var(--on-primary\/medium,#ccdaff)] text-center tracking-[0.4px] whitespace-nowrap" data-node-id="I6012:54079;6108:315881;6108:83268">
                  Everyone
                </p>
                <div className="relative shrink-0 size-[12px]" data-node-id="I6012:54079;6108:315881;6108:83269" data-name="Outline/Chevron/Down">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineChevronRight} />
                </div>
              </button>
            </div>
            <ChatMessageInputMobile className="content-stretch flex gap-[var(--$1,8px)] items-center relative shrink-0 w-full" />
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

These styles are contained in the design: Desktop/Heading 4-Semibold-34px: Font(family: "Inter", style: Semi Bold, size: 34, weight: 600, lineHeight: 40, letterSpacing: 0.25), Desktop/Body 2-Regular-14px: Font(family: "Inter", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0.25), Desktop/Subtitle 1-Semibold-16px: Font(family: "Inter", style: Semi Bold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0.15000000596046448), Desktop/Body 1-Regular-16px: Font(family: "Inter", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0.5), Desktop/Subtitle 2-Semibold-14px: Font(family: "Inter", style: Semi Bold, size: 14, weight: 600, lineHeight: 20, letterSpacing: 0.10000000149011612), Desktop/Overline-Medium-10px: Font(family: "Inter", style: Semi Bold, size: 10, weight: 600, lineHeight: 16, letterSpacing: 1.5), Desktop/Body 2-Semibold-14px: Font(family: "Inter", style: Semi Bold, size: 14, weight: 600, lineHeight: 20, letterSpacing: 0.25), Desktop/Caption-Regular-12px: Font(family: "Inter", style: Regular, size: 12, weight: 400, lineHeight: 16, letterSpacing: 0.4000000059604645).

Component descriptions: The following components have usage descriptions or documentation links defined in Figma. These descriptions provide important context about the intended usage, best practices, and any constraints for each component. Follow these guidelines when implementing or using these components.

## Action Button/Mobile
**Node ID:** 6012:268316

To be used in control bars and pre-join flows.

## Chat/Mobile/Panel
**Node ID:** 6016:2948868

Used to show the messages within the app on the right side of the screen.

## Outline/People-2
**Node ID:** 6013:634717

user, person

## Segmented Tabs
**Node ID:** 6015:1096687

Tabs organize content across different screens, data sets, and other interactions.

## Chat/Message
**Node ID:** 6108:83287

Used within the chats panel to show a message.

## Chat Message Tag
**Node ID:** 6108:83278

Used to show a message is private in the chats panel

## Chat Message
**Node ID:** 6016:2948725

Used within the chats panel to show a message.

## Chat Role Dropdown
**Node ID:** 6108:83248

Used within chats panel to chat with a particular role or everyone.

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
