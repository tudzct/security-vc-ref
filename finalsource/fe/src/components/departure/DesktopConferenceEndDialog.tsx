interface DialogProps { busy: boolean; onCancel: () => void; onConfirm: () => void }
const imgOutlineAlertTriangle = "/participant-assets/34e9c70c04778f30fcd4869b1c0508b219e639674d09423627de70ae633cb22a.svg";
export function DesktopConferenceEndDialog({busy,onCancel,onConfirm}: DialogProps) { return (<div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col gap-[16px] items-start justify-center left-[calc(50%-30px)] p-[var(--spacing-5,24px)] rounded-[var(--radius-2,16px)] top-[calc(50%+24px)] w-[360px]" data-node-id="6007:58171" data-name="Dialog/End">
        <div className="content-stretch flex flex-col gap-[var(--placeholder-2,8px)] items-start relative shrink-0 w-full" data-node-id="I6007:58171;6012:271898" data-name="Text">
          <div className="content-stretch flex gap-[var(--placeholder-2,8px)] items-start relative shrink-0 w-full" data-node-id="I6007:58171;6012:271899" data-name="Unit">
            <div className="relative shrink-0 size-[24px]" data-node-id="I6007:58171;6012:271900" data-name="Outline/Alert-Triangle">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineAlertTriangle} />
            </div>
            <p className="[word-break:break-word] flex-[1_0_0] font-['Inter'] font-semibold leading-[24px] min-w-px not-italic relative text-[20px] text-[color:var(--alert-error-default,#c74e5b)] tracking-[0.15px]" data-node-id="I6007:58171;6012:271901">
              End Session
            </p>
          </div>
          <p className="[word-break:break-word] font-['Inter'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-medium,#c5c6d0)] tracking-[0.25px] w-full" data-node-id="I6007:58171;6012:271902">
            The session will end for everyone and all the activities will stop. You can’t undo this action.
          </p>
        </div>
        <div className="content-stretch flex gap-[var(--spacing-4,16px)] items-center justify-end relative shrink-0 w-full" data-node-id="I6007:58171;6012:271903" data-name="Actions">
          <button className="border border-[var(--secondary-default,#444954)] border-solid content-stretch flex flex-[1_0_0] h-[48px] items-center justify-center min-w-px px-[var(--spacing-4,16px)] py-[var(--placeholder-2,8px)] relative rounded-[var(--radius-1,8px)]" data-node-id="I6007:58171;6012:271904" data-name="Button" type="button" disabled={busy} onClick={onCancel} aria-label="Cancel end session">
            <div className="content-stretch flex gap-[var(--placeholder-2,8px)] items-start px-[var(--placeholder-2,8px)] relative shrink-0" data-node-id="I6007:58171;6012:271904;6012:269054" data-name="Text">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-surface-high,#eff0fa)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:58171;6012:271904;6012:269055">
                Cancel
              </p>
            </div>
          </button>
          <button className="bg-[var(--alert-error-default,#c74e5b)] border border-[var(--alert-error-default,#c74e5b)] border-solid content-stretch flex flex-[1_0_0] h-[48px] items-center justify-center min-w-px px-[var(--spacing-4,16px)] py-[var(--placeholder-2,8px)] relative rounded-[var(--radius-1,8px)]" data-node-id="I6007:58171;6012:271905" data-name="Button" type="button" disabled={busy} onClick={onConfirm} aria-label="Confirm end session">
            <div className="content-stretch flex gap-[var(--placeholder-2,8px)] items-start px-[var(--placeholder-2,8px)] relative shrink-0" data-node-id="I6007:58171;6012:271905;6012:268742" data-name="Text">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--alert-error-brighter,#ffedec)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:58171;6012:271905;6012:268743">
                End Session
              </p>
            </div>
          </button>
        </div>
      </div>); }
