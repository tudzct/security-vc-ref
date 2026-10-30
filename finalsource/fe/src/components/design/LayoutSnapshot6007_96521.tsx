const imgOutlineChevronLeft = "/layout-assets/14bfeb60df43f765772b779f75566a425d0755c3333ec4a984209d49e5c100f5.svg";
const imgPaginationDotIndicator = "/layout-assets/652517d002b171d3e22eaf1e7087ae9bc5d38516f6485adfb6c22559b5da4d03.svg";
const imgPaginationDotIndicator1 = "/layout-assets/f1127a5f1cddb7c987c82f8d9c3d6101f25f110c50c469ca3e78f1e798263dd5.svg";
const imgOutlineChevronRight = "/layout-assets/2d92501e8b3f1d0e43fc23c4ee21ec58f03f2460631054948c374bf8b67d1651.svg";
const imgImage = "/layout-assets/b057d86729dfa591353e7620f1f02eb2b1d6560e5edcea0359f7826f6804fb0a.png";
const imgImage1 = "/layout-assets/9367a4f165d47739b3a32e1bb1c16972ca8b8ea878466aaeaf596ae1872381f2.png";
const imgImage2 = "/layout-assets/6f07044a0471bcd4ae22918b6656b876e1349225c1fc61a1a6ddcdfa6c2f65f7.png";
const imgImage3 = "/layout-assets/7f6ce079a39eb8f7c375bebe6a2f4496e42d2e18e72e0513010f74cbded91876.png";
const imgImage4 = "/layout-assets/f636a96f30d27d7213160b41c20e7b6164d369583ca597560990c08d347a8bec.png";
const imgImage5 = "/layout-assets/62565362e5c77cd20444b0726229aa71dce391f7d9a52cd83755052b64e4c368.png";
const imgIcon = "/layout-assets/361b2362fedca038aa04d3d7c8a2e21897f4b89856425d8649b4690d7769ddea.svg";
const imgIcon1 = "/layout-assets/4a6b85b6c35e8f2b299a9026f20068198544a2b6ec840156ffa2a1f671afdfe7.svg";
const imgIcon2 = "/layout-assets/101a50b95f862ffb9de29f9d4d5dd909fbc831263a7db57a1f4d5730aa53ca68.svg";
const imgIcon3 = "/layout-assets/da4fe1790a27d2bdd59c090e027ed52659b2f11c2d4319db181c777067386d4d.svg";
const imgIcon4 = "/layout-assets/3d3bd6be116020b85d1c9526c20bf1779ff792378fecd7e9f7d3418b78e140a7.svg";
const imgIcon5 = "/layout-assets/bce2a8615d376719fd918fa88b181cf368659666d21bec33c2f6719fc47c695b.svg";
const imgIcon6 = "/layout-assets/cb77def623e37d0fa6c4f87d7ddaf3481ecebcecfdad6dd8b444564bdb8de805.svg";
const imgIcon7 = "/layout-assets/ac7fe8ddeff602a2395857542a9dd19ae2167324787d9729719ed28abbca05f9.svg";
const imgIconMic = "/layout-assets/ca0d9f4c4b19c9bbd06990fb433756944bb7dfd19353f3bfc5deb2741b67fa99.svg";

type PaginationDotGroupProps = {
  className?: string;
  dots?: "3";
  selected?: "Left";
  showArrows?: boolean;
};

function PaginationDotGroup({ className, showArrows = true }: PaginationDotGroupProps) {
  return (
    <div className={className || "content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center relative"} data-node-id="6015:2685125">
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

export default function LayoutSnapshot6007_96521() {
  return (
    <div className="bg-[var(--background-dim,black)] relative size-full" data-node-id="6007:96521" data-name="9 Peers+">
      <div className="absolute bg-[var(--background-dim,black)] content-stretch flex items-center justify-between left-0 p-[var(--spacing-5,24px)] top-0 w-[1512px]" data-node-id="6007:96522" data-name="Top Bar/Desktop">
        <div className="content-stretch flex gap-[var(--spacing-5,24px)] items-center relative shrink-0" data-node-id="I6007:96522;6012:265589" data-name="Left Controls">
          <div className="content-stretch flex items-center relative shrink-0" data-node-id="I6007:96522;6012:265590" data-name="Logo / Generic">
            <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="I6007:96522;6012:265590;6012:265665">
              <div className="bg-[var(--primary-bright,#538dff)] col-[1] h-[32px] ml-[14.44px] mt-0 relative row-[1] w-[3.122px]" data-node-id="I6007:96522;6012:265590;6012:265688" />
              <div className="col-[1] flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-[1] w-[18.704px]" data-node-id="I6007:96522;6012:265590;6012:265689">
                <div className="flex-none rotate-[30deg]">
                  <div className="bg-[var(--primary-bright,#538dff)] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
              <div className="col-[1] flex h-[3.122px] items-center justify-center ml-0 mt-[14.44px] relative row-[1] w-[32px]" data-node-id="I6007:96522;6012:265590;6012:265690">
                <div className="flex-none rotate-90">
                  <div className="bg-[var(--primary-bright,#538dff)] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
              <div className="col-[1] flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-[1] w-[29.274px]" data-node-id="I6007:96522;6012:265590;6012:265691">
                <div className="flex-none rotate-[120deg]">
                  <div className="bg-[var(--primary-bright,#538dff)] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
              <div className="col-[1] flex h-[29.274px] items-center justify-center ml-[6.65px] mt-[1.36px] relative row-[1] w-[18.704px]" data-node-id="I6007:96522;6012:265590;6012:265692">
                <div className="flex-none rotate-[150deg]">
                  <div className="bg-[var(--primary-bright,#538dff)] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
              <div className="col-[1] flex h-[18.704px] items-center justify-center ml-[1.36px] mt-[6.65px] relative row-[1] w-[29.274px]" data-node-id="I6007:96522;6012:265590;6012:265693">
                <div className="flex-none rotate-[60deg]">
                  <div className="bg-[var(--primary-bright,#538dff)] h-[32px] relative w-[3.122px]" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex gap-[var(---2,8px)] items-center justify-center relative shrink-0" data-node-id="I6007:96522;6012:265597" data-name="Right Controls">
          <div className="content-stretch flex flex-col gap-[var(---1,4px)] items-center relative shrink-0" data-node-id="I6007:96522;6012:265598" data-name="Action Button/Desktop">
            <div className="border border-[var(--border-bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(---1,8px)] py-[var(---2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:96522;6012:265598;6012:268516" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96522;6012:265598;6012:268517" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex h-[48px] items-center justify-center relative shrink-0" data-node-id="I6007:96522;6012:265599" data-name="Right Controls">
            <div className="content-stretch flex flex-col gap-[4px] h-full items-center relative shrink-0" data-node-id="I6007:96522;6012:265600" data-name="Action Button/Desktop">
              <div className="border border-[var(--border-bright,#272a31)] border-solid content-stretch flex flex-[1_0_0] items-center justify-center min-h-px overflow-clip px-[12px] py-[8px] relative rounded-[8px]" data-node-id="I6007:96522;6012:265601" data-name="Icon Button">
                <div className="relative shrink-0 size-[16px]" data-node-id="I6007:96522;6012:265602" data-name="Icon">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
                </div>
                <div className="[word-break:break-word] content-stretch flex gap-[8px] items-start leading-[24px] not-italic px-[8px] relative shrink-0 text-[16px] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:96522;6012:265603" data-name="Text Box">
                  <p className="font-['Inter'] font-semibold relative shrink-0 text-[color:var(--on-surface-high,#eff0fa)]" data-node-id="I6007:96522;6012:265604">
                    LIVE
                  </p>
                  <p className="font-['Inter'] font-normal relative shrink-0 text-[color:var(--on-surface-medium,#c5c6d0)]" data-node-id="I6007:96522;6012:265605">
                    1:23
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bg-[var(--background-dim,black)] content-stretch flex gap-[292px] items-center justify-end left-0 p-[var(--spacing-3,24px)] top-[886px] w-[1512px]" data-node-id="6007:96523" data-name="Bottom Bar/Desktop">
        <div className="-translate-x-1/2 -translate-y-1/2 absolute content-stretch flex gap-[var(---2,16px)] items-start left-1/2 top-1/2" data-node-id="I6007:96523;6012:265430" data-name="Center">
          <div className="content-stretch flex flex-col gap-[var(---1,4px)] items-center relative shrink-0" data-node-id="I6007:96523;6012:265431" data-name="Action Button/Desktop">
            <div className="border border-[var(--border-bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(---1,8px)] py-[var(---2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:96523;6012:265431;6012:268516" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96523;6012:265431;6012:268517" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[var(---1,4px)] items-center relative shrink-0" data-node-id="I6007:96523;6012:265432" data-name="Action Button/Desktop">
            <div className="border border-[var(--border-bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(---1,8px)] py-[var(---2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:96523;6012:265432;6012:268516" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96523;6012:265432;6012:268517" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[var(---1,4px)] items-center relative shrink-0" data-node-id="I6007:96523;6012:265433" data-name="Action Button/Desktop">
            <div className="bg-[var(--alert-error-default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(---1,8px)] py-[var(---2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:96523;6012:265433;6012:268670" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96523;6012:265433;6012:268671" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon4} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex gap-[var(---2,16px)] items-start relative shrink-0" data-node-id="I6007:96523;6012:265434" data-name="Right">
          <div className="content-stretch flex flex-col gap-[var(---1,4px)] items-center relative shrink-0" data-node-id="I6007:96523;6012:265435" data-name="Action Button/Desktop">
            <div className="border border-[var(--border-bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(---1,8px)] py-[var(---2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:96523;6012:265435;6012:268516" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96523;6012:265435;6012:268517" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon5} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[var(---1,4px)] items-center relative shrink-0" data-node-id="I6007:96523;6012:265436" data-name="Action Button/Desktop">
            <div className="border border-[var(--border-bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(---1,8px)] py-[var(---2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:96523;6012:265436;6012:268516" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96523;6012:265436;6012:268517" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon6} />
              </div>
              <div className="content-stretch flex items-start px-[8px] relative shrink-0" data-node-id="I6007:96523;6012:265436;6012:268518" data-name="Text Box">
                <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-[color:var(--on-surface-high,#eff0fa)] text-center tracking-[0.5px] whitespace-nowrap" data-node-id="I6007:96523;6012:265436;6012:268519">
                  5
                </p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[var(---1,4px)] items-center relative shrink-0" data-node-id="I6007:96523;6012:265437" data-name="Action Button/Desktop">
            <div className="border border-[var(--border-bright,#272a31)] border-solid content-stretch flex items-center justify-center overflow-clip px-[var(---1,8px)] py-[var(---2,8px)] relative rounded-[var(--radius-1,8px)] shrink-0" data-node-id="I6007:96523;6012:265437;6012:268516" data-name="Icon Button">
              <div className="relative shrink-0 size-[32px]" data-node-id="I6007:96523;6012:265437;6012:268517" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon7} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="-translate-y-1/2 absolute content-stretch flex flex-col gap-[var(--spacing-5,24px)] h-[790px] items-center justify-center left-0 px-[var(--spacing-5,24px)] top-1/2 w-[1512px]" data-node-id="6007:96524" data-name="Container">
        <div className="content-stretch flex gap-[16px] h-[242px] items-center justify-center relative shrink-0 w-full" data-node-id="6007:96525" data-name="Unit">
          <div className="bg-[var(--surface-dim,#11131a)] border-4 border-[var(--primary-default,#2572ed)] border-solid content-stretch flex flex-col h-[242px] items-start overflow-clip relative rounded-[var(--radius-2,16px)] shrink-0 w-[430px]" data-node-id="6007:96526" data-name="Tile/01">
            <div className="bg-[var(--background-default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-[240px]" data-node-id="I6007:96526;6013:280862" data-name="Aspect Ratio">
              <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96526;6013:280862;6013:435024">
                <div className="flex-none rotate-[-34.23deg] w-full">
                  <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                </div>
              </div>
            </div>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center left-1/2 p-[var(--spacing-3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96526;6013:280863" data-name="Avatar">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96526;6013:280863;6013:280887">
                KA
              </p>
            </div>
            <div className="absolute inset-[-4px]" data-node-id="I6007:96526;6013:280864" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
            </div>
            <div className="absolute bg-[var(--background-dim-64,rgba(0,0,0,0.64))] bottom-[4px] content-stretch flex gap-[var(---1,4px)] items-center left-[4px] px-[var(---2,8px)] py-[var(---1,4px)] rounded-[8px]" data-node-id="I6007:96526;6013:280868" data-name="Name Tag">
              <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96526;6013:280868;6013:280819" data-name="Unit">
                <p className="[word-break:break-word] font-['Inter'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96526;6013:280868;6013:280820">
                  James
                </p>
              </div>
            </div>
          </div>
          <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col h-[242px] items-start overflow-clip relative rounded-[var(--radius-2,16px)] shrink-0 w-[430px]" data-node-id="6007:96527" data-name="Tile/01">
            <div className="bg-[var(--background-default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-[240px]" data-node-id="I6007:96527;6013:280836" data-name="Aspect Ratio">
              <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96527;6013:280836;6013:435024">
                <div className="flex-none rotate-[-34.23deg] w-full">
                  <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                </div>
              </div>
            </div>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center left-1/2 p-[var(--spacing-3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96527;6013:280837" data-name="Avatar">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96527;6013:280837;6013:280887">
                KA
              </p>
            </div>
            <div className="absolute inset-0" data-node-id="I6007:96527;6013:280838" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
            </div>
            <div className="absolute bg-[var(--background-dim-64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(---1,4px)] items-center left-[8px] px-[var(---2,8px)] py-[var(---1,4px)] rounded-[8px]" data-node-id="I6007:96527;6013:280839" data-name="Name Tag">
              <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96527;6013:280839;6013:280819" data-name="Unit">
                <p className="[word-break:break-word] font-['Inter'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96527;6013:280839;6013:280820">
                  Karen A
                </p>
              </div>
            </div>
            <div className="absolute bg-[var(--secondary-dim,#293042)] content-stretch flex items-center justify-center p-[8px] right-[8px] rounded-[20px] size-[32px] top-[8px]" data-node-id="I6007:96527;6013:280840" data-name="Container/Mic">
              <div className="relative shrink-0 size-[16px]" data-node-id="I6007:96527;6013:280841" data-name="Icon/Mic">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
              </div>
            </div>
          </div>
          <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col h-[242px] items-start overflow-clip relative rounded-[var(--radius-2,16px)] shrink-0 w-[430px]" data-node-id="6007:96528" data-name="Tile/01">
            <div className="bg-[var(--background-default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-[240px]" data-node-id="I6007:96528;6013:280836" data-name="Aspect Ratio">
              <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96528;6013:280836;6013:435024">
                <div className="flex-none rotate-[-34.23deg] w-full">
                  <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                </div>
              </div>
            </div>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center left-1/2 p-[var(--spacing-3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96528;6013:280837" data-name="Avatar">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96528;6013:280837;6013:280887">
                KA
              </p>
            </div>
            <div className="absolute bg-[var(--background-dim-64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(---1,4px)] items-center left-[8px] px-[var(---2,8px)] py-[var(---1,4px)] rounded-[8px]" data-node-id="I6007:96528;6013:280839" data-name="Name Tag">
              <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96528;6013:280839;6013:280819" data-name="Unit">
                <p className="[word-break:break-word] font-['Inter'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96528;6013:280839;6013:280820">
                  Karen A
                </p>
              </div>
            </div>
            <div className="absolute bg-[var(--secondary-dim,#293042)] content-stretch flex items-center justify-center p-[8px] right-[8px] rounded-[20px] size-[32px] top-[8px]" data-node-id="I6007:96528;6013:280840" data-name="Container/Mic">
              <div className="relative shrink-0 size-[16px]" data-node-id="I6007:96528;6013:280841" data-name="Icon/Mic">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIconMic} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex gap-[16px] h-[242px] items-center justify-center relative shrink-0 w-full" data-node-id="6007:96529" data-name="Unit">
          <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col h-[242px] items-start overflow-clip relative rounded-[var(--radius-2,16px)] shrink-0 w-[430px]" data-node-id="6007:96530" data-name="Tile/01">
            <div className="bg-[var(--background-default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-[240px]" data-node-id="I6007:96530;6013:280836" data-name="Aspect Ratio">
              <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96530;6013:280836;6013:435024">
                <div className="flex-none rotate-[-34.23deg] w-full">
                  <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                </div>
              </div>
            </div>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center left-1/2 p-[var(--spacing-3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96530;6013:280837" data-name="Avatar">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96530;6013:280837;6013:280887">
                KA
              </p>
            </div>
            <div className="absolute inset-0" data-node-id="I6007:96530;6013:280838" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage2} />
            </div>
            <div className="absolute bg-[var(--background-dim-64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(---1,4px)] items-center left-[8px] px-[var(---2,8px)] py-[var(---1,4px)] rounded-[8px]" data-node-id="I6007:96530;6013:280839" data-name="Name Tag">
              <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96530;6013:280839;6013:280819" data-name="Unit">
                <p className="[word-break:break-word] font-['Inter'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96530;6013:280839;6013:280820">
                  Joy
                </p>
              </div>
            </div>
          </div>
          <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col h-[242px] items-start overflow-clip relative rounded-[var(--radius-2,16px)] shrink-0 w-[430px]" data-node-id="6007:96531" data-name="Tile/01">
            <div className="bg-[var(--background-default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-[240px]" data-node-id="I6007:96531;6013:280836" data-name="Aspect Ratio">
              <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96531;6013:280836;6013:435024">
                <div className="flex-none rotate-[-34.23deg] w-full">
                  <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                </div>
              </div>
            </div>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center left-1/2 p-[var(--spacing-3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96531;6013:280837" data-name="Avatar">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96531;6013:280837;6013:280887">
                KA
              </p>
            </div>
            <div className="absolute inset-0" data-node-id="I6007:96531;6013:280838" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage3} />
            </div>
            <div className="absolute bg-[var(--background-dim-64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(---1,4px)] items-center left-[8px] px-[var(---2,8px)] py-[var(---1,4px)] rounded-[8px]" data-node-id="I6007:96531;6013:280839" data-name="Name Tag">
              <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96531;6013:280839;6013:280819" data-name="Unit">
                <p className="[word-break:break-word] font-['Inter'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96531;6013:280839;6013:280820">
                  Jessica
                </p>
              </div>
            </div>
          </div>
          <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col h-[242px] items-start overflow-clip relative rounded-[var(--radius-2,16px)] shrink-0 w-[430px]" data-node-id="6007:96532" data-name="Tile/01">
            <div className="bg-[var(--background-default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-[240px]" data-node-id="I6007:96532;6013:280836" data-name="Aspect Ratio">
              <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96532;6013:280836;6013:435024">
                <div className="flex-none rotate-[-34.23deg] w-full">
                  <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                </div>
              </div>
            </div>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#2ac7d1] content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center left-1/2 p-[var(--spacing-3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96532;6013:280837" data-name="Avatar">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96532;6013:280837;6013:280887">
                AP
              </p>
            </div>
            <div className="absolute bg-[var(--background-dim-64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(---1,4px)] items-center left-[8px] px-[var(---2,8px)] py-[var(---1,4px)] rounded-[8px]" data-node-id="I6007:96532;6013:280839" data-name="Name Tag">
              <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96532;6013:280839;6013:280819" data-name="Unit">
                <p className="[word-break:break-word] font-['Inter'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96532;6013:280839;6013:280820">
                  Aaron Pent
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex gap-[16px] h-[242px] items-center justify-center relative shrink-0 w-full" data-node-id="6007:96533" data-name="Unit">
          <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col h-[242px] items-start overflow-clip relative rounded-[var(--radius-2,16px)] shrink-0 w-[430px]" data-node-id="6007:96534" data-name="Tile/01">
            <div className="bg-[var(--background-default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-[240px]" data-node-id="I6007:96534;6013:280836" data-name="Aspect Ratio">
              <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96534;6013:280836;6013:435024">
                <div className="flex-none rotate-[-34.23deg] w-full">
                  <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                </div>
              </div>
            </div>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center left-1/2 p-[var(--spacing-3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96534;6013:280837" data-name="Avatar">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96534;6013:280837;6013:280887">
                KA
              </p>
            </div>
            <div className="absolute inset-0" data-node-id="I6007:96534;6013:280838" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage4} />
            </div>
            <div className="absolute bg-[var(--background-dim-64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(---1,4px)] items-center left-[8px] px-[var(---2,8px)] py-[var(---1,4px)] rounded-[8px]" data-node-id="I6007:96534;6013:280839" data-name="Name Tag">
              <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96534;6013:280839;6013:280819" data-name="Unit">
                <p className="[word-break:break-word] font-['Inter'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96534;6013:280839;6013:280820">
                  Anita Williams
                </p>
              </div>
            </div>
          </div>
          <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col h-[242px] items-start overflow-clip relative rounded-[var(--radius-2,16px)] shrink-0 w-[430px]" data-node-id="6007:96535" data-name="Tile/01">
            <div className="bg-[var(--background-default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-[240px]" data-node-id="I6007:96535;6013:280836" data-name="Aspect Ratio">
              <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96535;6013:280836;6013:435024">
                <div className="flex-none rotate-[-34.23deg] w-full">
                  <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                </div>
              </div>
            </div>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#d12ac0] content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center left-1/2 p-[var(--spacing-3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96535;6013:280837" data-name="Avatar">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96535;6013:280837;6013:280887">
                JP
              </p>
            </div>
            <div className="absolute bg-[var(--background-dim-64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(---1,4px)] items-center left-[8px] px-[var(---2,8px)] py-[var(---1,4px)] rounded-[8px]" data-node-id="I6007:96535;6013:280839" data-name="Name Tag">
              <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96535;6013:280839;6013:280819" data-name="Unit">
                <p className="[word-break:break-word] font-['Inter'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96535;6013:280839;6013:280820">
                  Josh Peck
                </p>
              </div>
            </div>
          </div>
          <div className="bg-[var(--surface-dim,#11131a)] content-stretch flex flex-col h-[242px] items-start overflow-clip relative rounded-[var(--radius-2,16px)] shrink-0 w-[430px]" data-node-id="6007:96536" data-name="Tile/01">
            <div className="bg-[var(--background-default,#0b0e15)] content-stretch flex flex-col items-start overflow-clip relative shrink-0 w-[240px]" data-node-id="I6007:96536;6013:280836" data-name="Aspect Ratio">
              <div className="flex h-[135px] items-center justify-center relative shrink-0 w-full" data-node-id="I6007:96536;6013:280836;6013:435024">
                <div className="flex-none rotate-[-34.23deg] w-full">
                  <div className="h-0 relative w-full" data-name="Aspect ratio keeper # Rotated Auto Layout" />
                </div>
              </div>
            </div>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute bg-[#7e47eb] content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center left-1/2 p-[var(--spacing-3,12px)] rounded-[80px] size-[88px] top-1/2" data-node-id="I6007:96536;6013:280837" data-name="Avatar">
              <p className="[word-break:break-word] font-['Inter'] font-semibold leading-[40px] not-italic relative shrink-0 text-[34px] text-[color:var(--base-white,white)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96536;6013:280837;6013:280887">
                KA
              </p>
            </div>
            <div className="absolute inset-0" data-node-id="I6007:96536;6013:280838" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage5} />
            </div>
            <div className="absolute bg-[var(--background-dim-64,rgba(0,0,0,0.64))] bottom-[8px] content-stretch flex gap-[var(---1,4px)] items-center left-[8px] px-[var(---2,8px)] py-[var(---1,4px)] rounded-[8px]" data-node-id="I6007:96536;6013:280839" data-name="Name Tag">
              <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I6007:96536;6013:280839;6013:280819" data-name="Unit">
                <p className="[word-break:break-word] font-['Inter'] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[color:var(--on-surface-high,#eff0fa)] text-center tracking-[0.25px] whitespace-nowrap" data-node-id="I6007:96536;6013:280839;6013:280820">
                  Karen A
                </p>
              </div>
            </div>
          </div>
        </div>
        <PaginationDotGroup className="content-stretch flex gap-[var(--spacing-3,12px)] items-center justify-center relative shrink-0" />
      </div>
    </div>
  );
}
