// Frozen Figma dataset 2026-10-27-100ms-uc02-001; preserve captured hierarchy.
import { bindCapturedTree, type FrameBindings } from "../bindCapturedTree";
const imgProgressIndicatorsCircular = "/preview-assets/6938555ddb12050994118f05ef9adc0c4237bcc53483b732227feb7b6b65aeb9.svg";

export default function JoiningNoVideo({ bindings }: { bindings?: FrameBindings }) {
  return bindCapturedTree((
    <div className="bg-[black] relative size-full" data-node-id="6012:45762" data-name="Joining - No Video">
      <p className="-translate-x-1/2 [word-break:break-word] absolute font-[inherit] font-normal leading-[24px] left-1/2 not-italic text-[16px] text-[color:#eff0fa] text-center top-[calc(50%+62px)] tracking-[0.5px] whitespace-nowrap" data-node-id="6012:45763">
        Starting live stream...
      </p>
      <div className="-translate-x-1/2 -translate-y-1/2 absolute left-1/2 size-[56px] top-[calc(50%+5px)]" data-node-id="6012:45764" data-name="Progress Indicators/Circular">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgProgressIndicatorsCircular} />
      </div>
    </div>
  ), bindings);
}
