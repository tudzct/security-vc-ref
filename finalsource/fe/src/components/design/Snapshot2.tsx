const imgProgressIndicatorsCircular = "/broadcast-assets/6938555ddb12050994118f05ef9adc0c4237bcc53483b732227feb7b6b65aeb9.svg";

export default function Snapshot2() {
  return (
    <div className="bg-[var(--background-dim,black)] relative size-full" data-node-id="6007:51128" data-name="Details Filled">
      <div className="-translate-x-1/2 -translate-y-1/2 absolute content-stretch flex flex-col gap-[29px] items-center left-1/2 top-[calc(50%-0.5px)]" data-node-id="6007:51129" data-name="Unit">
        <div className="relative shrink-0 size-[56px]" data-node-id="6007:51130" data-name="Progress Indicators/Circular">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgProgressIndicatorsCircular} />
        </div>
        <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[32px] not-italic relative shrink-0 text-[24px] text-[color:var(--on-surface-high,#eff0fa)] text-center whitespace-nowrap" data-node-id="6007:51131">
          Joining...
        </p>
      </div>
    </div>
  );
}
