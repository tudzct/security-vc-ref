// Adapted from the immutable Figma capture; node IDs preserve visual provenance.
import { bindCapturedTree, type FrameBindings } from "../bindCapturedTree";

export default function ScreenHeader({ bindings }: { bindings?: FrameBindings }) {
  return bindCapturedTree((
    <div className="border-[#eff0fa] border-l-2 border-solid content-stretch flex flex-col items-start pl-[24px] relative size-full" data-node-id="6064:79302" data-name="Screen Header">
      <div className="[word-break:break-word] content-stretch flex flex-col items-start not-italic relative shrink-0 w-full" data-node-id="I6064:79302;6012:42461" data-name="Unit">
        <p className="font-[inherit] font-semibold leading-[32px] relative shrink-0 text-[24px] text-[color:#eff0fa] w-full" data-node-id="I6064:79302;6012:42462">
          Broadcaster POV
        </p>
        <p className="font-[inherit] font-normal leading-[24px] relative shrink-0 text-[16px] text-[color:#c5c6d0] tracking-[0.5px] w-full" data-node-id="I6064:79302;6012:42463">{`Broadcaster has the ability to start a stream, therefore the 'Go Live' button.`}</p>
      </div>
    </div>
  ), bindings);
}
