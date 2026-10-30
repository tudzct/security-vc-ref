interface DialogProps {action:'START'|'STOP';busy:boolean;onCancel:()=>void;onConfirm:()=>void}

export function DesktopRecordingDialog({action,busy,onCancel,onConfirm}:DialogProps){return (<div className="absolute bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col gap-[var(--spacing-4,16px)] items-start justify-center overflow-clip p-[var(--spacing-4,16px)] right-[24px] rounded-[var(--radius-2,16px)] top-[80px] w-[308px]" data-node-id="6007:57984" data-name="Dialog - Stop Recording">
        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="I6007:57984;6012:270688" data-name="Text">
          <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-medium,#c5c6d0)] tracking-[0.25px] w-full" data-node-id="I6007:57984;6012:270689">
            {action==='START'?'Choose this session tab or window to capture its actual media.':'Are you sure you want to stop recording? You can’t undo this action.'}
          </p>
        </div>
        <div className="content-stretch flex gap-[16px] items-center justify-end relative shrink-0 w-full" data-node-id="I6007:57984;6012:270690" data-name="Actions">
          <button className="border border-[var(--secondary-default,#444954)] border-solid content-stretch flex flex-[1_0_0] h-[48px] items-center justify-center min-w-px px-[var(--spacing-4,16px)] py-[var(---2,8px)] relative rounded-[var(--radius-1,8px)]" data-node-id="I6007:57984;6012:270691" data-name="Button" type="button" disabled={busy} onClick={onCancel} aria-label={'Cancel recording control'}>
            <div className="content-stretch flex gap-[var(---2,8px)] items-start px-[var(---2,8px)] relative shrink-0" data-node-id="I6007:57984;6012:270691;6012:269054" data-name="Text">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-surface-high,#eff0fa)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:57984;6012:270691;6012:269055">
                Cancel
              </p>
            </div>
          </button>
          <button className="bg-[var(--alert-error-default,#c74e5b)] border border-[var(--alert-error-default,#c74e5b)] border-solid content-stretch flex flex-[1_0_0] h-[48px] items-center justify-center min-w-px px-[var(--spacing-4,16px)] py-[var(---2,8px)] relative rounded-[var(--radius-1,8px)]" data-node-id="I6007:57984;6012:270692" data-name="Button" type="button" disabled={busy} onClick={onConfirm} aria-label={action==='START'?'Confirm start recording':'Confirm stop recording'}>
            <div className="content-stretch flex gap-[var(---2,8px)] items-start px-[var(---2,8px)] relative shrink-0" data-node-id="I6007:57984;6012:270692;6012:268742" data-name="Text">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--alert-error-brighter,#ffedec)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:57984;6012:270692;6012:268743">{busy?'Please wait…':action==='START'?'Start':'Stop'}</p>
            </div>
          </button>
        </div>
      </div>);}

const imgOutlineAlertTriangle="/recording-assets/34e9c70c04778f30fcd4869b1c0508b219e639674d09423627de70ae633cb22a.svg";
const imgOutlineCross="/recording-assets/4ef794674b3d3301fbb683b7a055568ee212310eb9457c49d961546d624aaf11.svg";
export function MobileRecordingDialog({action,busy,onCancel,onConfirm}:DialogProps){return (<div className="-translate-x-1/2 absolute bg-[var(--surface-dim,#11131a)] bottom-0 content-stretch flex flex-col gap-[var(--spacing-4,16px)] items-center left-1/2 overflow-clip pb-[var(--spacing-6,32px)] pt-[var(--spacing-5,24px)] rounded-tl-[var(--radius-2,16px)] rounded-tr-[var(--radius-2,16px)] w-[393px]" data-node-id="6012:53855" data-name="Action Panel">
        <div className="content-stretch flex flex-col gap-[16px] items-center px-[24px] relative shrink-0 w-full" data-node-id="I6012:53855;6016:2882616" data-name="Unit">
          <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="I6012:53855;6016:2882617" data-name="Text">
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0 w-full" data-node-id="I6012:53855;6016:2882618">
              <div className="relative shrink-0 size-[24px]" data-node-id="I6012:53855;6016:2882619" data-name="Outline/Alert-Triangle">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineAlertTriangle} />
              </div>
              <p className="[word-break:break-word] flex-[1_0_0] font-['Inter:Semi_Bold'] font-semibold leading-[24px] min-w-px not-italic relative text-[20px] text-[color:var(--alert-error-default,#c74e5b)] tracking-[0.15px]" data-node-id="I6012:53855;6016:2882620">{action==='START'?'Start Recording':'Stop Recording'}</p>
              <button className="relative shrink-0 size-[24px]" data-node-id="I6012:53855;6016:2882621" data-name="Outline/Cross" type="button" disabled={busy} onClick={onCancel} aria-label={'Cancel recording control'}>
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineCross} />
              </button>
            </div>
            <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-medium,#c5c6d0)] tracking-[0.25px] w-full" data-node-id="I6012:53855;6016:2882622">
              {action==='START'?'Choose this session tab or window to capture its actual media.':'Are you sure you want to stop recording? You can’t undo this action.'}
            </p>
          </div>
          <button className="bg-[var(--alert-error-default,#c74e5b)] content-stretch flex h-[48px] items-center justify-center px-[var(--spacing-4,16px)] py-[var(---2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0 w-full" data-node-id="I6012:53855;6016:2882623" data-name="Button" type="button" disabled={busy} onClick={onConfirm} aria-label={action==='START'?'Confirm start recording':'Confirm stop recording'}>
            <div className="content-stretch flex gap-[var(---2,8px)] items-start px-[var(---2,8px)] relative shrink-0" data-node-id="I6012:53855;6016:2882623;6012:269010" data-name="Text">
              <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--alert-error-brighter,#ffedec)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6012:53855;6016:2882623;6012:269011">{action==='START'?'Start Recording':'Stop Recording'}</p>
            </div>
          </button>
        </div>
        <div className="absolute bottom-0 content-stretch flex flex-col items-center left-[129.5px] pb-[8px]" data-node-id="I6012:53855;6016:2882624" data-name="Home">
          <div className="bg-white h-[5px] relative rounded-[100px] shrink-0 w-[134px]" data-node-id="I6012:53855;6016:2882625" data-name="Home Indicator" />
        </div>
      </div>);}
