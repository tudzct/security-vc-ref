// Adapted from the immutable Figma capture; node IDs preserve visual provenance.
import { bindCapturedTree, type FrameBindings } from "../bindCapturedTree";

const imgProgressIndicatorsCircular = "/preview-assets/6938555ddb12050994118f05ef9adc0c4237bcc53483b732227feb7b6b65aeb9.svg";

export default function PreviewLoading({ bindings }: { bindings?: FrameBindings }) {
  return bindCapturedTree((
    <div className="bg-[black] relative size-full" data-node-id="6066:89007" data-name="Preview - Loading">
      <div className="-translate-x-1/2 -translate-y-1/2 absolute left-1/2 size-[56px] top-1/2" data-node-id="6066:89008" data-name="Progress Indicators/Circular">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgProgressIndicatorsCircular} />
      </div>
      <div className="absolute content-stretch flex flex-col items-center left-[128px] pb-[8px] top-[839px]" data-node-id="6066:89009" data-name="Home">
        <div className="bg-white h-[5px] relative rounded-[100px] shrink-0 w-[134px]" data-node-id="6066:89010" data-name="Home Indicator" />
      </div>
    </div>
  ), bindings);
}
