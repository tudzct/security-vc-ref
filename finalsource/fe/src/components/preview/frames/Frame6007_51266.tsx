// Adapted from the immutable Figma capture; node IDs preserve visual provenance.
import { bindCapturedTree, type FrameBindings } from "../bindCapturedTree";

const imgIconMic = "/preview-assets/ca0d9f4c4b19c9bbd06990fb433756944bb7dfd19353f3bfc5deb2741b67fa99.svg";
const imgIconMic1 = "/preview-assets/061b9bc588a8c5919f63423e57d20b95c98416108677bb89d1c48c1458546db9.svg";
const imgIcon = "/preview-assets/d40020579518d3772026e28f4927a7aec5c7ecb55c5a4cea3f1e4dae5c03a755.svg";
const imgVector1 = "/preview-assets/bdc185dc0c747d5078cf62f94259ce8e8d006455719795ac17128cd231e80d42.svg";
const imgOutlineOverflowMoreDotsVertical = "/preview-assets/7b7934723e4471adce34fb6cbd102db5b5b4ea531c969fd22df2ca9630e934ae.svg";
const imgIcon1 = "/preview-assets/0ff4df0d2a397efa32e59c32d11e169c24925d8d7370a162bf0d880649726905.svg";
const imgIcon2 = "/preview-assets/289e37782366a1371eb26665d672d46836ed0cceab6862b9da185276a6e1ab22.svg";
const imgIcon3 = "/preview-assets/9b290a38c9c6d3cfb7ef6447d566ac0ab22d0be00c493ba3cb254218276c82a8.svg";
const imgIconLeft = "/preview-assets/2b5234538a840e16e54b70f22cd9b4b434231f1cdc96af8780b8a45acdf302e4.svg";

function ScrimDesktop({ className }: { className?: string }) {
  return <div className={className || "bg-[black] h-[982px] opacity-[0.48] overflow-clip relative w-[1512px]"} data-node-id="6015:1228532" data-name="Scrim/Desktop" />;
}

export default function PermissionDeniedDialog({ bindings }: { bindings?: FrameBindings }) {
  return bindCapturedTree((
    <div className="bg-[black] relative size-full" data-node-id="6007:51266" data-name="Permission Denied Dialog">
      <div className="-translate-x-1/2 -translate-y-1/2 absolute content-stretch flex flex-col gap-[40px] items-center left-1/2 top-[calc(50%-32.25px)]" data-node-id="6007:51267" data-name="Pre-join Control/Desktop">
        <div className="content-stretch flex gap-[24px] items-center relative shrink-0" data-node-id="6007:51268" data-name="Left Controls">
          <div className="content-stretch flex items-center relative shrink-0" data-node-id="6007:51269" data-name="Logo / Generic">
            <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="I6007:51269;6012:265665">
              <div className="bg-[#538dff] col-start-1 h-[32px] ml-[14.44px] mt-0 relative row-start-1 w-[3.122px]" data-node-id="I6007:51269;6012:265688" />
              <div className="col-start-1 flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-start-1 w-[18.704px]" data-node-id="I6007:51269;6012:265689">
                <div className="flex-none rotate-[30deg]">
                  <div className="bg-[#538dff] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
              <div className="col-start-1 flex h-[3.122px] items-center justify-center ml-0 mt-[14.44px] relative row-start-1 w-[32px]" data-node-id="I6007:51269;6012:265690">
                <div className="flex-none rotate-[90deg]">
                  <div className="bg-[#538dff] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
              <div className="col-start-1 flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-start-1 w-[29.274px]" data-node-id="I6007:51269;6012:265691">
                <div className="flex-none rotate-[120deg]">
                  <div className="bg-[#538dff] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
              <div className="col-start-1 flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-start-1 w-[18.704px]" data-node-id="I6007:51269;6012:265692">
                <div className="flex-none rotate-[150deg]">
                  <div className="bg-[#538dff] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
              <div className="col-start-1 flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-start-1 w-[29.274px]" data-node-id="I6007:51269;6012:265693">
                <div className="flex-none rotate-[60deg]">
                  <div className="bg-[#538dff] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-center not-italic relative shrink-0 whitespace-nowrap" data-node-id="6007:51271" data-name="Container/Text">
          <p className="font-[inherit] font-semibold leading-[40px] relative shrink-0 text-[34px] text-[color:#eff0fa] tracking-[0.25px]" data-node-id="6007:51272">
            Get Started
          </p>
          <p className="font-[inherit] font-normal leading-[24px] relative shrink-0 text-[16px] text-[color:#c5c6d0] tracking-[0.5px]" data-node-id="6007:51273">
            Setup your audio and video before joining
          </p>
        </div>
        <div className="bg-[#191b23] border border-[#1d1f27] border-solid content-stretch flex h-[40px] items-center justify-center p-[8px] relative rounded-[40px] shrink-0" data-node-id="6007:51274" data-name="Chip">
          <div className="content-stretch flex items-start px-[8px] relative shrink-0" data-node-id="I6007:51274;6012:265238" data-name="Text Container">
            <p className="[word-break:break-word] font-[inherit] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:#eff0fa] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:51274;6012:265239">
              You are the first to join
            </p>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0 w-full" data-node-id="6007:51275" data-name="Container/Preview">
          <div className="bg-[#11131a] content-stretch flex flex-col h-[337.5px] items-start overflow-clip relative rounded-[16px] shrink-0 w-full" data-node-id="6007:51276" data-name="Video Tile">
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[12px] items-center justify-center left-1/2 p-[12px] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:51276;6013:280837" data-name="Avatar">
              <p className="[word-break:break-word] font-[inherit] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:white] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:51276;6013:280837;6013:280887">
                KA
              </p>
            </div>
            <div className="absolute bg-[rgba(0,0,0,0.64)] bottom-[8px] content-stretch flex gap-[4px] h-[28px] items-center left-[8px] px-[8px] py-[4px] rounded-[8px] w-[70px]" data-node-id="I6007:51276;6013:280839" data-name="Name Tag" />
            <div className="absolute bg-[#293042] content-stretch flex items-center justify-center p-[8px] right-[8px] rounded-[20px] size-[32px] top-[8px]" data-node-id="I6007:51276;6013:280840" data-name="Container/Mic">
              <div className="relative shrink-0 size-[16px]" data-node-id="I6007:51276;6013:280841" data-name="Icon/Mic">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
              </div>
            </div>
            <div className="absolute bg-[rgba(0,0,0,0.64)] bottom-[8px] content-stretch flex items-center justify-center px-[8px] py-[4px] right-[8px] rounded-[8px] size-[28px]" data-node-id="I6007:51276;6013:280843" data-name="Container/Menu">
              <div className="relative shrink-0 size-[20px]" data-node-id="I6007:51276;6013:280844" data-name="Icon/Mic">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic1} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex items-center justify-between relative shrink-0 w-[480px]" data-node-id="6007:51277" data-name="Unit">
            <div className="content-stretch flex gap-[16px] items-center relative shrink-0" data-node-id="6007:51278" data-name="General Controls">
              <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="6007:51279" data-name="Action Button/Desktop">
                <div className="bg-[#2e3038] content-stretch flex gap-[9px] items-center justify-center overflow-clip px-[8px] relative rounded-[8px] shrink-0" data-node-id="I6007:51279;6012:268610" data-name="Icon Button">
                  <div className="relative shrink-0 size-[32px]" data-node-id="I6007:51279;6012:268611" data-name="Icon">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
                  </div>
                  <div className="h-[48px] relative shrink-0 w-0" data-node-id="I6007:51279;6012:268614">
                    <div className="absolute inset-[0_-0.5px]">
                      <img alt="" className="block max-w-none size-full" src={imgVector1} />
                    </div>
                  </div>
                  <div className="relative shrink-0 size-[24px]" data-node-id="I6007:51279;6012:268615" data-name="Outline/Overflow, More, Dots - Vertical">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineOverflowMoreDotsVertical} />
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="6007:51280" data-name="Action Button/Desktop">
                <div className="bg-[#2e3038] content-stretch flex gap-[9px] items-center justify-center overflow-clip px-[8px] relative rounded-[8px] shrink-0" data-node-id="I6007:51280;6012:268610" data-name="Icon Button">
                  <div className="relative shrink-0 size-[32px]" data-node-id="I6007:51280;6012:268611" data-name="Icon">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
                  </div>
                  <div className="h-[48px] relative shrink-0 w-0" data-node-id="I6007:51280;6012:268614">
                    <div className="absolute inset-[0_-0.5px]">
                      <img alt="" className="block max-w-none size-full" src={imgVector1} />
                    </div>
                  </div>
                  <div className="relative shrink-0 size-[24px]" data-node-id="I6007:51280;6012:268615" data-name="Outline/Overflow, More, Dots - Vertical">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineOverflowMoreDotsVertical} />
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="6007:51281" data-name="Action Button/Desktop">
                <div className="border border-[#272a31] border-solid content-stretch flex items-center justify-center overflow-clip px-[8px] py-[8px] relative rounded-[8px] shrink-0" data-node-id="I6007:51281;6012:268516" data-name="Icon Button">
                  <div className="relative shrink-0 size-[32px]" data-node-id="I6007:51281;6012:268517" data-name="Icon">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
                  </div>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="6007:51282" data-name="Action Button/Desktop">
              <div className="border border-[#272a31] border-solid content-stretch flex items-center justify-center overflow-clip px-[8px] py-[8px] relative rounded-[8px] shrink-0" data-node-id="I6007:51282;6012:268516" data-name="Icon Button">
                <div className="relative shrink-0 size-[32px]" data-node-id="I6007:51282;6012:268517" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex gap-[16px] items-start relative shrink-0 w-full" data-node-id="6007:51283" data-name="Container/Name Input">
            <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start justify-center min-w-px relative" data-node-id="6007:51284" data-name="Input Field">
              <div className="bg-[#191b23] content-stretch flex gap-[16px] h-[48px] items-center px-[16px] py-[12px] relative rounded-[8px] shrink-0 w-full" data-node-id="I6007:51284;6012:272927" data-name="Input Box">
                <div className="content-stretch flex flex-[1_0_0] gap-[4px] items-center min-w-px relative" data-node-id="I6007:51284;6012:272927;6012:272922" data-name="Text">
                  <p className="[word-break:break-word] font-[inherit] font-normal leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:#eff0fa] tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:51284;6012:272927;6012:272922;6012:272938">
                    Karen A
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-[#2572ed] content-stretch flex h-[48px] items-center justify-center px-[16px] py-[8px] relative rounded-[8px] shrink-0" data-node-id="6007:51285" data-name="Button">
              <div className="relative shrink-0 size-[24px]" data-node-id="I6007:51285;6012:268741" data-name="Icon/Left">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconLeft} />
              </div>
              <div className="content-stretch flex gap-[8px] items-start px-[8px] relative shrink-0" data-node-id="I6007:51285;6012:268742" data-name="Text">
                <p className="[word-break:break-word] font-[inherit] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:white] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:51285;6012:268743">
                  Go Live
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ScrimDesktop className="absolute bg-[black] h-[982px] left-0 opacity-[0.48] top-0 w-[1512px]" />
      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#191b23] content-stretch flex flex-col gap-[24px] items-start left-1/2 p-[24px] rounded-[12px] top-1/2 w-[380px]" data-node-id="6007:51287" data-name="_Change Dialog">
        <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="6007:51288">
          <div className="content-stretch flex gap-[8px] items-start relative shrink-0 w-full" data-node-id="6007:51289">
            <p className="[word-break:break-word] flex-[1_0_0] font-[inherit] font-semibold leading-[24px] min-w-px not-italic relative text-[20px] text-[color:#eff0fa] tracking-[0.15px]" data-node-id="6007:51291">
              Allow to use your microphone and camera
            </p>
          </div>
          <p className="[word-break:break-word] font-[inherit] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:#c5c6d0] tracking-[0.25px] w-full" data-node-id="6007:51292">
            Access to Microphone and Camera is required. Enable permissions for Microphone and Camera by clicking “Allow” on the pop-up.
          </p>
        </div>
        <div className="content-stretch flex gap-[16px] items-center justify-end relative shrink-0 w-full" data-node-id="6007:51293" data-name="Actions">
          <div className="border border-[#444954] border-solid content-stretch flex items-center justify-center px-[16px] py-[8px] relative rounded-[8px] shrink-0" data-node-id="6007:51294" data-name="Button">
            <div className="content-stretch flex gap-[8px] items-start px-[8px] relative shrink-0" data-node-id="I6007:51294;6012:269054" data-name="Text">
              <p className="[word-break:break-word] font-[inherit] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:#eff0fa] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:51294;6012:269055">
                Dismiss
              </p>
            </div>
          </div>
          <div className="bg-[#2572ed] content-stretch flex items-center justify-center px-[16px] py-[8px] relative rounded-[8px] shrink-0" data-node-id="6007:51295" data-name="Button">
            <div className="content-stretch flex gap-[8px] items-start px-[8px] relative shrink-0" data-node-id="I6007:51295;6012:268742" data-name="Text">
              <p className="[word-break:break-word] font-[inherit] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:white] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:51295;6012:268743">
                Retry
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  ), bindings);
}
