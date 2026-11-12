const imgOutlineChevronLeft = "../../assets/14bfeb60df43f765772b779f75566a425d0755c3333ec4a984209d49e5c100f5.svg";
const imgPaginationDotIndicator = "../../assets/652517d002b171d3e22eaf1e7087ae9bc5d38516f6485adfb6c22559b5da4d03.svg";
const imgPaginationDotIndicator1 = "../../assets/f1127a5f1cddb7c987c82f8d9c3d6101f25f110c50c469ca3e78f1e798263dd5.svg";
const imgOutlineChevronRight = "../../assets/2d92501e8b3f1d0e43fc23c4ee21ec58f03f2460631054948c374bf8b67d1651.svg";
const imgImage = "../../assets/b057d86729dfa591353e7620f1f02eb2b1d6560e5edcea0359f7826f6804fb0a.png";
const imgImage1 = "../../assets/9367a4f165d47739b3a32e1bb1c16972ca8b8ea878466aaeaf596ae1872381f2.png";
const imgImage2 = "../../assets/6f07044a0471bcd4ae22918b6656b876e1349225c1fc61a1a6ddcdfa6c2f65f7.png";
const imgImage3 = "../../assets/7f6ce079a39eb8f7c375bebe6a2f4496e42d2e18e72e0513010f74cbded91876.png";
const imgImage4 = "../../assets/f636a96f30d27d7213160b41c20e7b6164d369583ca597560990c08d347a8bec.png";
const imgImage5 = "../../assets/62565362e5c77cd20444b0726229aa71dce391f7d9a52cd83755052b64e4c368.png";
const imgImage6 = "../../assets/3830118b7ca27c4fbaeee5fcccc0ac4496f23e70a3b2fcfdc0578134ff00c597.jpeg";
const imgIcon = "../../assets/361b2362fedca038aa04d3d7c8a2e21897f4b89856425d8649b4690d7769ddea.svg";
const imgIcon1 = "../../assets/4a6b85b6c35e8f2b299a9026f20068198544a2b6ec840156ffa2a1f671afdfe7.svg";
const imgIcon2 = "../../assets/f79f18901c74f213bf9b3566a55b09dd4b47a196ad2b9d98c631a95901dadc41.svg";
const imgIcon3 = "../../assets/d40020579518d3772026e28f4927a7aec5c7ecb55c5a4cea3f1e4dae5c03a755.svg";
const imgVector1 = "../../assets/bdc185dc0c747d5078cf62f94259ce8e8d006455719795ac17128cd231e80d42.svg";
const imgOutlineOverflowMoreDotsVertical = "../../assets/7b7934723e4471adce34fb6cbd102db5b5b4ea531c969fd22df2ca9630e934ae.svg";
const imgIcon4 = "../../assets/93ff6b0765ae553b1a4148f8ff6d89e26221330f7827271cee1cd654153e3729.svg";
const imgIcon5 = "../../assets/40ffbf121a4171778a16fe46d42350c593c9393e765825bd01ed092c7939f1bb.svg";
const imgIcon6 = "../../assets/da4fe1790a27d2bdd59c090e027ed52659b2f11c2d4319db181c777067386d4d.svg";
const imgIcon7 = "../../assets/3d3bd6be116020b85d1c9526c20bf1779ff792378fecd7e9f7d3418b78e140a7.svg";
const imgVector2 = "../../assets/ded864456b2e5fea7dd3a0fb6c45a3b5b1f1e6c6760ef5acac71bdd5cd12a7c5.svg";
const imgOutlineOverflowMoreDotsVertical1 = "../../assets/1d84b407b0fc6ac745f9c5de21c1664812b19f9701e911c2e8ea649b6c7dbe7e.svg";
const imgIcon8 = "../../assets/bce2a8615d376719fd918fa88b181cf368659666d21bec33c2f6719fc47c695b.svg";
const imgIcon9 = "../../assets/cb77def623e37d0fa6c4f87d7ddaf3481ecebcecfdad6dd8b444564bdb8de805.svg";
const imgIcon10 = "../../assets/ac7fe8ddeff602a2395857542a9dd19ae2167324787d9729719ed28abbca05f9.svg";
const imgIconMic = "../../assets/ca0d9f4c4b19c9bbd06990fb433756944bb7dfd19353f3bfc5deb2741b67fa99.svg";
const imgOutlineCross = "../../assets/81266674d0d286f769ba016ce096d87632cc4b823f1801bb58ec549b9bf20926.svg";
const imgOutlineSend = "../../assets/61cdfd9c079013b719b23020205cf72f2ae835e6d5315aa35c4cff1e7568a2cf.svg";
const imgVector3 = "../../assets/2bfb7aa3592b8b1f61818afb20ec12dd5e8d695ecb99dbec65c4ecaf8b9d37be.svg";
const imgPolygon1 = "../../assets/c4dffee75aea906e46179cbf17a833d5b17d1503259c4760fc2569c7058c7493.svg";
const imgOutlinePeople2 = "../../assets/57f55922082676cf276ba66db33fbe5ff7b383433ac019ce6aefb7cc373287aa.svg";
const imgOutlineChevronRight1 = "../../assets/f06cc877d0065af83797065cc1697274e69aa65c9f5d1ac784eee47e5d972dee.svg";
const imgOutlineEmoji = "../../assets/150005a89722f695433ff5b417311e4028ac57d4966f282882e1ffa7ad581de0.svg";
const imgOutlineSend1 = "../../assets/31eda2983ec32b817c3bc19d215a7f24527a8635f20f9c4f5aaadcd2cf821ef8.svg";
const imgIconMic1 = "../../assets/061b9bc588a8c5919f63423e57d20b95c98416108677bb89d1c48c1458546db9.svg";

type PaginationDotGroupProps = {
  className?: string;
  dots?: "3";
  selected?: "Left";
  showArrows?: boolean;
};

function PaginationDotGroup({ className, dots = "3", selected = "Left", showArrows = true }: PaginationDotGroupProps) {
  return (
    <div className={className || "content-stretch flex gap-[var(--spacing\\/3,12px)] items-center justify-center relative"} data-node-id="6015:2685125">
      {showArrows && (
        <div className="relative shrink-0 size-[16px]" data-node-id="6015:2685126" data-name="Outline/Chevron/Left">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineChevronLeft} />
        </div>
      )}
      <div className="relative shrink-0 size-[8px]" data-node-id="6015:2685127" data-name="_Pagination dot indicator">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPaginationDotIndicator} />
      </div>
      <div className="relative shrink-0 size-[8px]" data-node-id="6015:2685128" data-name="_Pagination dot indicator">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPaginationDotIndicator1} />
      </div>
      <div className="relative shrink-0 size-[8px]" data-node-id="6015:2685129" data-name="_Pagination dot indicator">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPaginationDotIndicator1} />
      </div>
      {showArrows && (
        <div className="relative shrink-0 size-[16px]" data-node-id="6015:2685130" data-name="Outline/Chevron/Right">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineChevronRight} />
        </div>
      )}
    </div>
  );
}

export default function Component9Peers() {
  return (
    <div className="bg-[var(--background\/dim,black)] relative size-full" data-node-id="6007:96644" data-name="9 Peers+">
      <div className="absolute bg-[var(--background\/dim,black)] content-stretch flex items-center justify-between left-0 p-[var(--spacing\/5,24px)] top-0 w-[1512px]" data-node-id="6007:96645" data-name="Top Bar/Desktop">
        <div className="content-stretch flex gap-[var(--spacing\/5,24px)] items-center relative shrink-0" data-node-id="I6007:96645;6012:265529" data-name="Left Controls">
          <div className="content-stretch flex items-center relative shrink-0" data-node-id="I6007:96645;6012:265530" data-name="Logo / Generic">
            <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="I6007:96645;6012:265530;6012:265665">
              <div className="bg-[var(--primary\/bright,#538dff)] col-1 h-[32px] ml-[14.44px] mt-0 relative row-1 w-[3.122px]" data-node-id="I6007:96645;6012:265530;6012:265688" />
              <div className="col-1 flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-1 w-[18.704px]" data-node-id="I6007:96645;6012:265530;6012:265689">
                <div className="flex-none rotate-30">
                  <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
              <div className="col-1 flex h-[3.122px] items-center justify-center ml-0 mt-[14.44px] relative row-1 w-[32px]" data-node-id="I6007:96645;6012:265530;6012:265690">
                <div className="flex-none rotate-90">
                  <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
              <div className="col-1 flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-1 w-[29.274px]" data-node-id="I6007:96645;6012:265530;6012:265691">
                <div className="flex-none rotate-120">
                  <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
              <div className="col-1 flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-1 w-[18.704px]" data-node-id="I6007:96645;6012:265530;6012:265692">
                <div className="flex-none rotate-150">
                  <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
              <div className="col-1 flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-1 w-[29.274px]" data-node-id="I6007:96645;6012:265530;6012:265693">
                <div className="flex-none rotate-60">
                  <div className="bg-[var(--primary\/bright,#538dff)] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex gap-[var(--$2,8px)] items-center justify-center relative shrink-0" data-node-id="I6007:96645;6012:265537" data-name="Right Controls">
          <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6007:96645;6012:265538" data-name="Action Button/Desktop">
            <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6007:96645;6012:265538;6012:268516" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96645;6012:265538;6012:268517" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
              </div>
            </div>
          </div>
          <div className="flex flex-row items-center self-stretch" data-node-id="I6007:96645;6012:265539">
            <div className="content-stretch flex h-full items-center justify-center relative shrink-0" data-name="Unit">
              <div className="content-stretch flex flex-col gap-[4px] h-full items-center mr-[-1px] relative shrink-0" data-node-id="I6007:96645;6012:265540" data-name="Action Button/Desktop">
                <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex flex-[1_0_0] items-center justify-center min-h-px overflow-clip px-[12px] py-[8px] relative rounded-bl-[8px] rounded-tl-[8px]" data-node-id="I6007:96645;6012:265541" data-name="Icon Button">
                  <div className="relative shrink-0 size-[16px]" data-node-id="I6007:96645;6012:265542" data-name="Icon">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
                  </div>
                  <div className="[word-break:break-word] content-stretch flex gap-[8px] items-start leading-[24px] not-italic px-[8px] relative shrink-0 text-[16px] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:96645;6012:265543" data-name="Text Box">
                    <p className="font-['Inter:Semi_Bold'] font-semibold relative shrink-0 text-[color:var(--on-surface\/high,#eff0fa)]" data-node-id="I6007:96645;6012:265544">
                      LIVE
                    </p>
                    <p className="font-['Inter:Regular'] font-normal relative shrink-0 text-[color:var(--on-surface\/medium,#c5c6d0)]" data-node-id="I6007:96645;6012:265545">
                      1:23
                    </p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[4px] items-center relative shrink-0" data-node-id="I6007:96645;6012:265549" data-name="Action Button/Desktop">
                <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[8px] relative rounded-br-[8px] rounded-tr-[8px] shrink-0" data-node-id="I6007:96645;6012:265550" data-name="Icon Button">
                  <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96645;6012:265551" data-name="Icon">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
                  </div>
                  <div className="content-stretch flex items-start px-[8px] relative shrink-0" data-node-id="I6007:96645;6012:265552" data-name="Text Box">
                    <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:96645;6012:265553">
                      End
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bg-[var(--background\/dim,black)] content-stretch flex items-center justify-between left-0 p-[var(--spacing\/3,24px)] top-[886px] w-[1512px]" data-node-id="6007:96646" data-name="Bottom Bar/Desktop">
        <div className="content-stretch flex gap-[var(--$2,16px)] items-center relative shrink-0" data-node-id="I6007:96646;6012:265418" data-name="Left">
          <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6007:96646;6012:265419" data-name="Action Button/Desktop">
            <div className="bg-[var(--surface\/brighter,#2e3038)] content-stretch flex gap-[9px] items-center justify-center overflow-clip px-[var(--$1,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6007:96646;6012:265419;6012:268610" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96646;6012:265419;6012:268611" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
              </div>
              <div className="h-[48px] relative shrink-0 w-0" data-node-id="I6007:96646;6012:265419;6012:268614">
                <div className="absolute inset-[0_-0.5px]">
                  <img alt="" className="block max-w-none size-full" src={imgVector1} />
                </div>
              </div>
              <div className="relative shrink-0 size-[24px]" data-node-id="I6007:96646;6012:265419;6012:268615" data-name="Outline/Overflow, More, Dots - Vertical">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineOverflowMoreDotsVertical} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6007:96646;6012:265420" data-name="Action Button/Desktop">
            <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex gap-[9px] items-center justify-center overflow-clip px-[var(--$1,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6007:96646;6012:265420;6012:268532" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96646;6012:265420;6012:268533" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon4} />
              </div>
              <div className="h-[48px] relative shrink-0 w-0" data-node-id="I6007:96646;6012:265420;6012:268536">
                <div className="absolute inset-[0_-0.5px]">
                  <img alt="" className="block max-w-none size-full" src={imgVector1} />
                </div>
              </div>
              <div className="relative shrink-0 size-[24px]" data-node-id="I6007:96646;6012:265420;6012:268537" data-name="Outline/Overflow, More, Dots - Vertical">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineOverflowMoreDotsVertical} />
              </div>
            </div>
          </div>
        </div>
        <div className="-translate-x-1/2 -translate-y-1/2 absolute content-stretch flex gap-[var(--$2,16px)] items-start left-1/2 top-1/2" data-node-id="I6007:96646;6012:265421" data-name="Center">
          <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6007:96646;6012:265422" data-name="Action Button/Desktop">
            <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex gap-[9px] items-center justify-center overflow-clip px-[var(--$1,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6007:96646;6012:265422;6012:268532" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96646;6012:265422;6012:268533" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon5} />
              </div>
              <div className="h-[48px] relative shrink-0 w-0" data-node-id="I6007:96646;6012:265422;6012:268536">
                <div className="absolute inset-[0_-0.5px]">
                  <img alt="" className="block max-w-none size-full" src={imgVector1} />
                </div>
              </div>
              <div className="relative shrink-0 size-[24px]" data-node-id="I6007:96646;6012:265422;6012:268537" data-name="Outline/Overflow, More, Dots - Vertical">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineOverflowMoreDotsVertical} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6007:96646;6012:265423" data-name="Action Button/Desktop">
            <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6007:96646;6012:265423;6012:268516" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96646;6012:265423;6012:268517" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon6} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6007:96646;6012:265424" data-name="Action Button/Desktop">
            <div className="bg-[var(--alert\/error\/default,#c74e5b)] content-stretch flex gap-[8px] items-center justify-center overflow-clip px-[var(--$1,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6007:96646;6012:265424;6012:268678" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96646;6012:265424;6012:268679" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon7} />
              </div>
              <div className="h-[48px] relative shrink-0 w-0" data-node-id="I6007:96646;6012:265424;6012:268682">
                <div className="absolute inset-[0_-0.5px]">
                  <img alt="" className="block max-w-none size-full" src={imgVector2} />
                </div>
              </div>
              <div className="relative shrink-0 size-[24px]" data-node-id="I6007:96646;6012:265424;6012:268683" data-name="Outline/Overflow, More, Dots - Vertical">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineOverflowMoreDotsVertical1} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex gap-[var(--$2,16px)] items-start relative shrink-0" data-node-id="I6007:96646;6012:265425" data-name="Right">
          <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6007:96646;6012:265426" data-name="Action Button/Desktop">
            <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6007:96646;6012:265426;6012:268516" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96646;6012:265426;6012:268517" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon8} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6007:96646;6012:265427" data-name="Action Button/Desktop">
            <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6007:96646;6012:265427;6012:268516" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96646;6012:265427;6012:268517" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon9} />
              </div>
              <div className="content-stretch flex items-start px-[8px] relative shrink-0" data-node-id="I6007:96646;6012:265427;6012:268518" data-name="Text Box">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:96646;6012:265427;6012:268519">
                  5
                </p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6007:96646;6012:265428" data-name="Action Button/Desktop">
            <div className="border border-[var(--border\/bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6007:96646;6012:265428;6012:268516" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96646;6012:265428;6012:268517" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon10} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="-translate-x-1/2 absolute content-stretch flex gap-[var(--spacing\/5,24px)] items-start left-1/2 px-[var(--spacing\/5,24px)] py-[8px] top-[88px] w-[1512px]" data-node-id="6007:96647">
        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] h-[790px] items-center justify-center min-w-px relative" data-node-id="6007:96648" data-name="Container">
          <div className="content-stretch flex gap-[16px] h-[242px] items-center relative shrink-0 w-[962px]" data-node-id="6007:96649" data-name="Unit">
            <div className="bg-[var(--surface\/dim,#11131a)] border-4 border-[var(--primary\/default,#2572ed)] border-solid content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,16px)]" data-node-id="6007:96650" data-name="Tile/01">
              <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:96650;6013:280862" data-name="Aspect Ratio">
                <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96650;6013:280862;6013:435024">
                  <div className="flex-none rotate-[-34.23deg] w-full">
                    <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96650;6013:280863" data-name="Avatar">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96650;6013:280863;6013:280887">
                  KA
                </p>
              </div>
              <div className="absolute inset-[-4px]" data-node-id="I6007:96650;6013:280864" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
              </div>
              <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[4px] content-stretch flex gap-[var(--$1,4px)] items-center left-[4px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6007:96650;6013:280868" data-name="Name Tag">
                <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96650;6013:280868;6013:280819" data-name="Unit">
                  <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96650;6013:280868;6013:280820">
                    James
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,16px)]" data-node-id="6007:96651" data-name="Tile/01">
              <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:96651;6013:280836" data-name="Aspect Ratio">
                <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96651;6013:280836;6013:435024">
                  <div className="flex-none rotate-[-34.23deg] w-full">
                    <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96651;6013:280837" data-name="Avatar">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96651;6013:280837;6013:280887">
                  KA
                </p>
              </div>
              <div className="absolute inset-0" data-node-id="I6007:96651;6013:280838" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
              </div>
              <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6007:96651;6013:280839" data-name="Name Tag">
                <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96651;6013:280839;6013:280819" data-name="Unit">
                  <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96651;6013:280839;6013:280820">
                    Karen A
                  </p>
                </div>
              </div>
              <div className="absolute bg-[var(--secondary\/dim,#293042)] content-stretch flex items-center justify-center p-[8px] right-[8px] rounded-[20px] size-[32px] top-[8px]" data-node-id="I6007:96651;6013:280840" data-name="Container/Mic">
                <div className="relative shrink-0 size-[16px]" data-node-id="I6007:96651;6013:280841" data-name="Icon/Mic">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
                </div>
              </div>
            </div>
            <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,16px)]" data-node-id="6007:96652" data-name="Tile/01">
              <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:96652;6013:280836" data-name="Aspect Ratio">
                <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96652;6013:280836;6013:435024">
                  <div className="flex-none rotate-[-34.23deg] w-full">
                    <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96652;6013:280837" data-name="Avatar">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96652;6013:280837;6013:280887">
                  KA
                </p>
              </div>
              <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6007:96652;6013:280839" data-name="Name Tag">
                <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96652;6013:280839;6013:280819" data-name="Unit">
                  <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96652;6013:280839;6013:280820">
                    Karen A
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex gap-[16px] h-[242px] items-center relative shrink-0 w-[962px]" data-node-id="6007:96653" data-name="Unit">
            <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,16px)]" data-node-id="6007:96654" data-name="Tile/01">
              <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:96654;6013:280836" data-name="Aspect Ratio">
                <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96654;6013:280836;6013:435024">
                  <div className="flex-none rotate-[-34.23deg] w-full">
                    <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96654;6013:280837" data-name="Avatar">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96654;6013:280837;6013:280887">
                  KA
                </p>
              </div>
              <div className="absolute inset-0" data-node-id="I6007:96654;6013:280838" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage2} />
              </div>
              <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6007:96654;6013:280839" data-name="Name Tag">
                <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96654;6013:280839;6013:280819" data-name="Unit">
                  <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96654;6013:280839;6013:280820">
                    Joy
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,16px)]" data-node-id="6007:96655" data-name="Tile/01">
              <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:96655;6013:280836" data-name="Aspect Ratio">
                <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96655;6013:280836;6013:435024">
                  <div className="flex-none rotate-[-34.23deg] w-full">
                    <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96655;6013:280837" data-name="Avatar">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96655;6013:280837;6013:280887">
                  KA
                </p>
              </div>
              <div className="absolute inset-0" data-node-id="I6007:96655;6013:280838" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage3} />
              </div>
              <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6007:96655;6013:280839" data-name="Name Tag">
                <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96655;6013:280839;6013:280819" data-name="Unit">
                  <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96655;6013:280839;6013:280820">
                    Jessica
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,16px)]" data-node-id="6007:96656" data-name="Tile/01">
              <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:96656;6013:280836" data-name="Aspect Ratio">
                <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96656;6013:280836;6013:435024">
                  <div className="flex-none rotate-[-34.23deg] w-full">
                    <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#2ac7d1] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96656;6013:280837" data-name="Avatar">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96656;6013:280837;6013:280887">
                  AP
                </p>
              </div>
              <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6007:96656;6013:280839" data-name="Name Tag">
                <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96656;6013:280839;6013:280819" data-name="Unit">
                  <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96656;6013:280839;6013:280820">
                    Aaron Pent
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex gap-[16px] h-[242px] items-center relative shrink-0 w-[962px]" data-node-id="6007:96657" data-name="Unit">
            <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,16px)]" data-node-id="6007:96658" data-name="Tile/01">
              <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:96658;6013:280836" data-name="Aspect Ratio">
                <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96658;6013:280836;6013:435024">
                  <div className="flex-none rotate-[-34.23deg] w-full">
                    <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96658;6013:280837" data-name="Avatar">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96658;6013:280837;6013:280887">
                  KA
                </p>
              </div>
              <div className="absolute inset-0" data-node-id="I6007:96658;6013:280838" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage4} />
              </div>
              <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6007:96658;6013:280839" data-name="Name Tag">
                <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96658;6013:280839;6013:280819" data-name="Unit">
                  <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96658;6013:280839;6013:280820">
                    Anita Williams
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,16px)]" data-node-id="6007:96659" data-name="Tile/01">
              <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-full" data-node-id="I6007:96659;6013:280836" data-name="Aspect Ratio">
                <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96659;6013:280836;6013:435024">
                  <div className="flex-none rotate-[-34.23deg] w-full">
                    <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#d12ac0] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96659;6013:280837" data-name="Avatar">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96659;6013:280837;6013:280887">
                  JP
                </p>
              </div>
              <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6007:96659;6013:280839" data-name="Name Tag">
                <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96659;6013:280839;6013:280819" data-name="Unit">
                  <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96659;6013:280839;6013:280820">
                    Josh Peck
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-[1_0_0] flex-col h-full items-start min-w-px overflow-clip relative rounded-[var(--radius\/2,16px)]" data-node-id="6007:96660" data-name="Tile/01">
              <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-[240px]" data-node-id="I6007:96660;6013:280836" data-name="Aspect Ratio">
                <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96660;6013:280836;6013:435024">
                  <div className="flex-none rotate-[-34.23deg] w-full">
                    <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                  </div>
                </div>
              </div>
              <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96660;6013:280837" data-name="Avatar">
                <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96660;6013:280837;6013:280887">
                  KA
                </p>
              </div>
              <div className="absolute inset-0" data-node-id="I6007:96660;6013:280838" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage5} />
              </div>
              <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6007:96660;6013:280839" data-name="Name Tag">
                <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96660;6013:280839;6013:280819" data-name="Unit">
                  <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96660;6013:280839;6013:280820">
                    Rita B (You)
                  </p>
                </div>
              </div>
            </div>
          </div>
          <PaginationDotGroup className="content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center relative shrink-0" />
        </div>
        <div className="bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col h-[790px] items-center justify-between p-[var(--spacing\/5,24px)] relative rounded-[var(--radius\/2,16px)] shrink-0 w-[400px]" data-node-id="6007:96662" data-name="Chat/Desktop/Panel">
          <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="I6007:96662;6016:2948642" data-name="Unit">
            <div className="content-stretch flex gap-[16px] items-center relative shrink-0 w-full" data-node-id="I6007:96662;6016:2948643">
              <div className="bg-[var(--surface\/default,#191b23)] content-stretch flex flex-[1_0_0] gap-[var(--$1,8px)] items-start min-w-px p-[var(--$0,4px)] relative rounded-[var(--radius\/1,8px)]" data-node-id="I6007:96662;6016:2948644" data-name="Segmented Tabs">
                <div className="bg-[var(--surface\/bright,#272a31)] content-stretch flex flex-[1_0_0] gap-[var(--$1,8px)] items-center justify-center min-w-px p-[var(--$1,8px)] relative rounded-[var(--radius\/0,4px)]" data-node-id="I6007:96662;6016:2948644;6015:1096689" data-name="_Tab">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96662;6016:2948644;6015:1096689;6015:1096698">
                    Chat
                  </p>
                </div>
                <button className="content-stretch cursor-pointer flex flex-[1_0_0] gap-[var(--$1,8px)] items-center justify-center min-w-px p-[var(--$1,8px)] relative rounded-[var(--radius\/0,4px)]" data-node-id="I6007:96662;6016:2948644;6015:1096690" data-name="_Tab">
                  <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/low,#8f9099)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96662;6016:2948644;6015:1096690;6015:1096696">
                    Participants
                  </p>
                </button>
              </div>
              <div className="relative shrink-0 size-[24px]" data-node-id="I6007:96662;6016:2948645" data-name="Outline/Cross">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineCross} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[16px] items-center relative shrink-0" data-node-id="I6007:96662;6016:2948647" data-name="Chat Empty">
            <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="I6007:96662;6016:2948648" data-name="Chat Empty">
              <div className="col-1 flex items-center justify-center ml-[136.74px] mt-[72.74px] relative row-1 size-[47.259px]" data-node-id="I6007:96662;6016:2948649">
                <div className="flex-none rotate-[-30.89deg]">
                  <div className="relative size-[34.457px]" data-name="Outline/Send">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineSend} />
                  </div>
                </div>
              </div>
              <div className="col-1 flex h-[108.814px] items-center justify-center ml-[45.62px] mt-[23.19px] relative row-1 w-[100.935px]" data-node-id="I6007:96662;6016:2948650">
                <div className="flex-none rotate-[-18.63deg]">
                  <div className="h-[89.041px] relative w-[76.498px]">
                    <div className="absolute inset-[-1.13%_-0.35%_-1.26%_-1.42%]">
                      <img alt="" className="block max-w-none size-full" src={imgVector3} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="I6007:96662;6016:2948651">
                <div className="bg-[var(--surface\/bright,#272a31)] col-1 h-[58.34px] ml-0 mt-0 relative rounded-[40.5px] row-1 w-[173.524px]" data-node-id="I6007:96662;6016:2948652">
                  <div className="absolute bg-[var(--secondary\/default,#444954)] h-[4.5px] left-[24.75px] opacity-40 rounded-[22.5px] top-[20.43px] w-[111px]" data-node-id="I6007:96662;6016:2948653" />
                  <div className="absolute bg-[var(--secondary\/default,#444954)] h-[4.5px] left-[38.25px] opacity-40 rounded-[22.5px] top-[33.93px] w-[110.25px]" data-node-id="I6007:96662;6016:2948654" />
                </div>
                <div className="col-1 flex h-[16.455px] items-center justify-center ml-[28.42px] mt-[54.6px] relative row-1 w-[23.934px]" data-node-id="I6007:96662;6016:2948655">
                  <div className="flex-none rotate-180">
                    <div className="h-[16.455px] relative w-[23.934px]">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPolygon1} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-center not-italic relative shrink-0 text-center" data-node-id="I6007:96662;6016:2948656" data-name="Text">
              <p className="font-['Inter:Semi_Bold'] font-semibold leading-[32px] relative shrink-0 text-[24px] text-[color:var(--on-surface\/high,#eff0fa)] whitespace-nowrap" data-node-id="I6007:96662;6016:2948657">
                Start a conversation
              </p>
              <p className="font-['Inter:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[0.25px] w-[344px]" data-node-id="I6007:96662;6016:2948658">
                There are no messages here yet. Start a conversation by sending a message.
              </p>
            </div>
          </div>
          <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="I6007:96662;6016:2948659" data-name="Unit">
            <div className="content-stretch flex gap-[8px] items-center py-[8px] relative shrink-0" data-node-id="I6007:96662;6108:319668" data-name="Unit">
              <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[16px] not-italic relative shrink-0 text-[12px] text-[color:var(--on-surface\/medium,#c5c6d0)] tracking-[0.4px] whitespace-nowrap" data-node-id="I6007:96662;6108:319669">
                To
              </p>
              <button className="bg-[var(--primary\/default,#2572ed)] content-stretch cursor-pointer flex gap-[var(--$0,4px)] items-center pl-[var(--$0,4px)] pr-[var(--$1,8px)] py-[var(--$0,4px)] relative rounded-[4px] shrink-0" data-node-id="I6007:96662;6108:319670" data-name="Chat Role Dropdown">
                <div className="relative shrink-0 size-[16px]" data-node-id="I6007:96662;6108:319670;6108:83267" data-name="Outline/Search">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlinePeople2} />
                </div>
                <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[16px] not-italic relative shrink-0 text-[12px] text-[color:var(--on-primary\/medium,#ccdaff)] text-center tracking-[0.4px] whitespace-nowrap" data-node-id="I6007:96662;6108:319670;6108:83268">
                  Everyone
                </p>
                <div className="relative shrink-0 size-[12px]" data-node-id="I6007:96662;6108:319670;6108:83269" data-name="Outline/Chevron/Down">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineChevronRight1} />
                </div>
              </button>
            </div>
            <div className="bg-[var(--surface\/default,#191b23)] content-stretch flex items-center justify-between px-[16px] py-[12px] relative rounded-[8px] shrink-0 w-full" data-node-id="I6007:96662;6016:2948663" data-name="Chat/Message Input/Desktop">
              <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] mr-[-24px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/low,#8f9099)] tracking-[0.25px] w-[280px]" data-node-id="I6007:96662;6016:2948663;6108:83597">
                Send a message...
              </p>
              <div className="content-stretch flex gap-[16px] items-center relative shrink-0" data-node-id="I6007:96662;6016:2948663;6108:83598" data-name="Unit">
                <div className="relative shrink-0 size-[24px]" data-node-id="I6007:96662;6016:2948663;6108:83599" data-name="Outline/Emoji">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineEmoji} />
                </div>
                <div className="relative shrink-0 size-[24px]" data-node-id="I6007:96662;6016:2948663;6108:83600" data-name="Outline/Send">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgOutlineSend1} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bg-[var(--surface\/dim,#11131a)] content-stretch flex flex-col h-[154px] items-start left-[816px] overflow-clip rounded-[var(--radius\/2,16px)] top-[716px]" data-node-id="6007:96663" data-name="Video Tile">
        <div className="bg-[var(--background\/default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-[240px]" data-node-id="I6007:96663;6013:280836" data-name="Aspect Ratio">
          <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96663;6013:280836;6013:435024">
            <div className="flex-none rotate-[-34.23deg] w-full">
              <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
            </div>
          </div>
        </div>
        <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing\/3,12px)] items-center justify-center left-1/2 p-[var(--spacing\/3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96663;6013:280837" data-name="Avatar">
          <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base\/white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96663;6013:280837;6013:280887">
            KA
          </p>
        </div>
        <div className="absolute inset-0" data-node-id="I6007:96663;6013:280838" data-name="Image">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage6} />
        </div>
        <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(--$1,4px)] items-center left-[8px] px-[var(--$2,8px)] py-[var(--$1,4px)] rounded-[8px]" data-node-id="I6007:96663;6013:280839" data-name="Name Tag">
          <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96663;6013:280839;6013:280819" data-name="Unit">
            <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface\/high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96663;6013:280839;6013:280820">
              Rita B
            </p>
          </div>
        </div>
        <div className="absolute bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex items-center justify-center px-[8px] py-[4px] right-[8px] rounded-[8px] size-[28px]" data-node-id="I6007:96663;6013:280843" data-name="Container/Menu">
          <div className="relative shrink-0 size-[20px]" data-node-id="I6007:96663;6013:280844" data-name="Icon/Mic">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic1} />
          </div>
        </div>
      </div>
    </div>
  );
}

SUPER CRITICAL: The generated React+Tailwind code MUST be converted to match the target project's technology stack and styling system.
1. Analyze the target codebase to identify: technology stack, styling approach, component patterns, and design tokens
2. Convert React syntax to the target framework/library
3. Transform all Tailwind classes to the target styling system while preserving exact visual design
4. Follow the project's existing patterns and conventions
DO NOT install any Tailwind as a dependency unless the user instructs you to do so.


Node ids have been added to the code as data attributes, e.g. `data-node-id="1:2"`.

These styles are contained in the design: Desktop/Button-Semibold-16px: Font(family: "Inter", style: Semi Bold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0.5), Desktop/Body 1-Regular-16px: Font(family: "Inter", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0.5), Desktop/Heading 4-Semibold-34px: Font(family: "Inter", style: Semi Bold, size: 34, weight: 600, lineHeight: 40, letterSpacing: 0.25), Desktop/Body 2-Regular-14px: Font(family: "Inter", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0.25), Desktop/Body 2-Semibold-14px: Font(family: "Inter", style: Semi Bold, size: 14, weight: 600, lineHeight: 20, letterSpacing: 0.25), Desktop/Heading 5-Semibold-24px: Font(family: "Inter", style: Semi Bold, size: 24, weight: 600, lineHeight: 32, letterSpacing: 0), Desktop/Caption-Regular-12px: Font(family: "Inter", style: Regular, size: 12, weight: 400, lineHeight: 16, letterSpacing: 0.4000000059604645).

Component descriptions: The following components have usage descriptions or documentation links defined in Figma. These descriptions provide important context about the intended usage, best practices, and any constraints for each component. Follow these guidelines when implementing or using these components.

## Top Bar/Desktop
**Node ID:** 6012:265477

Used in the top of the screen with controls and information about the stream.

## Action Button/Desktop
**Node ID:** 6012:268514

To be used in control bars and pre-join flows.

## Bottom Bar/Desktop
**Node ID:** 6012:265401

Used in the bottom of the screen with controls of the stream.

## Outline/People-2
**Node ID:** 6013:634717

user, person

## Chat/Desktop/Panel
**Node ID:** 6016:2948622

Used to show the messages within the app on the right side of the screen.

## Segmented Tabs
**Node ID:** 6015:1096687

Tabs organize content across different screens, data sets, and other interactions.

## Chat Role Dropdown
**Node ID:** 6108:83248

Used within chats panel to chat with a particular role or everyone.

The generated code contains image and SVG URL constants, e.g. const image = '[illustrative-temporary-asset-example]'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
