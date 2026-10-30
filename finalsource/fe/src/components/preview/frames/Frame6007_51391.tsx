// Adapted from the immutable Figma capture; node IDs preserve visual provenance.
import { bindCapturedTree, type FrameBindings } from "../bindCapturedTree";

const imgImage = "/preview-assets/62565362e5c77cd20444b0726229aa71dce391f7d9a52cd83755052b64e4c368.png";
const imgProgressIndicatorsCircular = "/preview-assets/4666c01a42411445f39b0157d4e30cdd3e2a0c6055268894574a8e9082157871.svg";

export default function Starting({ bindings }: { bindings?: FrameBindings }) {
  return bindCapturedTree((
    <div className="bg-[black] relative size-full" data-node-id="6007:51391" data-name="Starting">
      <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#11131a] content-stretch flex flex-col h-[912px] items-start left-1/2 overflow-clip rounded-[16px] top-1/2 w-[1216px]" data-node-id="6007:51392" data-name="Video Tile">
        <div className="bg-[#11131a] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:51392;6013:280836" data-name="Aspect Ratio">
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
        <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[12px] items-center justify-center left-1/2 p-[12px] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:51392;6013:280837" data-name="Avatar">
          <p className="[word-break:break-word] font-[inherit] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:white] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:51392;6013:280837;6013:280887">
            KA
          </p>
        </div>
        <div className="absolute inset-0" data-node-id="I6007:51392;6013:280838" data-name="Image">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
        </div>
      </div>
      <div className="absolute bg-[rgba(0,0,0,0.64)] h-[982px] left-0 top-0 w-[1512px]" data-node-id="6007:51393" data-name="Scrim/Desktop" />
      <div className="-translate-x-1/2 -translate-y-1/2 absolute content-stretch flex flex-col gap-[29px] items-center left-[calc(50%+0.5px)] top-[calc(50%-0.5px)]" data-node-id="6007:51394" data-name="Unit">
        <div className="relative shrink-0 size-[56px]" data-node-id="6007:51395" data-name="Progress Indicators/Circular">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgProgressIndicatorsCircular} />
        </div>
        <p className="[word-break:break-word] font-[inherit] font-semibold leading-[32px] not-italic relative shrink-0 text-[24px] text-[color:#eff0fa] text-center whitespace-nowrap" data-node-id="6007:51396">
          Going live...
        </p>
      </div>
    </div>
  ), bindings);
}
