## Figma reference code

```tsx
const imgTypeSwitchStatusActive = `../../assets/5d0c27eae19af8cf7e5f7fd22e5751fec2e2f118ddb5a0eda81a7307c2062282.svg`;
const imgImage = `../../assets/dcea2046160a2d36f4102c2088ca93c4a190e5ef8420dc0ab7991e43f33c140e.png`;
const imgImage1 = `../../assets/c92b2a4e749c9771f2947f596e61a281f076c93477a3e40bdd82b1ea84e49709.png`;
const imgImage2 = `../../assets/ca9cd0442119157cbd7fafd9ec61881d480f1722385ae50afe47300cad89eb63.png`;
const imgImage3 = `../../assets/a159a85b1be2f07e77aa48b91f25ae2ed8ae3b65c2636314e091d6dbbdc42175.png`;
const imgImage4 = `../../assets/ff9f5dda427f72b7349bcbde6eee97eddd33218048b033982bc5733fabd6bab5.png`;
const imgImage5 = `../../assets/4ae0fa7cd3bb4035eac93ab83061da776b1f60cdc415994d1450edde43eaeec2.png`;
const imgImage6 = `../../assets/487e38dcb603c1817870877af0449d4dd1fb32c84d04a9c403d93a69c32035d5.png`;
const imgImage7 = `../../assets/b65c7c0eb853e0af21adf1a2e1440f6a5027010b152f7e9eb19eb4c3aee7b97e.png`;
const imgImage8 = `../../assets/6c53d82c46849e40b740f7110317b67ac1809dcd5957283fbb6d860d7ea9418d.png`;
const imgImage9 = `../../assets/6111e426441912888dd4efef0cf6049c5a7ad13bd8c77841f8649f5af870c926.png`;
const imgImage10 = `../../assets/fa06aecdb203db4eacc444d065ff6bb580a31f7cd3ae452625e13a8e971777ef.png`;
const imgImage11 = `../../assets/c6fe35dd37e01b2e8e0be3e6961b3cb38b5d21f0ce98d038fed5320de14d31a2.png`;
const imgRegularStar = `../../assets/cccfaf89567448ce3fb63d2824313485cb49e24ac55169223882d4ce8ef8c1b7.svg`;
const imgDevider = `../../assets/7298794dca71cfcaf35dff2443866686ae45e9f6b551818f3e47e40857049ead.svg`;
const imgRegularStar1 = `../../assets/a4c022375eeea40cc1fb2b56d6640392ff1eb8e69395a2abf56fa4460470d29d.svg`;
const imgDevider1 = `../../assets/46d431d9372a235cff68d6f9055b269889929395118f6fd21c714fe5e56765ce.svg`;
const imgRegularSpinner = `../../assets/4115de6a43ccae23ff11d10af94390a42c301e144c5dc26dc11f32da2a257568.svg`;
const imgRegularMagnifyingGlass = `../../assets/758062022aec15dfac1748878f56709a432ab7bb0db3b2532463428f6b1b9584.svg`;
const imgRegularArrowLeft = `../../assets/ccdae5b5f8044f85ec3ffc5390f9b278b1a3eeeaf25342fdb4fae5741a798fcb.svg`;
const imgRegularArrowRight = `../../assets/02b8382da55d50d922b735ce14a00c3aacb26792ac98ffd8c38c01c4b9ac97e6.svg`;
const imgRegularCalendarBlank = `../../assets/9759062abd1aff9fa9960572a2ed480e5c211927e46b6616cf3ed792c78a014b.svg`;

type FromElementsProps = {
  className?: string;
  status?: "Active";
  type?: "Switch";
};

function FromElements({ className, status = "Active", type = "Switch" }: FromElementsProps) {
  return (
    <div className={className || "h-[20px] relative w-[36px]"} data-node-id="391:6998">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTypeSwitchStatusActive} />
    </div>
  );
}

export default function Content() {
  return (
    <div className="relative size-full" data-node-id="478:17058" data-name="Content">
      <div className="absolute content-stretch flex items-center justify-between left-0 top-0 w-[984px]" data-node-id="478:14666" data-name="Heading">
        <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[28px] relative shrink-0 text-[#191c1f] text-[20px] whitespace-nowrap" data-node-id="478:14658">
          Browsing History
        </p>
        <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="478:14665" data-name="Switch">
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="478:14661">
            Turn Browsing History on/off
          </p>
          <FromElements className="h-[20px] relative shrink-0 w-[36px]" />
        </div>
      </div>
      <div className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-center justify-center left-0 pb-[24px] rounded-[4px] top-[120px]" data-node-id="478:13344" data-name="Browsing History">
        <div className="bg-white border border-[#e4e7e9] border-solid h-[52px] relative rounded-tl-[4px] rounded-tr-[4px] shrink-0 w-[984px]" data-node-id="478:13345" data-name="Heading">
          <p className="[word-break:break-word] absolute font-['Public_Sans:Medium'] font-medium leading-[20px] left-[23px] text-[#191c1f] text-[14px] top-[calc(50%-10px)] uppercase whitespace-nowrap" data-node-id="I478:13345;476:9566">
            17 Oct, 2020
          </p>
        </div>
        <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="478:14651" data-name="Products">
          <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="478:13346" data-name="Row">
            <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:13347" data-name="Product">
              <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:13347;368:1592" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
              </div>
              <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:13347;368:1593" data-name="Content">
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:13347;368:1594">
                  <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:13347;368:1595" data-name="Star">
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13347;368:1596" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13347;368:1597" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13347;368:1598" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13347;368:1599" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13347;368:1600" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:13347;368:1601">
                    (738)
                  </p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:13347;368:1602">
                  TOZO T6 True Wireless Earbuds Bluetooth Headphon...
                </p>
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:13347;368:1603" data-name="Price">
                  <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:13347;368:1605">
                    $70
                  </p>
                </div>
              </div>
              <div className="absolute bg-[#ee5858] content-stretch flex items-start left-[12px] px-[10px] py-[5px] rounded-[2px] top-[12px]" data-node-id="I478:13347;368:1616" data-name="Badge">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="I478:13347;368:1616;316:1558">
                  HOT
                </p>
              </div>
            </div>
            <div className="flex h-[320px] items-center justify-center relative shrink-0 w-0" data-node-id="478:13348">
              <div className="flex-none rotate-90">
                <div className="h-0 relative w-[320px]" data-name="Devider">
                  <div className="absolute inset-[-1px_0_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgDevider} />
                  </div>
                </div>
              </div>
            </div>
            <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:13349" data-name="Product">
              <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:13349;368:1566" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
              </div>
              <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:13349;368:1567" data-name="Content">
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:13349;368:1590">
                  <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:13349;368:1579" data-name="Star">
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13349;368:1573" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13349;368:1576" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13349;368:1580" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13349;368:1583" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13349;368:1586" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:13349;368:1589">
                    536)
                  </p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:13349;368:1568">
                  Samsung Electronics Samsung Galexy S21 5G
                </p>
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:13349;368:1569" data-name="Price">
                  <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:13349;368:1571">
                    $2,300
                  </p>
                </div>
              </div>
            </div>
            <div className="flex h-[320px] items-center justify-center relative shrink-0 w-0" data-node-id="478:13350">
              <div className="flex-none rotate-90">
                <div className="h-0 relative w-[320px]" data-name="Devider">
                  <div className="absolute inset-[-1px_0_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgDevider} />
                  </div>
                </div>
              </div>
            </div>
            <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:13351" data-name="Product">
              <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:13351;368:1592" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage2} />
              </div>
              <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:13351;368:1593" data-name="Content">
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:13351;368:1594">
                  <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:13351;368:1595" data-name="Star">
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13351;368:1596" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13351;368:1597" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13351;368:1598" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13351;368:1599" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13351;368:1600" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:13351;368:1601">
                    423)
                  </p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:13351;368:1602">
                  Amazon Basics High-Speed HDMI Cable (18 Gbps, 4K/6...
                </p>
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:13351;368:1603" data-name="Price">
                  <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:13351;368:1605">
                    $360
                  </p>
                </div>
              </div>
              <div className="absolute bg-[#2da5f3] content-stretch flex items-start left-[12px] px-[10px] py-[5px] rounded-[2px] top-[12px]" data-node-id="I478:13351;368:1616" data-name="Badge">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="I478:13351;368:1616;316:1709">
                  BEST DEALS
                </p>
              </div>
            </div>
            <div className="flex h-[320px] items-center justify-center relative shrink-0 w-0" data-node-id="478:13352">
              <div className="flex-none rotate-90">
                <div className="h-0 relative w-[320px]" data-name="Devider">
                  <div className="absolute inset-[-1px_0_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgDevider} />
                  </div>
                </div>
              </div>
            </div>
            <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:13353" data-name="Product">
              <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:13353;368:1566" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage3} />
              </div>
              <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:13353;368:1567" data-name="Content">
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:13353;368:1590">
                  <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:13353;368:1579" data-name="Star">
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13353;368:1573" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13353;368:1576" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13353;368:1580" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13353;368:1583" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:13353;368:1586" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar1} />
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:13353;368:1589">
                    816)
                  </p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:13353;368:1568">
                  Portable Wshing Machine, 11lbs capacity Model 18NMF...
                </p>
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:13353;368:1569" data-name="Price">
                  <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:13353;368:1571">
                    $80
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-start justify-center left-0 pb-[24px] rounded-[4px] top-[564px]" data-node-id="478:15665" data-name="Browsing History">
        <div className="bg-white border border-[#e4e7e9] border-solid h-[52px] relative rounded-tl-[4px] rounded-tr-[4px] shrink-0 w-[984px]" data-node-id="478:15666" data-name="Heading">
          <p className="[word-break:break-word] absolute font-['Public_Sans:Medium'] font-medium leading-[20px] left-[23px] text-[#191c1f] text-[14px] top-[calc(50%-10px)] uppercase whitespace-nowrap" data-node-id="I478:15666;476:9566">
            17 Oct, 2020
          </p>
        </div>
        <div className="content-stretch flex gap-[4px] items-start pl-[24px] relative shrink-0" data-node-id="478:15677" data-name="Row">
          <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:15678" data-name="Product">
            <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:15678;368:1592" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage4} />
            </div>
            <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:15678;368:1593" data-name="Content">
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:15678;368:1594">
                <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:15678;368:1595" data-name="Star">
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15678;368:1596" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15678;368:1597" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15678;368:1598" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15678;368:1599" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15678;368:1600" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar1} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:15678;368:1601">
                  (994)
                </p>
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:15678;368:1602">
                Amazon Basics High-Speed HDMI Cable (18 Gbps, 4K/6...
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:15678;368:1603" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:15678;368:1605">
                  $360
                </p>
              </div>
            </div>
            <div className="absolute bg-[#2da5f3] content-stretch flex items-start left-[12px] px-[10px] py-[5px] rounded-[2px] top-[12px]" data-node-id="I478:15678;368:1616" data-name="Badge">
              <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="I478:15678;368:1616;316:1709">
                BEST DEALS
              </p>
            </div>
          </div>
          <div className="flex h-[320px] items-center justify-center relative shrink-0 w-0" data-node-id="478:15679">
            <div className="flex-none rotate-90">
              <div className="h-0 relative w-[320px]" data-name="Devider">
                <div className="absolute inset-[-1px_0_0_0]">
                  <img alt="" className="block max-w-none size-full" src={imgDevider} />
                </div>
              </div>
            </div>
          </div>
          <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:15680" data-name="Product">
            <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:15680;368:1566" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage3} />
            </div>
            <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:15680;368:1567" data-name="Content">
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:15680;368:1590">
                <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:15680;368:1579" data-name="Star">
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15680;368:1573" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15680;368:1576" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15680;368:1580" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15680;368:1583" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15680;368:1586" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:15680;368:1589">
                  (798)
                </p>
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:15680;368:1568">
                Portable Wshing Machine, 11lbs capacity Model 18NMF...
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:15680;368:1569" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:15680;368:1571">
                  $80
                </p>
              </div>
            </div>
          </div>
          <div className="flex h-[320px] items-center justify-center relative shrink-0 w-0" data-node-id="478:15681">
            <div className="flex-none rotate-90">
              <div className="h-0 relative w-[320px]" data-name="Devider">
                <div className="absolute inset-[-1px_0_0_0]">
                  <img alt="" className="block max-w-none size-full" src={imgDevider} />
                </div>
              </div>
            </div>
          </div>
          <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:15682" data-name="Product">
            <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:15682;368:1592" data-name="Image">
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img alt="" className="absolute h-[59.3%] left-[6.1%] max-w-none top-[20.35%] w-[87.81%]" src={imgImage5} />
              </div>
            </div>
            <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:15682;368:1593" data-name="Content">
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:15682;368:1594">
                <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:15682;368:1595" data-name="Star">
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15682;368:1596" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15682;368:1597" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15682;368:1598" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15682;368:1599" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:15682;368:1600" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:15682;368:1601">
                  (600)
                </p>
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:15682;368:1602">
                TOZO T6 True Wireless Earbuds Bluetooth Headphon...
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:15682;368:1603" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:15682;368:1605">
                  $70
                </p>
              </div>
            </div>
            <div className="absolute bg-[#ee5858] content-stretch flex items-start left-[12px] px-[10px] py-[5px] rounded-[2px] top-[12px]" data-node-id="I478:15682;368:1616" data-name="Badge">
              <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="I478:15682;368:1616;316:1558">
                HOT
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-center justify-center left-0 pb-[24px] rounded-[4px] top-[1008px]" data-node-id="478:16150" data-name="Browsing History">
        <div className="bg-white border border-[#e4e7e9] border-solid h-[52px] relative rounded-tl-[4px] rounded-tr-[4px] shrink-0 w-[984px]" data-node-id="478:16151" data-name="Heading">
          <p className="[word-break:break-word] absolute font-['Public_Sans:Medium'] font-medium leading-[20px] left-[23px] text-[#191c1f] text-[14px] top-[calc(50%-10px)] uppercase whitespace-nowrap" data-node-id="I478:16151;476:9566">
            24 May, 2020
          </p>
        </div>
        <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="478:16152" data-name="Products">
          <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="478:16153" data-name="Row">
            <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:16154" data-name="Product">
              <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:16154;368:1592" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage4} />
              </div>
              <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:16154;368:1593" data-name="Content">
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16154;368:1594">
                  <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:16154;368:1595" data-name="Star">
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16154;368:1596" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16154;368:1597" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16154;368:1598" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16154;368:1599" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16154;368:1600" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar1} />
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:16154;368:1601">
                    (994)
                  </p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:16154;368:1602">
                  Amazon Basics High-Speed HDMI Cable (18 Gbps, 4K/6...
                </p>
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16154;368:1603" data-name="Price">
                  <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:16154;368:1605">
                    $360
                  </p>
                </div>
              </div>
              <div className="absolute bg-[#2da5f3] content-stretch flex items-start left-[12px] px-[10px] py-[5px] rounded-[2px] top-[12px]" data-node-id="I478:16154;368:1616" data-name="Badge">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="I478:16154;368:1616;316:1709">
                  BEST DEALS
                </p>
              </div>
            </div>
            <div className="flex h-[320px] items-center justify-center relative shrink-0 w-0" data-node-id="478:16155">
              <div className="flex-none rotate-90">
                <div className="h-0 relative w-[320px]" data-name="Devider">
                  <div className="absolute inset-[-1px_0_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgDevider} />
                  </div>
                </div>
              </div>
            </div>
            <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:16156" data-name="Product">
              <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:16156;368:1566" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage3} />
              </div>
              <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:16156;368:1567" data-name="Content">
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16156;368:1590">
                  <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:16156;368:1579" data-name="Star">
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16156;368:1573" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16156;368:1576" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16156;368:1580" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16156;368:1583" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16156;368:1586" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:16156;368:1589">
                    (798)
                  </p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:16156;368:1568">
                  Portable Wshing Machine, 11lbs capacity Model 18NMF...
                </p>
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16156;368:1569" data-name="Price">
                  <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:16156;368:1571">
                    $80
                  </p>
                </div>
              </div>
            </div>
            <div className="flex h-[320px] items-center justify-center relative shrink-0 w-0" data-node-id="478:16157">
              <div className="flex-none rotate-90">
                <div className="h-0 relative w-[320px]" data-name="Devider">
                  <div className="absolute inset-[-1px_0_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgDevider} />
                  </div>
                </div>
              </div>
            </div>
            <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:16158" data-name="Product">
              <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:16158;368:1592" data-name="Image">
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <img alt="" className="absolute h-[59.3%] left-[6.1%] max-w-none top-[20.35%] w-[87.81%]" src={imgImage5} />
                </div>
              </div>
              <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:16158;368:1593" data-name="Content">
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16158;368:1594">
                  <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:16158;368:1595" data-name="Star">
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16158;368:1596" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16158;368:1597" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16158;368:1598" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16158;368:1599" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16158;368:1600" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:16158;368:1601">
                    (600)
                  </p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:16158;368:1602">
                  TOZO T6 True Wireless Earbuds Bluetooth Headphon...
                </p>
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16158;368:1603" data-name="Price">
                  <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:16158;368:1605">
                    $70
                  </p>
                </div>
              </div>
              <div className="absolute bg-[#ee5858] content-stretch flex items-start left-[12px] px-[10px] py-[5px] rounded-[2px] top-[12px]" data-node-id="I478:16158;368:1616" data-name="Badge">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="I478:16158;368:1616;316:1558">
                  HOT
                </p>
              </div>
            </div>
            <div className="flex h-[320px] items-center justify-center relative shrink-0 w-0" data-node-id="478:16159">
              <div className="flex-none rotate-90">
                <div className="h-0 relative w-[320px]" data-name="Devider">
                  <div className="absolute inset-[-1px_0_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgDevider} />
                  </div>
                </div>
              </div>
            </div>
            <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:16160" data-name="Product">
              <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:16160;368:1566" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage6} />
              </div>
              <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:16160;368:1567" data-name="Content">
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16160;368:1590">
                  <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:16160;368:1579" data-name="Star">
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16160;368:1573" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16160;368:1576" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16160;368:1580" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16160;368:1583" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16160;368:1586" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:16160;368:1589">
                    (492)
                  </p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:16160;368:1568">
                  Dell Optiplex 7000x7480 All-in-One Computer Monitor
                </p>
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16160;368:1569" data-name="Price">
                  <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:16160;368:1571">
                    $250
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="h-0 relative shrink-0 w-[936px]" data-node-id="478:16161" data-name="Devider">
            <div className="absolute inset-[-1px_0_0_0]">
              <img alt="" className="block max-w-none size-full" src={imgDevider1} />
            </div>
          </div>
          <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:16163" data-name="Product">
            <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:16163;368:1592" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage7} />
            </div>
            <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:16163;368:1593" data-name="Content">
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16163;368:1594">
                <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:16163;368:1595" data-name="Star">
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16163;368:1596" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16163;368:1597" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16163;368:1598" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16163;368:1599" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16163;368:1600" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar1} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:16163;368:1601">
                  (740)
                </p>
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:16163;368:1602">
                Samsung Electronics Samsung Galexy S21 5G
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16163;368:1603" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:16163;368:1605">
                  $2,300
                </p>
              </div>
            </div>
            <div className="absolute bg-[#929fa5] content-stretch flex items-start left-[12px] px-[10px] py-[5px] rounded-[2px] top-[12px]" data-node-id="I478:16163;368:1616" data-name="Badge">
              <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="I478:16163;368:1616;316:1567">
                SOLD OUT
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-center justify-center left-0 pb-[24px] rounded-[4px] top-[1796px]" data-node-id="478:16862" data-name="Browsing History">
        <div className="bg-white border border-[#e4e7e9] border-solid h-[52px] relative rounded-tl-[4px] rounded-tr-[4px] shrink-0 w-[984px]" data-node-id="478:16863" data-name="Heading">
          <p className="[word-break:break-word] absolute font-['Public_Sans:Medium'] font-medium leading-[20px] left-[23px] text-[#191c1f] text-[14px] top-[calc(50%-10px)] uppercase whitespace-nowrap" data-node-id="I478:16863;476:9566">
            21 Sep, 2020
          </p>
        </div>
        <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="478:16872" data-name="Row">
          <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:16873" data-name="Product">
            <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:16873;368:1566" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage8} />
            </div>
            <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:16873;368:1567" data-name="Content">
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16873;368:1590">
                <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:16873;368:1579" data-name="Star">
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16873;368:1573" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16873;368:1576" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16873;368:1580" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16873;368:1583" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16873;368:1586" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:16873;368:1589">
                  (647)
                </p>
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:16873;368:1568">
                Wired Over-Ear Gaming Headphones with USB
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16873;368:1569" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:16873;368:1571">
                  $1,500
                </p>
              </div>
            </div>
          </div>
          <div className="flex h-[320px] items-center justify-center relative shrink-0 w-0" data-node-id="478:16874">
            <div className="flex-none rotate-90">
              <div className="h-0 relative w-[320px]" data-name="Devider">
                <div className="absolute inset-[-1px_0_0_0]">
                  <img alt="" className="block max-w-none size-full" src={imgDevider} />
                </div>
              </div>
            </div>
          </div>
          <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:16875" data-name="Product">
            <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:16875;368:1592" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage9} />
            </div>
            <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:16875;368:1593" data-name="Content">
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16875;368:1594">
                <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:16875;368:1595" data-name="Star">
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16875;368:1596" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16875;368:1597" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16875;368:1598" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16875;368:1599" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16875;368:1600" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar1} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:16875;368:1601">
                  (877)
                </p>
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:16875;368:1602">
                Polaroid 57-Inch Photo/Video Tripod with Deluxe Tripod Ca...
              </p>
              <div className="[word-break:break-word] content-stretch flex gap-[4px] items-start leading-[20px] relative shrink-0 text-[14px] whitespace-nowrap" data-node-id="I478:16875;368:1603" data-name="Price">
                <p className="[text-decoration-skip-ink:none] [text-underline-position:from-font] decoration-from-font decoration-solid font-['Public_Sans:Regular'] font-normal line-through relative shrink-0 text-[#929fa5]" data-node-id="I478:16875;368:1604">
                  $1600
                </p>
                <p className="font-['Public_Sans:SemiBold'] font-semibold relative shrink-0 text-[#2da5f3]" data-node-id="I478:16875;368:1605">
                  $1,200
                </p>
              </div>
            </div>
            <div className="absolute bg-[#efd33d] content-stretch flex items-start left-[12px] px-[10px] py-[5px] rounded-[2px] top-[12px]" data-node-id="I478:16875;368:1616" data-name="Badge">
              <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[#191c1f] text-[12px] whitespace-nowrap" data-node-id="I478:16875;368:1616;316:1563">
                25% OFF
              </p>
            </div>
          </div>
          <div className="flex h-[320px] items-center justify-center relative shrink-0 w-0" data-node-id="478:16876">
            <div className="flex-none rotate-90">
              <div className="h-0 relative w-[320px]" data-name="Devider">
                <div className="absolute inset-[-1px_0_0_0]">
                  <img alt="" className="block max-w-none size-full" src={imgDevider} />
                </div>
              </div>
            </div>
          </div>
          <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:16877" data-name="Product">
            <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:16877;368:1566" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage6} />
            </div>
            <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:16877;368:1567" data-name="Content">
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16877;368:1590">
                <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:16877;368:1579" data-name="Star">
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16877;368:1573" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16877;368:1576" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16877;368:1580" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16877;368:1583" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:16877;368:1586" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:16877;368:1589">
                  (492)
                </p>
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:16877;368:1568">
                Dell Optiplex 7000x7480 All-in-One Computer Monitor
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16877;368:1569" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:16877;368:1571">
                  $250
                </p>
              </div>
            </div>
          </div>
          <div className="flex h-[320px] items-center justify-center relative shrink-0 w-0" data-node-id="478:17057">
            <div className="flex-none rotate-90">
              <div className="h-0 relative w-[320px]" data-name="Devider">
                <div className="absolute inset-[-1px_0_0_0]">
                  <img alt="" className="block max-w-none size-full" src={imgDevider} />
                </div>
              </div>
            </div>
          </div>
          <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:17029" data-name="Product">
            <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:17029;368:1592" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage10} />
            </div>
            <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:17029;368:1593" data-name="Content">
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:17029;368:1594">
                <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:17029;368:1595" data-name="Star">
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:17029;368:1596" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:17029;368:1597" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:17029;368:1598" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:17029;368:1599" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I478:17029;368:1600" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar1} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:17029;368:1601">
                  (423)
                </p>
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:17029;368:1602">
                Polaroid 57-Inch Photo/Video Tripod with Deluxe Tripod Ca...
              </p>
              <div className="[word-break:break-word] content-stretch flex gap-[4px] items-start leading-[20px] relative shrink-0 text-[14px] whitespace-nowrap" data-node-id="I478:17029;368:1603" data-name="Price">
                <p className="[text-decoration-skip-ink:none] [text-underline-position:from-font] decoration-from-font decoration-solid font-['Public_Sans:Regular'] font-normal line-through relative shrink-0 text-[#929fa5]" data-node-id="I478:17029;368:1604">
                  $1600
                </p>
                <p className="font-['Public_Sans:SemiBold'] font-semibold relative shrink-0 text-[#2da5f3]" data-node-id="I478:17029;368:1605">
                  $1,200
                </p>
              </div>
            </div>
            <div className="absolute bg-[#efd33d] content-stretch flex items-start left-[12px] px-[10px] py-[5px] rounded-[2px] top-[12px]" data-node-id="I478:17029;368:1616" data-name="Badge">
              <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[#191c1f] text-[12px] whitespace-nowrap" data-node-id="I478:17029;368:1616;316:1563">
                25% OFF
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-start justify-center left-0 pb-[24px] rounded-[4px] top-[2240px]" data-node-id="478:16452" data-name="Browsing History">
        <div className="bg-white border border-[#e4e7e9] border-solid h-[52px] relative rounded-tl-[4px] rounded-tr-[4px] shrink-0 w-[984px]" data-node-id="478:16453" data-name="Heading">
          <p className="[word-break:break-word] absolute font-['Public_Sans:Medium'] font-medium leading-[20px] left-[23px] text-[#191c1f] text-[14px] top-[calc(50%-10px)] uppercase whitespace-nowrap" data-node-id="I478:16453;476:9566">
            22 Oct, 2020
          </p>
        </div>
        <div className="content-stretch flex flex-col items-start justify-center pl-[24px] relative shrink-0" data-node-id="478:16454" data-name="Products">
          <div className="content-stretch flex items-start relative shrink-0" data-node-id="478:16464" data-name="Row">
            <div className="h-[320px] overflow-clip relative shrink-0 w-[234px]" data-node-id="478:16467" data-name="Product">
              <div className="absolute h-[172px] left-[16px] top-[16px] w-[202px]" data-node-id="I478:16467;368:1592" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage11} />
              </div>
              <div className="absolute content-stretch flex flex-col gap-[8px] items-start left-[16px] top-[212px]" data-node-id="I478:16467;368:1593" data-name="Content">
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16467;368:1594">
                  <div className="content-stretch flex items-start relative shrink-0" data-node-id="I478:16467;368:1595" data-name="Star">
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16467;368:1596" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16467;368:1597" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16467;368:1598" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16467;368:1599" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                    </div>
                    <div className="relative shrink-0 size-[16px]" data-node-id="I478:16467;368:1600" data-name="Regular/Star">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar1} />
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[16px] relative shrink-0 text-[#77878f] text-[12px] whitespace-nowrap" data-node-id="I478:16467;368:1601">
                    (556)
                  </p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[202px]" data-node-id="I478:16467;368:1602">
                  4K UHD LED Smart TV with Chromecast Built-in
                </p>
                <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I478:16467;368:1603" data-name="Price">
                  <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:16467;368:1605">
                    $220
                  </p>
                </div>
              </div>
              <div className="absolute bg-[#2db224] content-stretch flex items-start left-[12px] px-[10px] py-[5px] rounded-[2px] top-[12px]" data-node-id="I478:16467;368:1616" data-name="Badge">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="I478:16467;368:1616;316:1565">
                  SALE
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex flex-col items-start left-0 pt-[16px] px-[394px] top-[2684px]" data-node-id="478:18242" data-name="Button">
        <div className="border-2 border-[#ffe7d6] border-solid content-stretch flex gap-[12px] items-center justify-center px-[32px] relative rounded-[3px] shrink-0" data-node-id="478:18243" data-name="Button">
          <div className="relative shrink-0 size-[24px]" data-node-id="I478:18243;285:826" data-name="Regular/Spinner">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularSpinner} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[56px] relative shrink-0 text-[#fa8232] text-[16px] tracking-[0.192px] uppercase whitespace-nowrap" data-node-id="I478:18243;285:827">
            Load more
          </p>
        </div>
      </div>
      <div className="absolute content-stretch flex gap-[12px] items-start left-0 top-[52px]" data-node-id="478:15664" data-name="Filter">
        <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-[424px]" data-node-id="478:15632" data-name="Input Field">
          <div className="-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] left-[46px] text-[#77878f] text-[14px] top-1/2 whitespace-nowrap" data-node-id="I478:15632;418:4455">
            <p className="leading-[20px]">Search in browsing history</p>
          </div>
          <div className="-translate-y-1/2 absolute left-[14px] size-[20px] top-1/2" data-node-id="I478:15632;418:4456" data-name="Regular/MagnifyingGlass">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMagnifyingGlass} />
          </div>
        </div>
        <div className="h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-[312px]" data-node-id="478:15663" data-name="Date">
          <div className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch drop-shadow-[0px_8px_20px_rgba(0,0,0,0.12)] flex flex-col gap-[16px] items-center justify-center left-0 pb-[16px] pt-[60px] px-[16px] rounded-[2px] top-0" data-node-id="478:15436" data-name="Calendar > Date > Popup">
            <div className="content-stretch flex items-center justify-between relative shrink-0 w-[280px]" data-node-id="478:15438" data-name="Heading">
              <div className="relative shrink-0 size-[24px]" data-node-id="478:15623" data-name="Regular/ArrowLeft">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowLeft} />
              </div>
              <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#191c1f] text-[14px] text-center whitespace-nowrap" data-node-id="478:15440">
                <p className="leading-[20px]">January 2021</p>
              </div>
              <div className="relative shrink-0 size-[24px]" data-node-id="478:15628" data-name="Regular/ArrowRight">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight} />
              </div>
            </div>
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="478:15442" data-name="Calender">
              <div className="content-stretch flex items-start relative shrink-0" data-node-id="478:15443" data-name="Day">
                <div className="content-stretch flex flex-col items-center justify-center py-[14px] relative rounded-[4px] shrink-0" data-node-id="478:15444" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:SemiBold'] font-semibold justify-center leading-[0] relative shrink-0 text-[#929fa5] text-[12px] text-center w-[40px]" data-node-id="I478:15444;254:2543">
                    <p className="leading-[14px]">Mo</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[14px] relative rounded-[4px] shrink-0" data-node-id="478:15445" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:SemiBold'] font-semibold justify-center leading-[0] relative shrink-0 text-[#929fa5] text-[12px] text-center w-[40px]" data-node-id="I478:15445;254:2543">
                    <p className="leading-[14px]">Tu</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[14px] relative rounded-[4px] shrink-0" data-node-id="478:15446" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:SemiBold'] font-semibold justify-center leading-[0] relative shrink-0 text-[#929fa5] text-[12px] text-center w-[40px]" data-node-id="I478:15446;254:2543">
                    <p className="leading-[14px]">We</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[14px] relative rounded-[4px] shrink-0" data-node-id="478:15447" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:SemiBold'] font-semibold justify-center leading-[0] relative shrink-0 text-[#929fa5] text-[12px] text-center w-[40px]" data-node-id="I478:15447;254:2543">
                    <p className="leading-[14px]">Th</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[14px] relative rounded-[4px] shrink-0" data-node-id="478:15448" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:SemiBold'] font-semibold justify-center leading-[0] relative shrink-0 text-[#929fa5] text-[12px] text-center w-[40px]" data-node-id="I478:15448;254:2543">
                    <p className="leading-[14px]">Fr</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[14px] relative rounded-[4px] shrink-0" data-node-id="478:15449" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:SemiBold'] font-semibold justify-center leading-[0] relative shrink-0 text-[#929fa5] text-[12px] text-center w-[40px]" data-node-id="I478:15449;254:2543">
                    <p className="leading-[14px]">Sa</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[14px] relative rounded-[4px] shrink-0" data-node-id="478:15450" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:SemiBold'] font-semibold justify-center leading-[0] relative shrink-0 text-[#929fa5] text-[12px] text-center w-[40px]" data-node-id="I478:15450;254:2543">
                    <p className="leading-[14px]">Su</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex items-start relative shrink-0" data-node-id="478:15451" data-name="1">
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15452" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15452;254:2547">
                    <p className="leading-[20px]">31</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15453" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#475156] text-[14px] text-center w-[40px]" data-node-id="I478:15453;254:2527">
                    <p className="leading-[20px]">1</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15454" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#475156] text-[14px] text-center w-[40px]" data-node-id="I478:15454;254:2527">
                    <p className="leading-[20px]">2</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15455" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#475156] text-[14px] text-center w-[40px]" data-node-id="I478:15455;254:2527">
                    <p className="leading-[20px]">3</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15456" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#475156] text-[14px] text-center w-[40px]" data-node-id="I478:15456;254:2527">
                    <p className="leading-[20px]">4</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15457" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#475156] text-[14px] text-center w-[40px]" data-node-id="I478:15457;254:2527">
                    <p className="leading-[20px]">5</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15458" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#475156] text-[14px] text-center w-[40px]" data-node-id="I478:15458;254:2527">
                    <p className="leading-[20px]">6</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex items-start relative shrink-0" data-node-id="478:15459" data-name="2">
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15460" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#475156] text-[14px] text-center w-[40px]" data-node-id="I478:15460;254:2527">
                    <p className="leading-[20px]">7</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15461" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#475156] text-[14px] text-center w-[40px]" data-node-id="I478:15461;254:2527">
                    <p className="leading-[20px]">8</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15462" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#475156] text-[14px] text-center w-[40px]" data-node-id="I478:15462;254:2527">
                    <p className="leading-[20px]">9</p>
                  </div>
                </div>
                <div className="bg-[#fa8232] content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15463" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Medium'] font-medium justify-center leading-[0] relative shrink-0 text-[14px] text-center text-white w-[40px]" data-node-id="I478:15463;254:2535">
                    <p className="leading-[20px]">10</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15464" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15464;254:2527">
                    <p className="leading-[20px]">11</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15465" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15465;254:2527">
                    <p className="leading-[20px]">12</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15466" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15466;254:2527">
                    <p className="leading-[20px]">13</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex items-start relative shrink-0" data-node-id="478:15467" data-name="3">
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15468" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15468;254:2527">
                    <p className="leading-[20px]">16</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15469" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15469;254:2527">
                    <p className="leading-[20px]">17</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15470" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15470;254:2527">
                    <p className="leading-[20px]">18</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15471" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15471;254:2527">
                    <p className="leading-[20px]">19</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15472" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15472;254:2527">
                    <p className="leading-[20px]">20</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15473" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15473;254:2527">
                    <p className="leading-[20px]">21</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15474" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15474;254:2527">
                    <p className="leading-[20px]">22</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex items-start relative shrink-0" data-node-id="478:15475" data-name="4">
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15476" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15476;254:2527">
                    <p className="leading-[20px]">23</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15477" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15477;254:2527">
                    <p className="leading-[20px]">24</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15478" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15478;254:2527">
                    <p className="leading-[20px]">25</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15479" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15479;254:2547">
                    <p className="leading-[20px]">26</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15480" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15480;254:2547">
                    <p className="leading-[20px]">27</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15481" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15481;254:2547">
                    <p className="leading-[20px]">28</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15482" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15482;254:2547">
                    <p className="leading-[20px]">29</p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex items-start relative shrink-0" data-node-id="478:15483" data-name="5">
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15484" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15484;254:2547">
                    <p className="leading-[20px]">30</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15485" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15485;254:2547">
                    <p className="leading-[20px]">1</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15486" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15486;254:2547">
                    <p className="leading-[20px]">2</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15487" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15487;254:2547">
                    <p className="leading-[20px]">3</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15488" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15488;254:2547">
                    <p className="leading-[20px]">4</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15489" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15489;254:2547">
                    <p className="leading-[20px]">5</p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col items-center justify-center py-[10px] relative rounded-[4px] shrink-0" data-node-id="478:15490" data-name="Calender Components">
                  <div className="[word-break:break-word] flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[40px]" data-node-id="I478:15490;254:2547">
                    <p className="leading-[20px]">6</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute bg-white border border-[#e4e7e9] border-solid h-[44px] left-0 rounded-tl-[2px] rounded-tr-[2px] top-0 w-[312px]" data-node-id="478:15644" data-name="Input Field">
            <div className="-translate-y-1/2 [word-break:break-word] absolute flex flex-col font-['Public_Sans:Regular'] font-normal justify-center leading-[0] left-[46px] text-[#77878f] text-[14px] top-1/2 whitespace-nowrap" data-node-id="I478:15644;418:4455">
              <p className="leading-[20px]">DD/MM/YYYY</p>
            </div>
            <div className="-translate-y-1/2 absolute left-[14px] size-[20px] top-1/2" data-node-id="I478:15644;418:4456" data-name="Regular/CalendarBlank">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCalendarBlank} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```



## Figma context notes

SUPER CRITICAL: The generated React+Tailwind code MUST be converted to match the target project's technology stack and styling system.
1. Analyze the target codebase to identify: technology stack, styling approach, component patterns, and design tokens
2. Convert React syntax to the target framework/library
3. Transform all Tailwind classes to the target styling system while preserving exact visual design
4. Follow the project's existing patterns and conventions
DO NOT install any Tailwind as a dependency unless the user instructs you to do so.


Node ids have been added to the code as data attributes, e.g. `data-node-id="1:2"`.

These styles are contained in the design: Gray/900: #191C1F, Body/XL/600: Font(family: "Public Sans", style: SemiBold, size: 20, weight: 600, lineHeight: 28, letterSpacing: 0), Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/00: #FFFFFF, Primary/500: #FA8232, Label/03: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Gray/100: #E4E7E9, Gray/500: #77878F, Body/Tiny/400: Font(family: "Public Sans", style: Regular, size: 12, weight: 400, lineHeight: 16, letterSpacing: 0), Secondary/500: #2DA5F3, Body/Small/600: Font(family: "Public Sans", style: SemiBold, size: 14, weight: 600, lineHeight: 20, letterSpacing: 0), Body/Tiny/600: Font(family: "Public Sans", style: SemiBold, size: 12, weight: 600, lineHeight: 16, letterSpacing: 0), Danger/500: #EE5858, Gray/300: #ADB7BC, Gray/400: #929FA5, Warning/400: #EFD33D, Success/500: #2DB224, Heading/06: Font(family: "Public Sans", style: Bold, size: 16, weight: 700, lineHeight: 56, letterSpacing: 1.2000000476837158), Primary/100: #FFE7D6, Sub-heading/04: Font(family: "Public Sans", style: SemiBold, size: 12, weight: 600, lineHeight: 14, letterSpacing: 0), Gray/700: #475156, Body/Small/500: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Dropdown Shadow: Effect(type: DROP_SHADOW, color: #0000001F, offset: (0, 8), radius: 40, spread: 0).
