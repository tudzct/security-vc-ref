## Figma reference code

```tsx
const imgDuotonePlus = `../../assets/4b762facfadaa69de21fd8a68aa22cff953d13a26fab69db93dde3266383b370.svg`;
const imgRegularMinus = `../../assets/baf724f35d94cee6cc59b32207cabc3992eb0242bfcaf51ea93129c09aa471a0.svg`;
const imgRegularMagnifyingGlass = `../../assets/a7c052acc4b46c43ad21a313a481f7c8ff7acf0e0acaa858aeec542577c5ffc4.svg`;
const imgIcon = `../../assets/5f841f3484d9930d7bb72f30bf99a6b4af2d11ffde746eb9afe687ef7d6afe07.svg`;
const imgIcon1 = `../../assets/44aa255ea010a1da876bba390bada667cfc90fea3ca6f57f2d8bcf7d9327d982.svg`;
const imgTwitter = `../../assets/1d770b77d90027041136083005a7b364afa98e62bffbc8f631720413d5966e2f.svg`;
const imgFacebook = `../../assets/e37c56a6960edbfb942b742ad868b43a59c8182ea9e9ae4a5405a2103db96ab8.svg`;
const imgPinterest = `../../assets/747239f2a0f795f24dd12c1fcf50637123df44f0864a4b1da1d0ebe27a803aa7.svg`;
const imgReddit = `../../assets/66ce48d4172b2ef98d9ee188212ec031cb9e9d4446d85fa3370737bceabed15b.svg`;
const imgYoutube = `../../assets/ca5671ffe88ee2d2ce800263c2cf02245965567e78b40f922df16e4f3a8e295a.svg`;
const imgInstagram = `../../assets/ec5a15b28a922cb963b1eec29782e53b2d246f847a8e213023e0d872c3e933e1.svg`;
const imgLine1 = `../../assets/ae5aa9edcf1cd4b5c91ae37b02ad0568e8aeddf2ef6db7f3ae8981a833a835d2.svg`;
const imgRegularCaretDown = `../../assets/4cce9c3fb333c8cdae524dc4459413cea32fe57981598a2d2aec8fbb025bfb68.svg`;
const imgShoppingCartSimple = `../../assets/42f0a15fbd864f9cbbda6ccc3b4426d6bb4992be4024cf8bcda837c561089a75.svg`;
const imgVector = `../../assets/3e01739aeb83a39081c4139ccc8647d83b2cfe1d132f1d5eee7d7e612b820a87.svg`;
const imgVector1 = `../../assets/01c62f784cf66afd74992392b2bfc1a78f8ec8a343f784e29296281c1fe96417.svg`;
const imgHeart = `../../assets/490c9833363228071377b0979413fc851287ed6d5bdd19aa4bae421cbd284408.svg`;
const imgRegularUser = `../../assets/785afdecf71fb476b1db4ded1e03a802d5dcb7be773d94c7a581ff55632387dd.svg`;
const imgRegularCaretDown1 = `../../assets/6a7d698625ced040c92fcb0178b5778cd8729b91c3767affa28700d8d27c4ea3.svg`;
const imgRegularMapPinLine = `../../assets/f830eaf74ceb1ae61c8b7e16923816f9552272f619b776f88daf393a76f9ab15.svg`;
const imgDuotoneArrowsCounterClockwise = `../../assets/e42f45982d0cd26d4d10c5940412b3419034b431c1cbe904a55ecb8bd6c4c6eb.svg`;
const imgRegularHeadphones = `../../assets/cd65e314a74349d23586161783b6438125459f49855df7056935c5db398d45c6.svg`;
const imgRegularInfo = `../../assets/9bbca25d8dd14dd303972112b722cd8103be1d116eca9807f09e828457c2958e.svg`;
const imgRegularPhoneCall = `../../assets/ca111b0f20f663b0e2fa2ac5b2994720c73e383c5666bf3c783f54919acd6dab.svg`;
const imgRegularHouse = `../../assets/4bee98d8bf080308de78143adcb09cd6fb693ec75d55c57e1269a1a3bfeec421.svg`;
const imgRegularCaretRight = `../../assets/9cea55359769e9cd317efd5b7fbb95cc06d2be2158bcd7d15a30534f525c2160.svg`;
const imgRegularArrowRight = `../../assets/15211f63d8a1ece0a97c3c13ecb10d903e0c3df400c73300d82ee71855c1a1ef.svg`;
const imgDevider = `../../assets/33a20e443884ef5a70d758d84eb48c39e5322593fbf6af63ab6d4112d76c75b4.svg`;
const imgRegularArrowRight1 = `../../assets/3dc101ccc88cdfd466f0e7370d7cdffea066a33b1aa468d06206c8e484d641e5.svg`;
const imgGroup = `../../assets/312cb264d7f5dd30dfc81cd70ad383cb5d06288fd152b03f48fbd97d5b9ace79.svg`;
const imgGroup1 = `../../assets/5ca4d6c7a9573829db98e6a9aee7c93986b42549502dbbd9b3e059c6a357bcc3.svg`;

type FaQsProps = {
  className?: string;
  status?: "Normal" | "Active";
};

function FaQs({ className, status = "Normal" }: FaQsProps) {
  const isActive = status === "Active";
  const isNormal = status === "Normal";
  return (
    <div className={className || `bg-white border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center relative rounded-[4px] ${isActive ? "drop-shadow-[0px_8px_20px_rgba(0,0,0,0.12)] flex-col gap-[24px] pb-[24px]" : "gap-[36px] overflow-clip px-[24px] py-[20px]"}`} id={isActive ? "node-436_8496" : "node-436_8455"}>
      {isNormal && (
        <>
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[656px]" data-node-id="436:8450">
            Fusce molestie condimentum facilisis.
          </p>
          <div className="relative shrink-0 size-[20px]" data-node-id="436:8451" data-name="Duotone/Plus">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotonePlus} />
          </div>
        </>
      )}
      {isActive && (
        <>
          <div className="bg-[#fa8232] content-stretch flex gap-[36px] items-center justify-center px-[24px] py-[20px] relative rounded-tl-[4px] rounded-tr-[4px] shrink-0" data-node-id="436:8490" data-name="FAQs">
            <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[24px] relative shrink-0 text-[18px] text-white w-[656px]" data-node-id="436:8491">
              Fusce molestie condimentum facilisis.
            </p>
            <div className="relative shrink-0 size-[20px]" data-node-id="436:8492" data-name="Regular/Minus">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMinus} />
            </div>
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-col font-['Public_Sans:Regular'] font-normal gap-[16px] items-start relative shrink-0 text-[#475156] text-[14px]" data-node-id="436:8495" data-name="Content">
            <p className="leading-[20px] relative shrink-0 w-[712px]" data-node-id="436:8472">
              Nulla malesuada iaculis nisi, vitae sagittis lacus laoreet in. Morbi aliquet pulvinar orci non vulputate. Donec aliquet ullamcorper gravida. Interdum et malesuada fames ac ante ipsum primis in faucibus. Sed molestie accumsan dui, non iaculis magna mattis id. Ut consectetur massa at viverra euismod. Interdum et malesuada fames ac ante ipsum primis in faucibus. Praesent eget sem purus.
            </p>
            <div className="content-stretch flex flex-col gap-[8px] items-start leading-[0] relative shrink-0" data-node-id="436:8489" data-name="Bullet">
              <ul className="block relative shrink-0 w-[712px]" data-node-id="436:8478">
                <li className="list-disc ms-[21px]">
                  <span className="leading-[20px]">Vivamus sed est non arcu porta aliquet et vitae nulla.</span>
                </li>
              </ul>
              <ul className="block relative shrink-0 w-[712px]" data-node-id="436:8479">
                <li className="list-disc ms-[21px]">
                  <span className="leading-[20px]">Integer et lacus vitae justo fermentum rutrum. In nec ultrices massa.</span>
                </li>
              </ul>
              <ul className="block relative shrink-0 w-[712px]" data-node-id="436:8480">
                <li className="list-disc ms-[21px]">
                  <span className="leading-[20px]">Proin blandit nunc risus, at semper turpis sagittis nec.</span>
                </li>
              </ul>
              <ul className="block relative shrink-0 w-[712px]" data-node-id="436:8481">
                <li className="list-disc ms-[21px]">
                  <span className="leading-[20px]">Quisque ut dolor erat.</span>
                </li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function RegularMagnifyingGlass({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="279:9366" data-name="Regular/MagnifyingGlass">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMagnifyingGlass} />
    </div>
  );
}

type LogoProps = {
  className?: string;
  mobile?: "False";
  state?: "Normal" | "White";
};

function Logo({ className, mobile = "False", state = "Normal" }: LogoProps) {
  const isWhiteAndFalse = state === "White" && mobile === "False";
  return (
    <div className={className || "content-stretch flex gap-[8px] items-center justify-center relative"} id={isWhiteAndFalse ? "node-305_1716" : "node-305_1700"}>
      <div className="relative shrink-0 size-[48px]" id={isWhiteAndFalse ? "node-305_1717" : "node-305_1698"} data-name="Icon">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={isWhiteAndFalse ? imgIcon1 : imgIcon} />
      </div>
      <p className={`[word-break:break-word] font-["Public_Sans:Bold"] font-bold leading-[40px] relative shrink-0 text-[32px] tracking-[-0.64px] whitespace-nowrap ${isWhiteAndFalse ? "text-white" : "text-[#191c1f]"}`} id={isWhiteAndFalse ? "node-305_1722" : "node-305_1690"}>
        CLICON
      </p>
    </div>
  );
}

export default function Component21FaQs() {
  return (
    <div className="bg-white content-stretch flex flex-col items-start overflow-clip relative rounded-[4px] size-full" data-node-id="436:8148" data-name="21_FAQs">
      <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="436:8149" data-name="Navigation">
        <div className="content-stretch flex items-center justify-between px-[300px] py-[12px] relative shrink-0 w-[1920px]" data-node-id="I436:8149;305:2007" data-name="Top Nav">
          <div aria-hidden className="absolute bg-[#1b6392] inset-0 pointer-events-none" />
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8149;305:2009">{`Welcome to Clicon online eCommerce store. `}</p>
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I436:8149;389:2810" data-name="Left Content">
            <div className="content-stretch flex gap-[12px] items-center justify-center relative shrink-0" data-node-id="I436:8149;305:2017" data-name="Follow us">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8149;305:2018">
                Follow us:
              </p>
              <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="I436:8149;305:2019" data-name="Social Icon">
                <div className="relative shrink-0 size-[16px]" data-node-id="I436:8149;305:2020" data-name="Twitter">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTwitter} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I436:8149;305:2022" data-name="Facebook">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFacebook} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I436:8149;305:2025" data-name="Pinterest">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPinterest} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I436:8149;305:2027" data-name="Reddit">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgReddit} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I436:8149;305:2030" data-name="Youtube">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgYoutube} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I436:8149;305:2033" data-name="Instagram">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgInstagram} />
                </div>
              </div>
            </div>
            <div className="flex h-[28px] items-center justify-center relative shrink-0 w-0" data-node-id="I436:8149;305:2010">
              <div className="flex-none rotate-90">
                <div className="h-0 relative w-[28px]">
                  <div className="absolute inset-[-1px_0_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgLine1} />
                  </div>
                </div>
              </div>
            </div>
            <div className="h-[20px] relative shrink-0 w-[44px]" data-node-id="I436:8149;391:3068" data-name="Multi-Language/Drodpwon">
              <div className="absolute content-stretch flex gap-[6px] inset-0 items-center justify-center" data-node-id="I436:8149;391:3068;391:2945" data-name="Dropdown">
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8149;391:3068;391:2946">
                  Eng
                </p>
                <div className="relative shrink-0 size-[12px]" data-node-id="I436:8149;391:3068;391:2947" data-name="Regular/CaretDown">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown} />
                </div>
              </div>
            </div>
            <div className="h-[20px] relative shrink-0 w-[47px]" data-node-id="I436:8149;391:3317" data-name="Multi-Currency/Dropdown">
              <div className="absolute content-stretch flex gap-[6px] inset-0 items-center justify-center" data-node-id="I436:8149;391:3317;391:3259" data-name="Dropdown">
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8149;391:3317;391:3260">
                  USD
                </p>
                <div className="relative shrink-0 size-[12px]" data-node-id="I436:8149;391:3317;391:3261" data-name="Regular/CaretDown">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown} />
                </div>
              </div>
            </div>
          </div>
          <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_-1px_0px_0px_rgba(255,255,255,0.16)]" />
        </div>
        <div className="bg-[#1b6392] content-stretch flex items-center justify-between px-[300px] py-[20px] relative shrink-0 w-[1920px]" data-node-id="I436:8149;305:2036" data-name="Middle Nav">
          <Logo className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" state="White" />
          <div className="bg-white content-stretch drop-shadow-[0px_8px_16px_rgba(0,0,0,0.08)] flex gap-[8px] items-start px-[20px] py-[14px] relative rounded-[2px] shrink-0" data-node-id="I436:8149;305:2038">
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[578px]" data-node-id="I436:8149;305:2039">
              Search for anything...
            </p>
            <RegularMagnifyingGlass className="relative shrink-0 size-[20px]" />
          </div>
          <div className="content-stretch flex gap-[24px] items-center relative shrink-0" data-node-id="I436:8149;305:2041" data-name="Icons">
            <div className="relative shrink-0 size-[32px]" data-node-id="I436:8149;305:2042" data-name="ShoppingCartSimple">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgShoppingCartSimple} />
              <div className="absolute bottom-[9.38%] left-1/4 right-[62.5%] top-[78.13%]" data-node-id="I436:8149;305:2042;316:1609" data-name="Vector">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector} />
              </div>
              <div className="absolute inset-[78.13%_21.88%_9.38%_65.63%]" data-node-id="I436:8149;305:2042;316:1610" data-name="Vector">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector} />
              </div>
              <div className="absolute inset-[12.5%_13.4%_31.25%_3.13%]" data-node-id="I436:8149;305:2042;316:1611" data-name="Vector">
                <div className="absolute inset-[-5.56%_-3.74%]">
                  <img alt="" className="block max-w-none size-full" src={imgVector1} />
                </div>
              </div>
              <div className="absolute bg-white border-[#1b6392] border-[1.5px] border-solid content-stretch flex flex-col items-start py-[2px] right-[-4px] rounded-[100px] top-[-4px]" data-node-id="I436:8149;305:2042;316:1612">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[#1b6392] text-[12px] text-center w-[20px]" data-node-id="I436:8149;305:2042;316:1613">
                  2
                </p>
              </div>
            </div>
            <div className="relative shrink-0 size-[32px]" data-node-id="I436:8149;305:2043" data-name="Heart">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart} />
            </div>
            <div className="relative shrink-0 size-[32px]" data-node-id="I436:8149;305:2044" data-name="Regular/User">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUser} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex items-center justify-between px-[300px] py-[16px] relative shrink-0 w-[1920px]" data-node-id="I436:8149;305:2045" data-name="Bottom Nav">
          <div aria-hidden className="absolute bg-white inset-0 pointer-events-none" />
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I436:8149;305:2046" data-name="Left Side">
            <div className="h-[48px] relative shrink-0 w-[154px]" data-node-id="I436:8149;391:3888" data-name="Category">
              <div className="absolute bg-[#f2f4f5] content-stretch flex gap-[8px] items-center justify-center left-0 px-[24px] py-[14px] rounded-[2px] top-0" data-node-id="I436:8149;391:3888;391:3397" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I436:8149;391:3888;391:3398">
                  All Category
                </p>
                <div className="relative shrink-0 size-[16px]" data-node-id="I436:8149;391:3888;391:3399" data-name="Regular/CaretDown">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown1} />
                </div>
              </div>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I436:8149;305:2048" data-name="Track Order">
              <div className="relative shrink-0 size-[24px]" data-node-id="I436:8149;305:2049" data-name="Regular/MapPinLine">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMapPinLine} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I436:8149;305:2050">
                Track Order
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I436:8149;305:2051" data-name="Compare">
              <div className="relative shrink-0 size-[24px]" data-node-id="I436:8149;305:2052" data-name="Duotone/ArrowsCounterClockwise">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneArrowsCounterClockwise} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I436:8149;305:2053">
                Compare
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I436:8149;305:2054" data-name="Customer Support">
              <div className="relative shrink-0 size-[24px]" data-node-id="I436:8149;305:2055" data-name="Regular/Headphones">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHeadphones} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I436:8149;305:2056">
                Customer Support
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I436:8149;305:2057" data-name="Need Help">
              <div className="relative shrink-0 size-[24px]" data-node-id="I436:8149;305:2058" data-name="Regular/Info">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularInfo} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#fa8232] text-[14px] whitespace-nowrap" data-node-id="I436:8149;305:2059">
                Need Help
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I436:8149;305:2060" data-name="Call Now">
            <div className="relative shrink-0 size-[28px]" data-node-id="I436:8149;305:2061" data-name="Regular/PhoneCall">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularPhoneCall} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] whitespace-nowrap" data-node-id="I436:8149;305:2062">
              +1-202-555-0104
            </p>
          </div>
          <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_-1px_0px_0px_#e4e7e9]" />
        </div>
      </div>
      <div className="bg-[#f2f4f5] h-[72px] relative shrink-0 w-[1920px]" data-node-id="436:8150" data-name="Breadcrumb">
        <div className="-translate-y-1/2 absolute content-stretch flex gap-[8px] items-center justify-center left-[300px] top-1/2" data-node-id="I436:8150;391:6763" data-name="Breadcumb">
          <div className="relative shrink-0 size-[20px]" data-node-id="I436:8150;391:6789" data-name="Regular/House">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHouse} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I436:8150;391:6770">
            Home
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I436:8150;391:6786" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I436:8150;391:6821">
            Pages
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I436:8150;391:6822" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I436:8150;391:6785">
            FAQs
          </p>
        </div>
      </div>
      <div className="content-stretch flex gap-[136px] items-start px-[300px] py-[72px] relative shrink-0" data-node-id="436:8572" data-name="FAQs">
        <div className="content-stretch flex flex-col gap-[40px] items-start relative shrink-0" data-node-id="436:8570" data-name="FAQs">
          <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[40px] relative shrink-0 text-[#191c1f] text-[32px] w-[760px]" data-node-id="436:8404">{`Frequently Asked Questions `}</p>
          <div className="h-[648px] relative shrink-0 w-[760px]" data-node-id="436:8503" data-name="Content">
            <div className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[36px] items-center justify-center left-0 overflow-clip px-[24px] py-[20px] rounded-[4px] top-0" data-node-id="436:8504" data-name="FAQs">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[656px]" data-node-id="I436:8504;436:8450">
                Suspendisse ultrices pharetra libero sed interdum.
              </p>
              <div className="relative shrink-0 size-[20px]" data-node-id="I436:8504;436:8451" data-name="Duotone/Plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotonePlus} />
              </div>
            </div>
            <div className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[36px] items-center justify-center left-0 overflow-clip px-[24px] py-[20px] rounded-[4px] top-[416px]" data-node-id="436:8510" data-name="FAQs">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[656px]" data-node-id="I436:8510;436:8450">{`Quisque quis nunc quis urna tempor lobortis vel non orci. `}</p>
              <div className="relative shrink-0 size-[20px]" data-node-id="I436:8510;436:8451" data-name="Duotone/Plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotonePlus} />
              </div>
            </div>
            <div className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[36px] items-center justify-center left-0 overflow-clip px-[24px] py-[20px] rounded-[4px] top-[500px]" data-node-id="436:8516" data-name="FAQs">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[656px]" data-node-id="I436:8516;436:8450">
                Donec rutrum ultrices ante nec malesuada. In accumsan eget nisi a rhoncus.
              </p>
              <div className="relative shrink-0 size-[20px]" data-node-id="I436:8516;436:8451" data-name="Duotone/Plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotonePlus} />
              </div>
            </div>
            <div className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[36px] items-center justify-center left-0 overflow-clip px-[24px] py-[20px] rounded-[4px] top-[584px]" data-node-id="436:8528" data-name="FAQs">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[656px]" data-node-id="I436:8528;436:8450">
                Nulla sed sapien maximus, faucibus massa vitae.
              </p>
              <div className="relative shrink-0 size-[20px]" data-node-id="I436:8528;436:8451" data-name="Duotone/Plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotonePlus} />
              </div>
            </div>
            <FaQs className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch drop-shadow-[0px_8px_20px_rgba(0,0,0,0.12)] flex flex-col gap-[24px] items-center justify-center left-0 pb-[24px] rounded-[4px] top-[84px]" status="Active" />
          </div>
        </div>
        <div className="bg-[#fbf4ce] content-stretch flex flex-col gap-[24px] items-start p-[32px] relative rounded-[4px] shrink-0" data-node-id="436:8569" data-name="Supports">
          <div className="[word-break:break-word] content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="436:8549" data-name="Heading">
            <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[360px]" data-node-id="436:8547">
              Don’t find your answer, Ask for support.
            </p>
            <p className="font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[360px]" data-node-id="436:8548">
              Interdum et malesuada fames ac ante ipsum primis in faucibus. Sed molestie accumsan dui, non iaculis primis in faucibu raesent eget sem purus.
            </p>
          </div>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="436:8560" data-name="From">
            <div className="bg-white border border-[#f7e99e] border-solid h-[44px] relative rounded-[2px] shrink-0 w-[360px]" data-node-id="436:8552" data-name="Input Field">
              <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#77878f] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I436:8552;389:2251">
                Email address
              </p>
            </div>
            <div className="bg-white border border-[#f7e99e] border-solid h-[44px] relative rounded-[2px] shrink-0 w-[360px]" data-node-id="436:8556" data-name="Input Field">
              <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#77878f] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I436:8556;389:2251">
                Subject
              </p>
            </div>
            <div className="bg-white border border-[#f7e99e] border-solid h-[88px] relative rounded-[2px] shrink-0 w-[360px]" data-node-id="436:8558" data-name="Input Field">
              <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#77878f] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I436:8558;389:2251">
                Message (Optional)
              </p>
            </div>
          </div>
          <div className="bg-[#fa8232] content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="436:8561" data-name="Button">
            <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[14px] text-white tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I436:8561;289:762">
              Send message
            </p>
            <div className="relative shrink-0 size-[20px]" data-node-id="I436:8561;289:763" data-name="Regular/ArrowRight">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight} />
            </div>
          </div>
        </div>
      </div>
      <div className="h-[472px] relative shrink-0 w-[1920px]" data-node-id="436:8161" data-name="Footer">
        <div className="absolute bg-[#191c1f] content-stretch flex gap-[24px] inset-[0_0_14.41%_0] items-start px-[300px] py-[72px]" data-node-id="I436:8161;385:2280" data-name="Footer">
          <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="I436:8161;385:2281" data-name="Clicon eCommerce">
            <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I436:8161;385:2378" data-name="Logo">
              <div className="relative shrink-0 size-[48px]" data-node-id="I436:8161;385:2378;305:1698" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[40px] relative shrink-0 text-[32px] text-white tracking-[-0.64px] whitespace-nowrap" data-node-id="I436:8161;385:2378;305:1690">
                CLICON
              </p>
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I436:8161;385:2287" data-name="Contact Info">
              <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I436:8161;385:2288" data-name="Phone Number">
                <p className="font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[312px]" data-node-id="I436:8161;385:2289">
                  Customer Supports:
                </p>
                <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[18px] text-white w-[312px]" data-node-id="I436:8161;385:2290">
                  (629) 555-0129
                </p>
              </div>
              <p className="font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#adb7bc] text-[16px] w-[248px]" data-node-id="I436:8161;385:2291">
                4517 Washington Ave. Manchester, Kentucky 39495
              </p>
              <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white w-[312px]" data-node-id="I436:8161;385:2292">
                info@kinbo.com
              </p>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I436:8161;385:2293" data-name="Top Category">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I436:8161;385:2294">
              Top Category
            </p>
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I436:8161;389:2319" data-name="Item">
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2317" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I436:8161;389:2317;389:2302">{`Computer & Laptop`}</p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2320" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I436:8161;389:2320;389:2302">
                  SmartPhone
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2322" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I436:8161;389:2322;389:2302">
                  Headphone
                </p>
              </div>
              <div className="content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2324" data-name="Footer Links">
                <div className="h-0 relative shrink-0 w-[24px]" data-node-id="I436:8161;389:2324;389:2312" data-name="Devider">
                  <div className="absolute inset-[-2px_0_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgDevider} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2324;389:2313">
                  Accessories
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2326" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I436:8161;389:2326;389:2302">{`Camera & Photo`}</p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2328" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I436:8161;389:2328;389:2302">{`TV & Homes`}</p>
              </div>
              <div className="bg-[#191c1f] content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2375" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#ebc80c] text-[14px] whitespace-nowrap" data-node-id="I436:8161;389:2375;312:1520">
                  Browse All Product
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="I436:8161;389:2375;312:1526" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight1} />
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I436:8161;389:2351" data-name="Quick Links">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I436:8161;389:2352">
              Quick links
            </p>
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I436:8161;389:2353" data-name="Item">
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2354" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I436:8161;389:2354;389:2302">
                  Shop Product
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2355" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I436:8161;389:2355;389:2302">
                  Shoping Cart
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2356" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I436:8161;389:2356;389:2302">
                  Wishlist
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2381" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I436:8161;389:2381;389:2302">
                  Compare
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2357" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I436:8161;389:2357;389:2302">
                  Track Order
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2358" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I436:8161;389:2358;389:2302">
                  Customer Help
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I436:8161;389:2359" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I436:8161;389:2359;389:2302">
                  About Us
                </p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="I436:8161;389:2580" data-name="Quick Links">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I436:8161;389:2581">
              Download APp
            </p>
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I436:8161;385:2320" data-name="Links">
              <div className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" data-node-id="I436:8161;389:2559" data-name="Mobile App">
                <div className="overflow-clip relative shrink-0 size-[32px]" data-node-id="I436:8161;389:2559;389:2470" data-name="Icon=google-play 1">
                  <div className="absolute inset-[2.08%_5.69%_-2.08%_4.17%]" data-node-id="I436:8161;389:2559;389:2471" data-name="Group">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
                  </div>
                </div>
                <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start not-italic relative shrink-0 text-white" data-node-id="I436:8161;389:2559;389:2473" data-name="Info">
                  <p className="font-['Inter:Regular'] font-normal leading-[13px] relative shrink-0 text-[11px] w-[88px]" data-node-id="I436:8161;389:2559;389:2474">
                    Get it now
                  </p>
                  <p className="font-['Inter:Semi_Bold'] font-semibold leading-[20px] relative shrink-0 text-[14px] w-[88px]" data-node-id="I436:8161;389:2559;389:2475">
                    Google Play
                  </p>
                </div>
              </div>
              <div className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" data-node-id="I436:8161;389:2566" data-name="Mobile App">
                <div className="overflow-clip relative shrink-0 size-[32px]" data-node-id="I436:8161;389:2566;389:2477" data-name="Apple---Negative 1">
                  <div className="absolute contents inset-[0_7.44%_0_8.33%]" data-node-id="I436:8161;389:2566;389:2478" data-name="Group">
                    <div className="absolute inset-[0_7.44%_0_8.33%]" data-node-id="I436:8161;389:2566;389:2479" data-name="Group">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup1} />
                    </div>
                  </div>
                </div>
                <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start not-italic relative shrink-0 text-white" data-node-id="I436:8161;389:2566;389:2481" data-name="Info">
                  <p className="font-['Inter:Regular'] font-normal leading-[13px] relative shrink-0 text-[11px] w-[88px]" data-node-id="I436:8161;389:2566;389:2482">
                    Get it now
                  </p>
                  <p className="font-['Inter:Semi_Bold'] font-semibold leading-[20px] relative shrink-0 text-[14px] w-[88px]" data-node-id="I436:8161;389:2566;389:2483">
                    App Store
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="I436:8161;389:2419" data-name="Popular Tag">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[312px]" data-node-id="I436:8161;389:2420">
              Popular Tag
            </p>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I436:8161;389:2649" data-name="Tag">
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I436:8161;389:2617" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I436:8161;389:2399" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2399;389:2389">
                    Game
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I436:8161;389:2615" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2615;389:2389">
                    iPhone
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I436:8161;389:2618" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2618;389:2389">
                    TV
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I436:8161;389:2620" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2620;389:2389">
                    Asus Laptops
                  </p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I436:8161;389:2622" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I436:8161;389:2623" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2623;389:2389">{`Macbook `}</p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I436:8161;389:2624" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2624;389:2389">
                    SSD
                  </p>
                </div>
                <div className="bg-[#303639] border border-solid border-white content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I436:8161;389:2625" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2625;389:2391">{`Graphics Card `}</p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I436:8161;389:2631" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I436:8161;389:2632" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2632;389:2389">{`Power Bank `}</p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I436:8161;389:2633" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2633;389:2389">
                    Smart TV
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I436:8161;389:2634" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2634;389:2389">
                    Speaker
                  </p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I436:8161;389:2640" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I436:8161;389:2642" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2642;389:2389">
                    Tablet
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I436:8161;389:2643" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2643;389:2389">
                    Microwave
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I436:8161;389:2656" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I436:8161;389:2656;389:2389">
                    Samsung
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute content-stretch flex inset-[85.59%_0_0_0] items-start px-[300px] py-[24px]" data-node-id="I436:8161;385:2375" data-name="Copyright">
          <div aria-hidden className="absolute bg-[#191c1f] inset-0 pointer-events-none" />
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[1320px]" data-node-id="I436:8161;385:2377">
            Kinbo - eCommerce Template © 2021. Design by Templatecookie
          </p>
          <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_1px_0px_0px_#303639]" />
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

These styles are contained in the design: Gray/00: #FFFFFF, Secondary/700: #1B6392, Primary/500: #FA8232, Gray/500: #77878F, Gray/900: #191C1F, Gray/50: #F2F4F5, Gray/600: #5F6C72, Body/Small/600: Font(family: "Public Sans", style: SemiBold, size: 14, weight: 600, lineHeight: 20, letterSpacing: 0), Secondary/500: #2DA5F3, Heading/01: Font(family: "Public Sans", style: SemiBold, size: 32, weight: 600, lineHeight: 40, letterSpacing: 0), Body/Large/500: Font(family: "Public Sans", style: Medium, size: 18, weight: 500, lineHeight: 24, letterSpacing: 0), Gray/100: #E4E7E9, Body/Large/600: Font(family: "Public Sans", style: SemiBold, size: 18, weight: 600, lineHeight: 24, letterSpacing: 0), Gray/700: #475156, Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Dropdown Shadow: Effect(type: DROP_SHADOW, color: #0000001F, offset: (0, 8), radius: 40, spread: 0), Warning/200: #F7E99E, Heading/07: Font(family: "Public Sans", style: Bold, size: 14, weight: 700, lineHeight: 48, letterSpacing: 1.2000000476837158), Warning/100: #FBF4CE, Gray/300: #ADB7BC, Gray/400: #929FA5, Warning/500: #EBC80C, Gray/800: #303639.
