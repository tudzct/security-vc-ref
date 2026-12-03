## Figma reference code

```tsx
const imgRegularArrowLeft = `../../assets/ccdae5b5f8044f85ec3ffc5390f9b278b1a3eeeaf25342fdb4fae5741a798fcb.svg`;
const imgRegularArrowRight = `../../assets/02b8382da55d50d922b735ce14a00c3aacb26792ac98ffd8c38c01c4b9ac97e6.svg`;
const imgTypeRadioStatusActive = `../../assets/da871e611f00cfb3068292b202fdedaa933183d46bb9afa1f05050a48160b9eb.svg`;
const imgImage = `../../assets/1d156626edd1d64acf388b1bc25f72908eb5e7b63c2069b7a70676a1cc568d26.png`;
const imgUnsplashASgX9DgqEng = `../../assets/f51cf23391688d42eeccd915eab38c16110aecd9e09372279ee5eb80863818c4.png`;
const imgUnsplash8YE39SQu3CI = `../../assets/1cb27a9fe101ea92b72022a99c08ee8c2f36c36d81bdb631e6a24d2d59f74347.png`;
const imgUnsplashXT1OIyEucOu = `../../assets/a06f39718b8d58bdf484955540456f7aac53ec69574c05b6384323888c3353c7.png`;
const imgUnsplashQZqrxmvAFzo = `../../assets/f74abc5ea8e024b00e466a99e082a3ba6049f3e8ee7fa5db61693b13a37a817f.png`;
const imgUnsplashZnUhehb16Gu = `../../assets/d8980eb2a50d37a9d318c7e9ab2b6abd2bbc05928f997885f218c117b2d66fd1.png`;
const imgUnsplashDXn4Dy55YXw = `../../assets/b6f897060de3e63bc3589335091c17453fdba065720ce3358f7f31fbf8b7b155.png`;
const imgUnsplashZbMuMeRIdfA = `../../assets/1579f89515a04554cbaad0263b3803226235e150a8c2c42cbfd2e84a725d3706.png`;
const imgUnsplashF4LBjJ8ApXu = `../../assets/1be8f6e00ff521c2a3373fa7cd82c86b5e0530e12d48730843d28393e6c7c7f2.png`;
const imgUnsplashFWoqLdWlNq = `../../assets/15241f4cce62e5793e3404f849ea87aa469454bd626acfdc65d15daa087b46e0.png`;
const imgUnsplashLfSuZbuqzco = `../../assets/be760999d0232dadf454a44452c80a752e4e88d5ab7c4bb433a31a0b987ce96b.png`;
const imgUnsplash64YrPKiguAe = `../../assets/a4e49f66d366df0173c68ff39c23bb903eb0b4a464759924831e4a72ba09be50.png`;
const imgUnsplashJXd2FSvcRr8 = `../../assets/63a2a59409a11a2e615e89928bfe56e576a8d9d952d6a6753f692c723e9e16a6.png`;
const imgUnsplashHOrhCnQsxnQ = `../../assets/167e643c075be3fbadb52a3dd491554125d7b15006badffd52c469d84ba04f7d.png`;
const imgUnsplashOgvqXgl7Xo4 = `../../assets/eed818b2cb517711013c8be5941ae77349d85d0960056baaaff4e539beb60b2b.png`;
const imgUnsplashRYyrK3Ysqg = `../../assets/e7481cb971dc2b8d8b94ceecd7056d8ed00771c71e4097cbe0b45100a77d05e5.png`;
const imgUnsplashEhTcC9SYXsw = `../../assets/621982df1dcd43ea9e2d9f1f0fb4394b8be42b2ebd35337961a9dbda9a305da2.png`;
const imgRegularMagnifyingGlass = `../../assets/fd8439983cd93bc03b099a3bb7c205c827782e7276c51f65ed799645245f68f1.svg`;
const imgRegularCaretDown = `../../assets/bf6bf5aadc375764d5ab4c2c50b8920643b18e0d670ad513ad2c82f76b606a55.svg`;
const imgRegularUserCircle = `../../assets/20323cfd7b0e15f5f70f55146a555b042493eaa8769bc03bdf364ceb50ff48db.svg`;
const imgRegularCalendarBlank = `../../assets/ccb6ec2acf4567d4f13083fa8d95981e869a56b1adbea6f68180ecedc5e5bc73.svg`;
const imgRegularChatCircleDots = `../../assets/eacc952b737bcfbd42b83a84e574fd9584e62b6dbb3c73746aa932f1334d3ce4.svg`;
const imgRegularArrowRight1 = `../../assets/78edfd0ef6bde25ca7bc5f86acb7c3b15e44af33c894ed14a3f55f2bc98bceae.svg`;

type PaginationItemProps = {
  className?: string;
  status?: "Active" | "Normal";
};

function PaginationItem({ className, status = "Normal" }: PaginationItemProps) {
  const isActive = status === "Active";
  return (
    <div className={className || `content-stretch flex items-start py-[10px] relative rounded-[100px] ${isActive ? "bg-[#fa8232]" : "bg-white border border-[#e4e7e9] border-solid"}`} id={isActive ? "node-394_8721" : "node-394_8720"}>
      <p className={`[word-break:break-word] leading-[20px] relative shrink-0 text-[14px] text-center w-[40px] ${isActive ? 'font-["Public_Sans:SemiBold"] font-semibold text-white' : 'font-["Public_Sans:Regular"] font-normal text-[#191c1f]'}`} id={isActive ? "node-394_8712" : "node-394_8714"}>
        01
      </p>
    </div>
  );
}

function Pagination({ className }: { className?: string }) {
  return (
    <div className={className || "content-stretch flex gap-[20px] items-center justify-center relative"} data-node-id="478:11898" data-name="Pagination">
      <div className="border-[#fa8232] border-[1.5px] border-solid content-stretch flex items-start p-[8px] relative rounded-[100px] shrink-0" data-node-id="394:8740" data-name="Arrow Button">
        <div className="relative shrink-0 size-[24px]" data-node-id="I394:8740;292:4153" data-name="Regular/ArrowLeft">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowLeft} />
        </div>
      </div>
      <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="394:8692" data-name="Pages">
        <PaginationItem className="bg-[#fa8232] content-stretch flex items-start py-[10px] relative rounded-[100px] shrink-0" status="Active" />
        <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex items-start py-[10px] relative rounded-[100px] shrink-0" data-node-id="394:8725" data-name="Pagination/Item">
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] text-center w-[40px]" data-node-id="I394:8725;394:8714">
            02
          </p>
        </div>
        <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex items-start py-[10px] relative rounded-[100px] shrink-0" data-node-id="394:8727" data-name="Pagination/Item">
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] text-center w-[40px]" data-node-id="I394:8727;394:8714">
            03
          </p>
        </div>
        <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex items-start py-[10px] relative rounded-[100px] shrink-0" data-node-id="394:8729" data-name="Pagination/Item">
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] text-center w-[40px]" data-node-id="I394:8729;394:8714">
            04
          </p>
        </div>
        <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex items-start py-[10px] relative rounded-[100px] shrink-0" data-node-id="394:8731" data-name="Pagination/Item">
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] text-center w-[40px]" data-node-id="I394:8731;394:8714">
            05
          </p>
        </div>
        <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex items-start py-[10px] relative rounded-[100px] shrink-0" data-node-id="394:8733" data-name="Pagination/Item">
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] text-center w-[40px]" data-node-id="I394:8733;394:8714">
            06
          </p>
        </div>
      </div>
      <div className="border-[#fa8232] border-[1.5px] border-solid content-stretch flex items-start p-[8px] relative rounded-[100px] shrink-0" data-node-id="394:8781" data-name="Arrow Button">
        <div className="relative shrink-0 size-[24px]" data-node-id="I394:8781;292:4253" data-name="Regular/ArrowRight">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight} />
        </div>
      </div>
    </div>
  );
}

type FromElementsProps = {
  className?: string;
  status?: "Normal" | "Active";
  type?: "Radio";
};

function FromElements({ className, status = "Normal", type = "Radio" }: FromElementsProps) {
  const isRadioAndActive = type === "Radio" && status === "Active";
  return (
    <div className={className || `relative size-[20px] ${isRadioAndActive ? "" : "bg-white border border-[#c9cfd2] border-solid rounded-[100px]"}`} id={isRadioAndActive ? "node-391_6997" : "node-391_7002"}>
      {isRadioAndActive && <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTypeRadioStatusActive} />}
    </div>
  );
}

export default function Frame444() {
  return (
    <div className="content-stretch flex gap-[48px] items-start px-[300px] py-[72px] relative size-full" data-node-id="494:18662">
      <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="494:18404">
        <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[16px] items-start p-[24px] relative rounded-[4px] shrink-0" data-node-id="494:18200" data-name="Category">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] uppercase w-[352px]" data-node-id="494:18201">
            Category
          </p>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="494:18202" data-name="Radio">
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:18203" data-name="Category">
              <FromElements className="relative shrink-0 size-[20px]" status="Active" />
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[324px]" data-node-id="494:18205">
                All
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:18240" data-name="Category">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:18242">
                Electronics Devices
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:18206" data-name="Category">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:18208">{`Computer & Laptop`}</p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:18209" data-name="Category">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:18211">
                Computer Accessories
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:18212" data-name="Category">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:18214">
                SmartPhone
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:18215" data-name="Category">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:18217">
                Headphone
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:18218" data-name="Category">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:18220">
                Mobile Accessories
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:18221" data-name="Category">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:18223">
                Gaming Console
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:18224" data-name="Category">
              <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:18226">{`Camera & Photo`}</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-start overflow-clip p-[24px] relative rounded-[6px] shrink-0" data-node-id="494:18280" data-name="Blog">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] uppercase w-[352px]" data-node-id="494:18328">
            Latest Blog
          </p>
          <div className="content-stretch flex gap-[16px] items-center justify-center relative shrink-0" data-node-id="494:18317" data-name="News">
            <div className="h-[80px] relative rounded-[2px] shrink-0 w-[104px]" data-node-id="494:18281" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgImage} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start leading-[20px] relative shrink-0 text-[14px]" data-node-id="494:18316" data-name="Content">
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f] w-[232px]" data-node-id="494:18294">{`Curabitur pulvinar aliquam lectus, non blandit erat mattis vitae. `}</p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f] w-[232px]" data-node-id="494:18295">
                28 Nov, 2015
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[16px] items-center justify-center relative shrink-0" data-node-id="494:18318" data-name="News">
            <div className="h-[80px] relative rounded-[2px] shrink-0 w-[104px]" data-node-id="494:18319" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgImage} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start leading-[20px] relative shrink-0 text-[14px]" data-node-id="494:18320" data-name="Content">
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f] w-[232px]" data-node-id="494:18321">{`Curabitur pulvinar aliquam lectus, non blandit erat mattis vitae. `}</p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f] w-[232px]" data-node-id="494:18322">
                28 Nov, 2015
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[16px] items-center justify-center relative shrink-0" data-node-id="494:18323" data-name="News">
            <div className="h-[80px] relative rounded-[2px] shrink-0 w-[104px]" data-node-id="494:18324" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgImage} />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start leading-[20px] relative shrink-0 text-[14px]" data-node-id="494:18325" data-name="Content">
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f] w-[232px]" data-node-id="494:18326">{`Curabitur pulvinar aliquam lectus, non blandit erat mattis vitae. `}</p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f] w-[232px]" data-node-id="494:18327">
                28 Nov, 2015
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-start overflow-clip p-[24px] relative rounded-[6px] shrink-0" data-node-id="494:18329" data-name="Blog">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] uppercase w-[352px]" data-node-id="494:18330">
            Gallery
          </p>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="494:18362">
            <div className="content-stretch flex items-center justify-between relative shrink-0 w-[352px]" data-node-id="494:18349">
              <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:18332" data-name="unsplash:aSgX9DgqEng">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashASgX9DgqEng} />
              </div>
              <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:18346" data-name="unsplash:8yE39sQU3cI">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplash8YE39SQu3CI} />
              </div>
              <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:18347" data-name="unsplash:xT1oIYEucOU">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashXT1OIyEucOu} />
              </div>
              <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:18355" data-name="unsplash:QZqrxmvAFzo">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashQZqrxmvAFzo} />
              </div>
            </div>
            <div className="content-stretch flex items-center justify-between relative shrink-0 w-[352px]" data-node-id="494:18356">
              <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:18357" data-name="unsplash:znUHEHB16GU">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashZnUhehb16Gu} />
              </div>
              <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:18358" data-name="unsplash:dXn4Dy55YXw">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashDXn4Dy55YXw} />
              </div>
              <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:18359" data-name="unsplash:zbMuMeRIdfA">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashZbMuMeRIdfA} />
              </div>
              <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:18360" data-name="unsplash:F4lBjJ8ApXU">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashF4LBjJ8ApXu} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="494:18403">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] uppercase w-[400px]" data-node-id="494:18364">
            Popular Tag
          </p>
          <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="494:18365" data-name="Tag">
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:18366" data-name="Row">
              <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:18367" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:18367;389:2385">
                  Game
                </p>
              </div>
              <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:18368" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:18368;389:2385">
                  iPhone
                </p>
              </div>
              <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:18369" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:18369;389:2385">
                  TV
                </p>
              </div>
              <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:18370" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:18370;389:2385">
                  Asus Laptops
                </p>
              </div>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:18371" data-name="Row">
              <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:18372" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:18372;389:2385">{`Macbook `}</p>
              </div>
              <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:18373" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:18373;389:2385">
                  SSD
                </p>
              </div>
              <div className="bg-[#fff3eb] border border-[#fa8232] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:18374" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#fa8232] text-[14px] whitespace-nowrap" data-node-id="I494:18374;389:2387">{`Graphics Card `}</p>
              </div>
              <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:18398" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:18398;389:2385">
                  Speaker
                </p>
              </div>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:18379" data-name="Row">
              <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:18380" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:18380;389:2385">
                  Tablet
                </p>
              </div>
              <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:18381" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:18381;389:2385">
                  Microwave
                </p>
              </div>
              <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:18382" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:18382;389:2385">
                  Samsung
                </p>
              </div>
              <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:18401" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:18401;389:2385">{`Power Bank `}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="content-stretch flex flex-col gap-[40px] items-center justify-center relative shrink-0" data-node-id="494:18661">
        <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="494:18636">
          <div className="content-stretch flex items-center justify-between relative shrink-0 w-[872px]" data-node-id="494:18186" data-name="Search & Sort by:">
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[8px] items-center justify-center px-[16px] py-[12px] relative rounded-[2px] shrink-0" data-node-id="494:18187" data-name="Search">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[364px]" data-node-id="494:18188">
                Search...
              </p>
              <div className="relative shrink-0 size-[20px]" data-node-id="494:18189" data-name="Regular/MagnifyingGlass">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMagnifyingGlass} />
              </div>
            </div>
            <div className="content-stretch flex gap-[22px] items-center relative shrink-0" data-node-id="494:18190" data-name="Sort By">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="494:18191">
                Sort by:
              </p>
              <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-[180px]" data-node-id="494:18192" data-name="Dropdown">
                <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I494:18192;389:3011">
                  Most Popular
                </p>
                <div className="-translate-y-1/2 absolute right-[15px] size-[16px] top-1/2" data-node-id="I494:18192;389:3012" data-name="Regular/CaretDown">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown} />
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex gap-[24px] items-start relative shrink-0" data-node-id="494:18479">
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-start overflow-clip p-[32px] relative rounded-[4px] shadow-[0px_8px_24px_0px_rgba(0,0,0,0.04)] shrink-0" data-node-id="494:18036" data-name="Blog">
              <div className="h-[248px] relative rounded-[3px] shrink-0 w-[360px]" data-node-id="I494:18036;305:3030" data-name="unsplash:FWoq_ldWlNQ">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[3px] size-full" src={imgUnsplashFWoqLdWlNq} />
              </div>
              <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:18036;380:3532" data-name="Content">
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I494:18036;305:3038" data-name="Content">
                  <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="I494:18036;380:3507" data-name="Fun • Fact">
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18036;380:3489" data-name="User">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18036;380:3496" data-name="Regular/UserCircle">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUserCircle} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18036;380:3491">
                        Cameron
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18036;305:3039" data-name="Date">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18036;380:3465" data-name="Regular/CalendarBlank">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCalendarBlank} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18036;305:3047">
                        1 Feb, 2020
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18036;380:3471" data-name="Chat">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18036;380:3501" data-name="Regular/ChatCircleDots">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularChatCircleDots} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18036;380:3473">
                        738
                      </p>
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[360px]" data-node-id="I494:18036;305:3048">{`Curabitur pulvinar aliquam lectus, non blandit erat mattis vitae. `}</p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#77878f] text-[16px] w-[360px]" data-node-id="I494:18036;305:3049">{`Mauris scelerisque odio id rutrum volutpat. Pellentesque urna odio, vulputate at tortor vitae, hendrerit blandit lorem. `}</p>
              </div>
              <div className="border-2 border-[#ffe7d6] border-solid content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="I494:18036;380:3521" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[#fa8232] text-[14px] tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:18036;380:3521;289:882">
                  Read more
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="I494:18036;380:3521;289:883" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight1} />
                </div>
              </div>
            </div>
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch drop-shadow-[0px_8px_12px_rgba(0,0,0,0.04)] flex flex-col gap-[24px] items-start p-[32px] relative rounded-[4px] shrink-0" data-node-id="494:18037" data-name="Blog">
              <div className="h-[248px] relative rounded-[3px] shrink-0 w-[360px]" data-node-id="I494:18037;305:3030" data-name="unsplash:LfSuZbuqzco">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[3px] size-full" src={imgUnsplashLfSuZbuqzco} />
              </div>
              <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:18037;380:3532" data-name="Content">
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I494:18037;305:3038" data-name="Content">
                  <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="I494:18037;380:3507" data-name="Fun • Fact">
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18037;380:3489" data-name="User">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18037;380:3496" data-name="Regular/UserCircle">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUserCircle} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18037;380:3491">
                        Floyd Miles
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18037;305:3039" data-name="Date">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18037;380:3465" data-name="Regular/CalendarBlank">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCalendarBlank} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18037;305:3047">
                        17 Oct, 2020
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18037;380:3471" data-name="Chat">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18037;380:3501" data-name="Regular/ChatCircleDots">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularChatCircleDots} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18037;380:3473">
                        826
                      </p>
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[360px]" data-node-id="I494:18037;305:3048">
                    Curabitur massa orci, consectetur et blandit ac, auctor et tellus.
                  </p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#77878f] text-[16px] w-[360px]" data-node-id="I494:18037;305:3049">
                  Pellentesque vestibulum lorem vel gravida aliquam. Morbi porta, odio id suscipit mattis, risus augue condimentum purus.
                </p>
              </div>
              <div className="border-2 border-[#ffe7d6] border-solid content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="I494:18037;380:3521" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[#fa8232] text-[14px] tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:18037;380:3521;289:882">
                  Read more
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="I494:18037;380:3521;289:883" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight1} />
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex gap-[24px] items-start relative shrink-0" data-node-id="494:18478">
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-start overflow-clip p-[32px] relative rounded-[4px] shadow-[0px_8px_24px_0px_rgba(0,0,0,0.04)] shrink-0" data-node-id="494:18108" data-name="Blog">
              <div className="h-[248px] relative rounded-[3px] shrink-0 w-[360px]" data-node-id="I494:18108;305:3030" data-name="unsplash:64YrPKiguAE">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[3px] size-full" src={imgUnsplash64YrPKiguAe} />
              </div>
              <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:18108;380:3532" data-name="Content">
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I494:18108;305:3038" data-name="Content">
                  <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="I494:18108;380:3507" data-name="Fun • Fact">
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18108;380:3489" data-name="User">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18108;380:3496" data-name="Regular/UserCircle">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUserCircle} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18108;380:3491">
                        Marvin McKinney
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18108;305:3039" data-name="Date">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18108;380:3465" data-name="Regular/CalendarBlank">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCalendarBlank} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18108;305:3047">
                        8 Sep, 2020
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18108;380:3471" data-name="Chat">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18108;380:3501" data-name="Regular/ChatCircleDots">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularChatCircleDots} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18108;380:3473">
                        738
                      </p>
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[360px]" data-node-id="I494:18108;305:3048">{`Curabitur pulvinar aliquam lectus, non blandit erat mattis vitae. `}</p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#77878f] text-[16px] w-[360px]" data-node-id="I494:18108;305:3049">{`Mauris scelerisque odio id rutrum volutpat. Pellentesque urna odio, vulputate at tortor vitae, hendrerit blandit lorem. `}</p>
              </div>
              <div className="border-2 border-[#ffe7d6] border-solid content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="I494:18108;380:3521" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[#fa8232] text-[14px] tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:18108;380:3521;289:882">
                  Read more
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="I494:18108;380:3521;289:883" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight1} />
                </div>
              </div>
            </div>
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch drop-shadow-[0px_8px_12px_rgba(0,0,0,0.04)] flex flex-col gap-[24px] items-start p-[32px] relative rounded-[4px] shrink-0" data-node-id="494:18109" data-name="Blog">
              <div className="h-[248px] relative rounded-[3px] shrink-0 w-[360px]" data-node-id="I494:18109;305:3030" data-name="unsplash:jXd2FSvcRr8">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[3px] size-full" src={imgUnsplashJXd2FSvcRr8} />
              </div>
              <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:18109;380:3532" data-name="Content">
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I494:18109;305:3038" data-name="Content">
                  <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="I494:18109;380:3507" data-name="Fun • Fact">
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18109;380:3489" data-name="User">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18109;380:3496" data-name="Regular/UserCircle">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUserCircle} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18109;380:3491">
                        Darlene
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18109;305:3039" data-name="Date">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18109;380:3465" data-name="Regular/CalendarBlank">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCalendarBlank} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18109;305:3047">
                        24 May, 2020
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18109;380:3471" data-name="Chat">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18109;380:3501" data-name="Regular/ChatCircleDots">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularChatCircleDots} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18109;380:3473">
                        826
                      </p>
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[360px]" data-node-id="I494:18109;305:3048">
                    Curabitur massa orci, consectetur et blandit ac, auctor et tellus.
                  </p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#77878f] text-[16px] w-[360px]" data-node-id="I494:18109;305:3049">
                  Pellentesque vestibulum lorem vel gravida aliquam. Morbi porta, odio id suscipit mattis, risus augue condimentum purus.
                </p>
              </div>
              <div className="border-2 border-[#ffe7d6] border-solid content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="I494:18109;380:3521" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[#fa8232] text-[14px] tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:18109;380:3521;289:882">
                  Read more
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="I494:18109;380:3521;289:883" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight1} />
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex gap-[24px] items-start relative shrink-0" data-node-id="494:18480">
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-start overflow-clip p-[32px] relative rounded-[4px] shadow-[0px_8px_24px_0px_rgba(0,0,0,0.04)] shrink-0" data-node-id="494:18481" data-name="Blog">
              <div className="h-[248px] relative rounded-[3px] shrink-0 w-[360px]" data-node-id="I494:18481;305:3030" data-name="unsplash:HOrhCnQsxnQ">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[3px] size-full" src={imgUnsplashHOrhCnQsxnQ} />
              </div>
              <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:18481;380:3532" data-name="Content">
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I494:18481;305:3038" data-name="Content">
                  <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="I494:18481;380:3507" data-name="Fun • Fact">
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18481;380:3489" data-name="User">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18481;380:3496" data-name="Regular/UserCircle">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUserCircle} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18481;380:3491">
                        Brooklyn Simmons
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18481;305:3039" data-name="Date">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18481;380:3465" data-name="Regular/CalendarBlank">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCalendarBlank} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18481;305:3047">
                        21 Sep, 2020
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18481;380:3471" data-name="Chat">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18481;380:3501" data-name="Regular/ChatCircleDots">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularChatCircleDots} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18481;380:3473">
                        738
                      </p>
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[360px]" data-node-id="I494:18481;305:3048">{`Curabitur pulvinar aliquam lectus, non blandit erat mattis vitae. `}</p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#77878f] text-[16px] w-[360px]" data-node-id="I494:18481;305:3049">{`Mauris scelerisque odio id rutrum volutpat. Pellentesque urna odio, vulputate at tortor vitae, hendrerit blandit lorem. `}</p>
              </div>
              <div className="border-2 border-[#ffe7d6] border-solid content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="I494:18481;380:3521" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[#fa8232] text-[14px] tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:18481;380:3521;289:882">
                  Read more
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="I494:18481;380:3521;289:883" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight1} />
                </div>
              </div>
            </div>
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch drop-shadow-[0px_8px_12px_rgba(0,0,0,0.04)] flex flex-col gap-[24px] items-start p-[32px] relative rounded-[4px] shrink-0" data-node-id="494:18482" data-name="Blog">
              <div className="h-[248px] relative rounded-[3px] shrink-0 w-[360px]" data-node-id="I494:18482;305:3030" data-name="unsplash:OgvqXGL7XO4">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[3px] size-full" src={imgUnsplashOgvqXgl7Xo4} />
              </div>
              <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:18482;380:3532" data-name="Content">
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I494:18482;305:3038" data-name="Content">
                  <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="I494:18482;380:3507" data-name="Fun • Fact">
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18482;380:3489" data-name="User">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18482;380:3496" data-name="Regular/UserCircle">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUserCircle} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18482;380:3491">
                        Devon Lane
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18482;305:3039" data-name="Date">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18482;380:3465" data-name="Regular/CalendarBlank">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCalendarBlank} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18482;305:3047">
                        22 Oct, 2020
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18482;380:3471" data-name="Chat">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18482;380:3501" data-name="Regular/ChatCircleDots">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularChatCircleDots} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18482;380:3473">
                        826
                      </p>
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[360px]" data-node-id="I494:18482;305:3048">
                    Curabitur massa orci, consectetur et blandit ac, auctor et tellus.
                  </p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#77878f] text-[16px] w-[360px]" data-node-id="I494:18482;305:3049">
                  Pellentesque vestibulum lorem vel gravida aliquam. Morbi porta, odio id suscipit mattis, risus augue condimentum purus.
                </p>
              </div>
              <div className="border-2 border-[#ffe7d6] border-solid content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="I494:18482;380:3521" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[#fa8232] text-[14px] tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:18482;380:3521;289:882">
                  Read more
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="I494:18482;380:3521;289:883" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight1} />
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex gap-[24px] items-start relative shrink-0" data-node-id="494:18553">
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-start overflow-clip p-[32px] relative rounded-[4px] shadow-[0px_8px_24px_0px_rgba(0,0,0,0.04)] shrink-0" data-node-id="494:18554" data-name="Blog">
              <div className="h-[248px] relative rounded-[3px] shrink-0 w-[360px]" data-node-id="I494:18554;305:3030" data-name="unsplash:RYyr-k3Ysqg">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[3px] size-full" src={imgUnsplashRYyrK3Ysqg} />
              </div>
              <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:18554;380:3532" data-name="Content">
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I494:18554;305:3038" data-name="Content">
                  <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="I494:18554;380:3507" data-name="Fun • Fact">
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18554;380:3489" data-name="User">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18554;380:3496" data-name="Regular/UserCircle">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUserCircle} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18554;380:3491">
                        Bessie Cooper
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18554;305:3039" data-name="Date">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18554;380:3465" data-name="Regular/CalendarBlank">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCalendarBlank} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18554;305:3047">
                        8 Sep, 2020
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18554;380:3471" data-name="Chat">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18554;380:3501" data-name="Regular/ChatCircleDots">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularChatCircleDots} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18554;380:3473">
                        738
                      </p>
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[360px]" data-node-id="I494:18554;305:3048">{`Curabitur pulvinar aliquam lectus, non blandit erat mattis vitae. `}</p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#77878f] text-[16px] w-[360px]" data-node-id="I494:18554;305:3049">{`Mauris scelerisque odio id rutrum volutpat. Pellentesque urna odio, vulputate at tortor vitae, hendrerit blandit lorem. `}</p>
              </div>
              <div className="border-2 border-[#ffe7d6] border-solid content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="I494:18554;380:3521" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[#fa8232] text-[14px] tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:18554;380:3521;289:882">
                  Read more
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="I494:18554;380:3521;289:883" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight1} />
                </div>
              </div>
            </div>
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch drop-shadow-[0px_8px_12px_rgba(0,0,0,0.04)] flex flex-col gap-[24px] items-start p-[32px] relative rounded-[4px] shrink-0" data-node-id="494:18555" data-name="Blog">
              <div className="h-[248px] relative rounded-[3px] shrink-0 w-[360px]" data-node-id="I494:18555;305:3030" data-name="unsplash:EhTcC9sYXsw">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[3px] size-full" src={imgUnsplashEhTcC9SYXsw} />
              </div>
              <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:18555;380:3532" data-name="Content">
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I494:18555;305:3038" data-name="Content">
                  <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="I494:18555;380:3507" data-name="Fun • Fact">
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18555;380:3489" data-name="User">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18555;380:3496" data-name="Regular/UserCircle">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUserCircle} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18555;380:3491">
                        Kristin Watson
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18555;305:3039" data-name="Date">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18555;380:3465" data-name="Regular/CalendarBlank">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCalendarBlank} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18555;305:3047">
                        1 Feb, 2020
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="I494:18555;380:3471" data-name="Chat">
                      <div className="relative shrink-0 size-[24px]" data-node-id="I494:18555;380:3501" data-name="Regular/ChatCircleDots">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularChatCircleDots} />
                      </div>
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I494:18555;380:3473">
                        826
                      </p>
                    </div>
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[360px]" data-node-id="I494:18555;305:3048">
                    Curabitur massa orci, consectetur et blandit ac, auctor et tellus.
                  </p>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#77878f] text-[16px] w-[360px]" data-node-id="I494:18555;305:3049">
                  Pellentesque vestibulum lorem vel gravida aliquam. Morbi porta, odio id suscipit mattis, risus augue condimentum purus.
                </p>
              </div>
              <div className="border-2 border-[#ffe7d6] border-solid content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="I494:18555;380:3521" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[#fa8232] text-[14px] tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:18555;380:3521;289:882">
                  Read more
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="I494:18555;380:3521;289:883" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight1} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <Pagination className="content-stretch flex gap-[20px] items-center justify-center relative shrink-0" />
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

These styles are contained in the design: Gray/900: #191C1F, Label/02: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Gray/00: #FFFFFF, Primary/500: #FA8232, Body/Small/500: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Gray/200: #C9CFD2, Gray/700: #475156, Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/100: #E4E7E9, Gray/500: #77878F, Primary/50: #FFF3EB, Gray/300: #ADB7BC, Body/Large/500: Font(family: "Public Sans", style: Medium, size: 18, weight: 500, lineHeight: 24, letterSpacing: 0), Body/Medium/400: Font(family: "Public Sans", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0), Heading/07: Font(family: "Public Sans", style: Bold, size: 14, weight: 700, lineHeight: 48, letterSpacing: 1.2000000476837158), Primary/100: #FFE7D6, Body/Small/600: Font(family: "Public Sans", style: SemiBold, size: 14, weight: 600, lineHeight: 20, letterSpacing: 0).
