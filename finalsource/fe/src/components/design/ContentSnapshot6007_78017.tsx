const imgImage = "/content-assets/1dccfae1bd01415e6983c05dbc21125d7dcfe0782262c4d215a045bf35b62c42.png";
const imgIcon = "/content-assets/d6d9baa56be79f75830ce5c4cfc6d15e42f2486438b66d07bb7249b7f3de0e9f.svg";
const imgIconMic = "/content-assets/bd620687d8b4914ded32460775e33f30542fc49df9d22ef0b0bfe68702cbae1c.svg";

export default function ContentSnapshot6007_78017() {
  return (
    <div className="bg-[var(--background-dim,black)] relative size-full" data-node-id="6007:78017" data-name="Full Screen">
      <div className="absolute bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col gap-[var(---2,8px)] h-[982px] items-center left-0 overflow-clip rounded-[var(--radius-2,16px)] top-0 w-[1512px]" data-node-id="6007:78018" data-name="Screenshare Tile/Desktop">
        <div className="flex-[1_0_0] min-h-px relative rounded-[16px] w-full" data-node-id="I6007:78018;6015:1294449" data-name="Image">
          <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none rounded-[16px] size-full" src={imgImage} />
        </div>
        <div className="absolute bg-[var(--background-dim-64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[6px] items-center justify-center left-[9px] px-[8px] py-[4px] rounded-[8px]" data-node-id="I6007:78018;6015:1294450" data-name="Name">
          <div className="relative shrink-0 size-[20px]" data-node-id="I6007:78018;6015:1294451" data-name="Icon">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
          </div>
          <p className="[word-break:break-word] font-['Inter'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:78018;6015:1294452">
            Karen A is sharing their screen
          </p>
        </div>
        <div className="absolute bg-[var(--background-dim-64,rgba(0,0,0,0.64))] content-stretch flex items-center justify-center px-[8px] py-[4px] right-[8px] rounded-[8px] size-[40px] top-[8px]" data-node-id="I6007:78018;6015:1294453" data-name="Container/Full">
          <div className="relative shrink-0 size-[24px]" data-node-id="I6007:78018;6015:1294454" data-name="Icon/Mic">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
          </div>
        </div>
      </div>
    </div>
  );
}
