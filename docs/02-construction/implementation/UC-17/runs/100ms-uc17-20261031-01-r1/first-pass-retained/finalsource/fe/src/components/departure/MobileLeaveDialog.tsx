interface DialogProps { busy: boolean; onCancel: () => void; onConfirm: () => void }
const imgIcon7 = "/participant-assets/5cdb755f54c3dcc88937e88502ccc5cb1944b4e092edcec1d17750d6571190c3.svg";
const imgIcon8 = "/participant-assets/dec7fa89d218e65a7671046f19774588fb89c7720edb7cb06bdb70d5229716f9.svg";
export function MobileLeaveDialog({busy,onCancel,onConfirm}: DialogProps) { return (<div className="-translate-x-1/2 absolute bg-[var(--surface-dim,#11131a)] bottom-0 content-stretch flex flex-col items-center justify-center left-1/2 overflow-clip rounded-tl-[var(--radius-1,8px)] rounded-tr-[var(--radius-1,8px)] w-[393px]" data-node-id="6066:112574" data-name="Menu/Leave/Mobile">
        <div className="content-stretch flex items-start p-[var(--spacing-5,24px)] relative shrink-0 w-full" data-node-id="I6066:112574;6015:2218755" data-name="Text">
          <div className="content-stretch flex flex-[1_0_0] gap-[var(--spacing-4,16px)] items-start min-w-px relative" data-node-id="I6066:112574;6015:2218756">
            <div className="relative shrink-0 size-[24px]" data-node-id="I6066:112574;6015:2218757" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon7} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[var(--placeholder-1,4px)] items-start min-w-px not-italic relative" data-node-id="I6066:112574;6015:2218758">
              <p className="font-['Inter'] font-semibold leading-[24px] relative shrink-0 text-[20px] text-[color:var(--on-surface-high,#eff0fa)] tracking-[0.15px] w-full" data-node-id="I6066:112574;6015:2218759">
                Leave
              </p>
              <p className="font-['Inter'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--on-surface-medium,#c5c6d0)] tracking-[0.25px] w-full" data-node-id="I6066:112574;6015:2218760">
                Others will continue after you leave. You can join the session again.
              </p>
            </div>
          </div>
        </div>
        <div className="bg-[var(--alert-error-dim,#270005)] content-stretch flex items-start p-[var(--spacing-5,24px)] relative shrink-0 w-full" data-node-id="I6066:112574;6015:2218761" data-name="Text">
          <div className="content-stretch flex flex-[1_0_0] gap-[var(--spacing-4,16px)] items-start min-w-px relative" data-node-id="I6066:112574;6015:2218762">
            <div className="relative shrink-0 size-[24px]" data-node-id="I6066:112574;6015:2218763" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon8} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[var(--placeholder-1,4px)] items-start min-w-px not-italic relative" data-node-id="I6066:112574;6015:2218764">
              <p className="font-['Inter'] font-semibold leading-[24px] relative shrink-0 text-[20px] text-[color:var(--alert-error-brighter,#ffedec)] tracking-[0.15px] w-full" data-node-id="I6066:112574;6015:2218765">
                End Session
              </p>
              <p className="font-['Inter'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--alert-error-bright,#ffb2b6)] tracking-[0.25px] w-full" data-node-id="I6066:112574;6015:2218766">
                The session will end for everyone in the room immediately.
              </p>
            </div>
          </div>
        </div>
      </div>); }
