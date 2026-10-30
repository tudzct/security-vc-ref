const imgOutlineChevronLeft = "/device-assets/8bdb98583c332df47dbb0a087e40509db7be5cee812d47e3b6a8987e0bface48.svg";
const imgOutlineLockLockOff = "/device-assets/0c165fd4b8c25b696decb2e7a28eebf7efe82f48e73e9c9d0a05bc48f30f1992.svg";

export default function DeviceSnapshot6066_89077() {
  return (
    <div className="bg-[var(--background-dim,black)] content-stretch flex flex-col gap-[16px] items-center justify-end pb-[32px] pt-[24px] px-[8px] relative size-full" data-node-id="6066:89077" data-name="Permission">
      <button className="absolute content-stretch cursor-pointer flex items-start left-[16px] top-[16px]" data-node-id="6066:89078" data-name="Action Icon/Mweb">
        <div className="bg-[var(--surface-default,#191b23)] content-stretch flex items-start p-[8px] relative rounded-[40px] shrink-0" data-node-id="I6066:89078;1616:104627" data-name="Button">
          <div className="relative shrink-0 size-[24px]" data-node-id="I6066:89078;1616:104628" data-name="Chevron/Left">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineChevronLeft} />
          </div>
        </div>
      </button>
      <div className="-translate-x-1/2 -translate-y-1/2 absolute content-stretch flex flex-col gap-[16px] items-center left-1/2 top-1/2 w-[342px]" data-node-id="6066:89079" data-name="Unit">
        <div className="bg-[var(--surface-default,#191b23)] content-stretch flex items-center justify-center relative rounded-[100px] shrink-0 size-[80px]" data-node-id="6066:89080">
          <div className="relative shrink-0 size-[56px]" data-node-id="6066:89081" data-name="Outline/Lock/Lock Off">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineLockLockOff} />
          </div>
        </div>
        <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-center not-italic relative shrink-0 text-center" data-node-id="6066:89082">
          <p className="font-['Inter'] font-semibold leading-[32px] relative shrink-0 text-[24px] text-[color:var(--on-surface-high,#eff0fa)] w-[312px]" data-node-id="6066:89083">
            Enable permissions
          </p>
          <p className="font-['Inter'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--on-surface-medium,#c5c6d0)] tracking-[0.25px] w-[342px]" data-node-id="6066:89084">
            Just a few things before you join
          </p>
        </div>
      </div>
      <div className="content-stretch flex flex-col items-center relative shrink-0" data-node-id="6066:89085">
        <div className="bg-[var(--primary-default,#2572ed)] content-stretch flex h-[48px] items-center justify-center px-[var(--spacing-4,16px)] py-[var(---2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0 w-[342px]" data-node-id="6066:89086" data-name="Button">
          <div className="content-stretch flex gap-[var(---2,8px)] items-start px-[var(---2,8px)] relative shrink-0" data-node-id="I6066:89086;6012:268742" data-name="Text">
            <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-primary-high,white)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6066:89086;6012:268743">
              Grant Permissions
            </p>
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex flex-col items-center left-[128px] pb-[8px] top-[839px]" data-node-id="6066:89087" data-name="Home">
        <div className="bg-white h-[5px] relative rounded-[100px] shrink-0 w-[134px]" data-node-id="6066:89088" data-name="Home Indicator" />
      </div>
    </div>
  );
}
