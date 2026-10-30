// Frozen Figma dataset 2026-10-27-100ms-uc02-001; preserve captured hierarchy.
import { bindCapturedTree, type FrameBindings } from "../bindCapturedTree";
const imgProgressIndicatorsCircular = "/preview-assets/6938555ddb12050994118f05ef9adc0c4237bcc53483b732227feb7b6b65aeb9.svg";

export default function PreviewLoading({ bindings }: { bindings?: FrameBindings }) {
  return bindCapturedTree((
    <div className="bg-[black] relative size-full" data-node-id="6012:45649" data-name="Preview - Loading">
      <div className="-translate-x-1/2 -translate-y-1/2 absolute left-1/2 size-[56px] top-1/2" data-node-id="6012:45650" data-name="Progress Indicators/Circular">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgProgressIndicatorsCircular} />
      </div>
      <div className="absolute content-stretch flex flex-col items-center left-[128px] pb-[8px] top-[839px]" data-node-id="6012:45651" data-name="Home">
        <div className="bg-white h-[5px] relative rounded-[100px] shrink-0 w-[134px]" data-node-id="6012:45652" data-name="Home Indicator" />
      </div>
    </div>
  ), bindings);
}
