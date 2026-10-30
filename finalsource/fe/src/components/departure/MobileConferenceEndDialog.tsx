interface DialogProps { busy: boolean; onCancel: () => void; onConfirm: () => void }
const imgOutlineAlertTriangle = "/participant-assets/34e9c70c04778f30fcd4869b1c0508b219e639674d09423627de70ae633cb22a.svg";
const imgOutlineCross = "/participant-assets/4ef794674b3d3301fbb683b7a055568ee212310eb9457c49d961546d624aaf11.svg";
export function MobileConferenceEndDialog({busy,onCancel,onConfirm}: DialogProps) { return (<div className="-translate-x-1/2 absolute bg-[var(--surface-dim,#11131a)] bottom-0 content-stretch flex flex-col gap-[var(--spacing-4,16px)] items-center left-1/2 overflow-clip pb-[var(--spacing-6,32px)] pt-[var(--spacing-5,24px)] rounded-tl-[var(--radius-2,16px)] rounded-tr-[var(--radius-2,16px)] w-[393px]" data-node-id="6066:112584" data-name="Action Panel">
        <div className="content-stretch flex flex-col gap-[24px] items-center px-[24px] relative shrink-0 w-full" data-node-id="I6066:112584;6016:2882605" data-name="Unit">
          <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="I6066:112584;6016:2882606" data-name="Text">
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0 w-full" data-node-id="I6066:112584;6016:2882607">
              <div className="relative shrink-0 size-[24px]" data-node-id="I6066:112584;6016:2882608" data-name="Outline/Alert-Triangle">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineAlertTriangle} />
              </div>
              <p className="[word-break:break-word] flex-[1_0_0] font-['Inter'] font-semibold leading-[24px] min-w-px not-italic relative text-[20px] text-[color:var(--alert-error-default,#c74e5b)] tracking-[0.15px]" data-node-id="I6066:112584;6016:2882609">
                End Session
              </p>
              <button className="relative shrink-0 size-[24px]" data-node-id="I6066:112584;6016:2882610" data-name="Outline/Cross" type="button" disabled={busy} onClick={onCancel} aria-label="Cancel end session">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineCross} />
              </button>
            </div>
            <p className="[word-break:break-word] font-['Inter'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-medium,#c5c6d0)] tracking-[0.25px] w-full" data-node-id="I6066:112584;6016:2882611">
              The session will end for everyone in the room immediately.
            </p>
          </div>
          <button className="bg-[var(--alert-error-default,#c74e5b)] content-stretch flex h-[48px] items-center justify-center px-[var(--spacing-4,16px)] py-[var(--placeholder-2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0 w-full" data-node-id="I6066:112584;6016:2882612" data-name="Button" type="button" disabled={busy} onClick={onConfirm} aria-label="Confirm end session">
            <div className="content-stretch flex gap-[var(--placeholder-2,8px)] items-start px-[var(--placeholder-2,8px)] relative shrink-0" data-node-id="I6066:112584;6016:2882612;6012:269010" data-name="Text">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--alert-error-brighter,#ffedec)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6066:112584;6016:2882612;6012:269011">
                End Session
              </p>
            </div>
          </button>
        </div>
        <div className="absolute bottom-0 content-stretch flex flex-col items-center left-[129.5px] pb-[8px]" data-node-id="I6066:112584;6016:2882613" data-name="Home">
          <div className="bg-white h-[5px] relative rounded-[100px] shrink-0 w-[134px]" data-node-id="I6066:112584;6016:2882614" data-name="Home Indicator" />
        </div>
      </div>); }
