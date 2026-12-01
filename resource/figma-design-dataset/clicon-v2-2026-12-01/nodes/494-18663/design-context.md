const assetPathPrefix = "./assets/context";
const imgGroup = `${assetPathPrefix}/fab8c.svg`;
const imgGroup1 = `${assetPathPrefix}/8443f.svg`;
const imgTypeRadioStatusActive = `${assetPathPrefix}/ab2e2.svg`;
const imgRegularCaretDown = `${assetPathPrefix}/a45cd.svg`;
const imgRegularMagnifyingGlass = `${assetPathPrefix}/d10dc.svg`;
const imgIcon = `${assetPathPrefix}/0ebdb.svg`;
const imgIcon1 = `${assetPathPrefix}/9a958.svg`;
const imgRegularCaretDown1 = `${assetPathPrefix}/80581.svg`;
const imgUnsplashQhnutBbnzOc = `${assetPathPrefix}/7dbb5.png`;
const imgImages = `${assetPathPrefix}/914e8.png`;
const imgUnsplash2EjcsulRwC8 = `${assetPathPrefix}/f3f21.png`;
const imgUnsplashRN1YEv8KE = `${assetPathPrefix}/986bb.png`;
const imgImage = `${assetPathPrefix}/f8103.png`;
const imgUnsplashASgX9DgqEng = `${assetPathPrefix}/b8d2f.png`;
const imgUnsplash8YE39SQu3CI = `${assetPathPrefix}/71dc3.png`;
const imgUnsplashXT1OIyEucOu = `${assetPathPrefix}/1dc21.png`;
const imgUnsplashQZqrxmvAFzo = `${assetPathPrefix}/82c6b.png`;
const imgUnsplashZnUhehb16Gu = `${assetPathPrefix}/51e33.png`;
const imgUnsplashDXn4Dy55YXw = `${assetPathPrefix}/98488.png`;
const imgUnsplashZbMuMeRIdfA = `${assetPathPrefix}/a565c.png`;
const imgUnsplashF4LBjJ8ApXu = `${assetPathPrefix}/73abe.png`;
const imgEllipse8 = `${assetPathPrefix}/438a6.png`;
const imgEllipse9 = `${assetPathPrefix}/a31ec.png`;
const imgEllipse10 = `${assetPathPrefix}/82dea.png`;
const imgEllipse11 = `${assetPathPrefix}/4c246.png`;
const imgEllipse12 = `${assetPathPrefix}/fdfa3.png`;
const imgTwitter = `${assetPathPrefix}/6e59f.svg`;
const imgFacebook = `${assetPathPrefix}/549c2.svg`;
const imgPinterest = `${assetPathPrefix}/6703a.svg`;
const imgReddit = `${assetPathPrefix}/58ef9.svg`;
const imgYoutube = `${assetPathPrefix}/a156c.svg`;
const imgInstagram = `${assetPathPrefix}/17bbd.svg`;
const imgLine1 = `${assetPathPrefix}/eb923.svg`;
const imgShoppingCartSimple = `${assetPathPrefix}/a5f45.svg`;
const imgHeart = `${assetPathPrefix}/bbc7f.svg`;
const imgRegularUser = `${assetPathPrefix}/a08bf.svg`;
const imgRegularMapPinLine = `${assetPathPrefix}/7eb02.svg`;
const imgDuotoneArrowsCounterClockwise = `${assetPathPrefix}/662fe.svg`;
const imgRegularHeadphones = `${assetPathPrefix}/aacb6.svg`;
const imgRegularInfo = `${assetPathPrefix}/cf7f0.svg`;
const imgRegularPhoneCall = `${assetPathPrefix}/817a9.svg`;
const imgRegularHouse = `${assetPathPrefix}/18a24.svg`;
const imgRegularCaretRight = `${assetPathPrefix}/85d37.svg`;
const imgRegularStack = `${assetPathPrefix}/aaf56.svg`;
const imgRegularUserCircle = `${assetPathPrefix}/4b299.svg`;
const imgRegularCalendarBlank = `${assetPathPrefix}/e28dc.svg`;
const imgRegularChatCircleDots = `${assetPathPrefix}/50f99.svg`;
const imgWhatsapp1 = `${assetPathPrefix}/6f3a7.svg`;
const imgEmployersLogo = `${assetPathPrefix}/c584b.svg`;
const imgEmployersLogo1 = `${assetPathPrefix}/1e186.svg`;
const imgLinkedin1 = `${assetPathPrefix}/98520.svg`;
const imgPinterest11 = `${assetPathPrefix}/3c55f.svg`;
const imgLink = `${assetPathPrefix}/d768f.svg`;
const imgDoubleQuotesR1 = `${assetPathPrefix}/43058.svg`;
const imgRegularMagnifyingGlass1 = `${assetPathPrefix}/a0d06.svg`;
const imgLine32 = `${assetPathPrefix}/9e63e.svg`;
const imgDuotoneArrowsClockwise = `${assetPathPrefix}/45ffb.svg`;
const imgDevider = `${assetPathPrefix}/2f979.svg`;
const imgRegularArrowRight = `${assetPathPrefix}/f5548.svg`;

type MobileAppProps = {
  className?: string;
  darkMode?: "True";
  status?: "False";
  type?: "Goolge Play" | "App Store";
};

function MobileApp({ className, darkMode = "True", status = "False", type = "Goolge Play" }: MobileAppProps) {
  const isTrueAndFalseAndAppStore = darkMode === "True" && status === "False" && type === "App Store";
  const isTrueAndFalseAndGoolgePlay = darkMode === "True" && status === "False" && type === "Goolge Play";
  return (
    <div className={className || "bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px]"} id={isTrueAndFalseAndAppStore ? "node-389_2531" : "node-389_2536"}>
      {isTrueAndFalseAndGoolgePlay && (
        <>
          <div className="overflow-clip relative shrink-0 size-[32px]" data-node-id="389:2470" data-name="Icon=google-play 1">
            <div className="absolute inset-[2.08%_5.69%_-2.08%_4.17%]" data-node-id="389:2471" data-name="Group">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup} />
            </div>
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start not-italic relative shrink-0 text-white" data-node-id="389:2473" data-name="Info">
            <p className="font-['Inter:Regular'] font-normal leading-[13px] relative shrink-0 text-[11px] w-[88px]" data-node-id="389:2474">
              Get it now
            </p>
            <p className="font-['Inter:Semi_Bold'] font-semibold leading-[20px] relative shrink-0 text-[14px] w-[88px]" data-node-id="389:2475">
              Google Play
            </p>
          </div>
        </>
      )}
      {isTrueAndFalseAndAppStore && (
        <>
          <div className="overflow-clip relative shrink-0 size-[32px]" data-node-id="389:2477" data-name="Apple---Negative 1">
            <div className="absolute contents inset-[0_7.44%_0_8.33%]" data-node-id="389:2478" data-name="Group">
              <div className="absolute inset-[0_7.44%_0_8.33%]" data-node-id="389:2479" data-name="Group">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup1} />
              </div>
            </div>
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start not-italic relative shrink-0 text-white" data-node-id="389:2481" data-name="Info">
            <p className="font-['Inter:Regular'] font-normal leading-[13px] relative shrink-0 text-[11px] w-[88px]" data-node-id="389:2482">
              Get it now
            </p>
            <p className="font-['Inter:Semi_Bold'] font-semibold leading-[20px] relative shrink-0 text-[14px] w-[88px]" data-node-id="389:2483">
              App Store
            </p>
          </div>
        </>
      )}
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

type CategoryProps = {
  className?: string;
  property1?: "Normal";
};

function Category({ className, property1 = "Normal" }: CategoryProps) {
  return (
    <div className={className || "h-[48px] relative w-[154px]"} data-node-id="391:3709">
      <div className="absolute bg-[#f2f4f5] content-stretch flex gap-[8px] items-center justify-center left-0 px-[24px] py-[14px] rounded-[2px] top-0" data-node-id="391:3397" data-name="Button">
        <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="391:3398">
          All Category
        </p>
        <div className="relative shrink-0 size-[16px]" data-node-id="391:3399" data-name="Regular/CaretDown">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown} />
        </div>
      </div>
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

type MultiCurrencyDropdownProps = {
  className?: string;
  status?: "False";
};

function MultiCurrencyDropdown({ className, status = "False" }: MultiCurrencyDropdownProps) {
  return (
    <div className={className || "h-[20px] relative w-[47px]"} data-node-id="391:3307">
      <div className="absolute content-stretch flex gap-[6px] inset-0 items-center justify-center" data-node-id="391:3259" data-name="Dropdown">
        <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="391:3260">
          USD
        </p>
        <div className="relative shrink-0 size-[12px]" data-node-id="391:3261" data-name="Regular/CaretDown">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown1} />
        </div>
      </div>
    </div>
  );
}

type MultiLanguageDrodpwonProps = {
  className?: string;
  open?: "False";
};

function MultiLanguageDrodpwon({ className, open = "False" }: MultiLanguageDrodpwonProps) {
  return (
    <div className={className || "h-[20px] relative w-[44px]"} data-node-id="391:3034">
      <div className="absolute content-stretch flex gap-[6px] inset-0 items-center justify-center" data-node-id="391:2945" data-name="Dropdown">
        <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="391:2946">
          Eng
        </p>
        <div className="relative shrink-0 size-[12px]" data-node-id="391:2947" data-name="Regular/CaretDown">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown1} />
        </div>
      </div>
    </div>
  );
}

export default function Component26BlogDetail() {
  return (
    <div className="bg-white content-stretch flex flex-col items-start relative size-full" data-node-id="494:18663" data-name="26_Blog Detail">
      <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="494:18664" data-name="Navigation">
        <div className="content-stretch flex items-center justify-between px-[300px] py-[12px] relative shrink-0 w-[1920px]" data-node-id="I494:18664;305:2007" data-name="Top Nav">
          <div aria-hidden className="absolute bg-[#1b6392] inset-0 pointer-events-none" />
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18664;305:2009">{`Welcome to Clicon online eCommerce store. `}</p>
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I494:18664;389:2810" data-name="Left Content">
            <div className="content-stretch flex gap-[12px] items-center justify-center relative shrink-0" data-node-id="I494:18664;305:2017" data-name="Follow us">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18664;305:2018">
                Follow us:
              </p>
              <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="I494:18664;305:2019" data-name="Social Icon">
                <div className="relative shrink-0 size-[16px]" data-node-id="I494:18664;305:2020" data-name="Twitter">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTwitter} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I494:18664;305:2022" data-name="Facebook">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFacebook} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I494:18664;305:2025" data-name="Pinterest">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPinterest} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I494:18664;305:2027" data-name="Reddit">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgReddit} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I494:18664;305:2030" data-name="Youtube">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgYoutube} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I494:18664;305:2033" data-name="Instagram">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgInstagram} />
                </div>
              </div>
            </div>
            <div className="flex h-[28px] items-center justify-center relative shrink-0 w-0" data-node-id="I494:18664;305:2010">
              <div className="flex-none rotate-90">
                <div className="h-0 relative w-[28px]">
                  <div className="absolute inset-[-1px_0_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgLine1} />
                  </div>
                </div>
              </div>
            </div>
            <MultiLanguageDrodpwon className="h-[20px] relative shrink-0 w-[44px]" />
            <MultiCurrencyDropdown className="h-[20px] relative shrink-0 w-[47px]" />
          </div>
          <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_-1px_0px_0px_rgba(255,255,255,0.16)]" />
        </div>
        <div className="bg-[#1b6392] content-stretch flex items-center justify-between px-[300px] py-[20px] relative shrink-0 w-[1920px]" data-node-id="I494:18664;305:2036" data-name="Middle Nav">
          <Logo className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" state="White" />
          <div className="bg-white content-stretch drop-shadow-[0px_8px_16px_rgba(0,0,0,0.08)] flex gap-[8px] items-start px-[20px] py-[14px] relative rounded-[2px] shrink-0" data-node-id="I494:18664;305:2038">
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[578px]" data-node-id="I494:18664;305:2039">
              Search for anything...
            </p>
            <RegularMagnifyingGlass className="relative shrink-0 size-[20px]" />
          </div>
          <div className="content-stretch flex gap-[24px] items-center relative shrink-0" data-node-id="I494:18664;305:2041" data-name="Icons">
            <div className="relative shrink-0 size-[32px]" data-node-id="I494:18664;305:2042" data-name="ShoppingCartSimple">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgShoppingCartSimple} />
            </div>
            <div className="relative shrink-0 size-[32px]" data-node-id="I494:18664;305:2043" data-name="Heart">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart} />
            </div>
            <div className="relative shrink-0 size-[32px]" data-node-id="I494:18664;305:2044" data-name="Regular/User">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUser} />
            </div>
          </div>
        </div>
        <div className="bg-white content-stretch flex items-center justify-between px-[300px] py-[16px] relative shrink-0 w-[1920px]" data-node-id="I494:18664;305:2045" data-name="Bottom Nav">
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I494:18664;305:2046" data-name="Left Side">
            <Category className="h-[48px] relative shrink-0 w-[154px]" />
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I494:18664;305:2048" data-name="Track Order">
              <div className="relative shrink-0 size-[24px]" data-node-id="I494:18664;305:2049" data-name="Regular/MapPinLine">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMapPinLine} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I494:18664;305:2050">
                Track Order
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I494:18664;305:2051" data-name="Compare">
              <div className="relative shrink-0 size-[24px]" data-node-id="I494:18664;305:2052" data-name="Duotone/ArrowsCounterClockwise">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneArrowsCounterClockwise} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I494:18664;305:2053">
                Compare
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I494:18664;305:2054" data-name="Customer Support">
              <div className="relative shrink-0 size-[24px]" data-node-id="I494:18664;305:2055" data-name="Regular/Headphones">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHeadphones} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I494:18664;305:2056">
                Customer Support
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I494:18664;305:2057" data-name="Need Help">
              <div className="relative shrink-0 size-[24px]" data-node-id="I494:18664;305:2058" data-name="Regular/Info">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularInfo} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I494:18664;305:2059">
                Need Help
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I494:18664;305:2060" data-name="Call Now">
            <div className="relative shrink-0 size-[28px]" data-node-id="I494:18664;305:2061" data-name="Regular/PhoneCall">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularPhoneCall} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] whitespace-nowrap" data-node-id="I494:18664;305:2062">
              +1-202-555-0104
            </p>
          </div>
        </div>
      </div>
      <div className="bg-[#f2f4f5] h-[72px] relative shrink-0 w-[1920px]" data-node-id="494:18665" data-name="Breadcrumb">
        <div className="-translate-y-1/2 absolute content-stretch flex gap-[8px] items-center justify-center left-[300px] top-1/2" data-node-id="I494:18665;391:6763" data-name="Breadcumb">
          <div className="relative shrink-0 size-[20px]" data-node-id="I494:18665;391:6789" data-name="Regular/House">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHouse} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I494:18665;391:6770">
            Home
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I494:18665;391:6786" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I494:18665;391:6775">
            Pages
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I494:18665;391:6792" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I494:18665;391:6780">
            Blog
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I494:18665;391:6795" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I494:18665;391:6785">
            Blog Detail
          </p>
        </div>
      </div>
      <div className="content-stretch flex flex-col gap-[48px] items-start px-[300px] py-[72px] relative shrink-0" data-node-id="494:20427">
        <div className="h-[740px] relative rounded-[3px] shrink-0 w-[1320px]" data-node-id="494:19653" data-name="unsplash:qhnutBbnzOc">
          <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[3px] size-full" src={imgUnsplashQhnutBbnzOc} />
        </div>
        <div className="content-stretch flex gap-[48px] items-start relative shrink-0" data-node-id="494:20026">
          <div className="content-stretch flex flex-col gap-[32px] items-start relative shrink-0" data-node-id="494:19893">
            <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="494:19891" data-name="Heading">
              <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="494:19892" data-name="Content">
                <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="494:19848" data-name="Fun • Fact">
                  <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="494:19849" data-name="User">
                    <div className="relative shrink-0 size-[24px]" data-node-id="494:19850" data-name="Regular/Stack">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStack} />
                    </div>
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="494:19851">
                      Electronics
                    </p>
                  </div>
                  <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="494:19872" data-name="User">
                    <div className="relative shrink-0 size-[24px]" data-node-id="494:19873" data-name="Regular/UserCircle">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUserCircle} />
                    </div>
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="494:19874">
                      Marvin McKinney
                    </p>
                  </div>
                  <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="494:19852" data-name="Date">
                    <div className="relative shrink-0 size-[24px]" data-node-id="494:19853" data-name="Regular/CalendarBlank">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCalendarBlank} />
                    </div>
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="494:19854">
                      8 Sep, 2020
                    </p>
                  </div>
                  <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="494:19855" data-name="Chat">
                    <div className="relative shrink-0 size-[24px]" data-node-id="494:19856" data-name="Regular/ChatCircleDots">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularChatCircleDots} />
                    </div>
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="494:19857">
                      738
                    </p>
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[40px] relative shrink-0 text-[#191c1f] text-[32px] w-[872px]" data-node-id="494:19784">
                  How artist collective Meow Wolf’s website complements their immersive venues
                </p>
              </div>
              <div className="content-stretch flex items-center justify-between relative shrink-0 w-[860px]" data-node-id="494:19785" data-name="Avatar">
                <div className="content-stretch flex gap-[12px] items-center relative shrink-0" data-node-id="494:19786" data-name="Avatar">
                  <div className="relative shrink-0 size-[40px]" data-node-id="494:19787" data-name="Images">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" height="40" src={imgImages} width="40" />
                  </div>
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] whitespace-nowrap" data-node-id="494:19788">
                    Cameron Williamson
                  </p>
                </div>
                <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:19789" data-name="Share Links">
                  <div className="bg-[#25d366] content-stretch flex items-start p-[12px] relative rounded-[36px] shrink-0" data-node-id="494:19790" data-name="Social Media">
                    <div className="relative shrink-0 size-[16px]" data-node-id="I494:19790;158:2734" data-name="whatsapp 1">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgWhatsapp1} />
                    </div>
                  </div>
                  <div className="bg-[#3b5998] content-stretch flex items-start p-[12px] relative rounded-[36px] shrink-0" data-node-id="494:19791" data-name="Social Media">
                    <div className="relative shrink-0 size-[16px]" data-node-id="I494:19791;158:2737" data-name="Employers Logo">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEmployersLogo} />
                    </div>
                  </div>
                  <div className="bg-[#1da1f2] content-stretch flex items-start p-[12px] relative rounded-[36px] shrink-0" data-node-id="494:19792" data-name="Social Media">
                    <div className="relative shrink-0 size-[16px]" data-node-id="I494:19792;158:2731" data-name="Employers Logo">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEmployersLogo1} />
                    </div>
                  </div>
                  <div className="bg-[#0077b5] content-stretch flex items-start p-[12px] relative rounded-[36px] shrink-0" data-node-id="494:19793" data-name="Social Media">
                    <div className="relative shrink-0 size-[16px]" data-node-id="I494:19793;158:2719" data-name="linkedin 1">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinkedin1} />
                    </div>
                  </div>
                  <div className="bg-[#cb2027] content-stretch flex items-start p-[12px] relative rounded-[36px] shrink-0" data-node-id="494:19794" data-name="Social Media">
                    <div className="relative shrink-0 size-[16px]" data-node-id="494:19795" data-name="pinterest (1) 1">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPinterest11} />
                    </div>
                  </div>
                  <div className="bg-[#77878f] content-stretch flex items-start p-[10px] relative rounded-[36px] shrink-0" data-node-id="494:19797" data-name="Social Media">
                    <div className="relative shrink-0 size-[20px]" data-node-id="494:19798" data-name="Link">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLink} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#475156] text-[16px] w-[872px]" data-node-id="494:19810">{`Sed a laoreet erat, in vehicula erat. Vivamus a viverra ipsum, ut interdum tellus. Donec quis ex quis metus sodales facilisis ut nec ex. Ut commodo lacus vel odio venenatis, sit amet lacinia lacus cursus. Ut sodales laoreet dapibus. Sed aliquam nisl odio, sed blandit erat placerat sed. Mauris eleifend, magna in convallis congue, orci est fermentum leo, at tincidunt massa ligula semper dolor. Nunc tristique enim in risus tristique rutrum eget ac eros. `}</p>
            <div className="content-stretch flex gap-[24px] items-start p-[40px] relative shrink-0" data-node-id="494:19890">
              <div aria-hidden className="absolute bg-[#fff3eb] inset-0 pointer-events-none" />
              <div className="flex items-center justify-center relative shrink-0" data-node-id="494:19883">
                <div className="flex-none rotate-180">
                  <div className="overflow-clip relative size-[56px]" data-name="double-quotes-r 1">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDoubleQuotesR1} />
                  </div>
                </div>
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[28px] relative shrink-0 text-[#191c1f] text-[20px] w-[712px]" data-node-id="494:19815">
                Vintage meets vogue is the only way to describe this serif typeface. Neue World encompasses the mode high-fashion aesthetic of the 1960s with a commercial take.
              </p>
              <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_4px_0px_0px_0px_#fa8232]" />
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col font-['Public_Sans:Regular'] font-normal gap-[16px] items-start leading-[24px] relative shrink-0 text-[#475156] text-[16px]" data-node-id="494:19895">
              <p className="relative shrink-0 w-[872px]" data-node-id="494:19816">
                Mauris fermentum faucibus risus a efficitur. Morbi sit amet arcu turpis. Ut nisl velit, mattis at augue vel, molestie egestas justo. Aliquam elementum nibh neque, eu ornare nunc feugiat sed. Aliquam erat volutpat. Praesent vitae orci blandit, semper felis ac, interdum lacus.
              </p>
              <p className="relative shrink-0 w-[872px]" data-node-id="494:19818">{`Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed iaculis nunc urna, id lobortis elit dapibus et. Etiam ultricies leo justo, nec vehicula augue auctor et. Sed finibus volutpat dui. Nunc vitae urna dictum tellus luctus tincidunt quis feugiat dolor. Aliquam malesuada tristique urna, quis ornare diam venenatis quis. Nunc ligula lectus, posuere sit amet ultrices ut, porttitor efficitur mauris. Aliquam bibendum vitae turpis sed molestie. Donec massa lorem, semper vel pellentesque ut, ultrices in enim. Sed fringilla, mi porttitor sodales vehicula, felis enim gravida nisi, at mollis ante leo et ligula. Quisque non aliquam eros, in aliquet tellus. Mauris ullamcorper quam erat, vehicula rhoncus velit interdum eget. `}</p>
            </div>
            <div className="content-stretch flex gap-[24px] items-start relative shrink-0" data-node-id="494:19889" data-name="Images">
              <div className="relative shrink-0 size-[424px]" data-node-id="494:19817" data-name="unsplash:2EJCSULRwC8">
                <div aria-hidden className="absolute inset-0 pointer-events-none">
                  <div className="absolute bg-[#c4c4c4] inset-0" />
                  <img alt="" className="absolute max-w-none object-cover size-full" src={imgUnsplash2EjcsulRwC8} />
                </div>
              </div>
              <div className="relative shrink-0 size-[424px]" data-node-id="494:19888" data-name="unsplash:rN1y-_EV8kE">
                <div aria-hidden className="absolute inset-0 pointer-events-none">
                  <div className="absolute bg-[#c4c4c4] inset-0" />
                  <img alt="" className="absolute max-w-none object-cover size-full" src={imgUnsplashRN1YEv8KE} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#475156] text-[16px] w-[872px]" data-node-id="494:19887">
              Proin pulvinar quam at aliquet sagittis. Quisque laoreet luctus bibendum. Aenean in dignissim orci. Suspendisse at augue eget neque dictum vestibulum eu ac orci. Integer imperdiet lectus nec urna mollis euismod. Proin et risus nulla. Cras at diam in risus feugiat accumsan. Nulla sit amet blandit mi, a convallis mauris. Quisque lacus dolor, cursus ac quam ac, tempus ultrices sem. Ut porttitor.
            </p>
          </div>
          <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="494:20025" data-name="Filter">
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-start p-[24px] relative rounded-[4px] shrink-0" data-node-id="494:19988" data-name="Category">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] uppercase w-[352px]" data-node-id="494:19989">
                Search
              </p>
              <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[8px] items-center justify-center px-[16px] py-[12px] relative rounded-[2px] shrink-0" data-node-id="494:20019" data-name="Search">
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[292px]" data-node-id="494:20020">
                  Search...
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="494:20021" data-name="Regular/MagnifyingGlass">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMagnifyingGlass1} />
                </div>
              </div>
            </div>
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[16px] items-start p-[24px] relative rounded-[4px] shrink-0" data-node-id="494:19897" data-name="Category">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] uppercase w-[352px]" data-node-id="494:19898">
                Category
              </p>
              <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="494:19899" data-name="Radio">
                <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:19900" data-name="Category">
                  <FromElements className="relative shrink-0 size-[20px]" status="Active" />
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[324px]" data-node-id="494:19902">
                    All
                  </p>
                </div>
                <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:19903" data-name="Category">
                  <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:19905">
                    Electronics Devices
                  </p>
                </div>
                <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:19906" data-name="Category">
                  <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:19908">{`Computer & Laptop`}</p>
                </div>
                <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:19909" data-name="Category">
                  <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:19911">
                    Computer Accessories
                  </p>
                </div>
                <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:19912" data-name="Category">
                  <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:19914">
                    SmartPhone
                  </p>
                </div>
                <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:19915" data-name="Category">
                  <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:19917">
                    Headphone
                  </p>
                </div>
                <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:19918" data-name="Category">
                  <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:19920">
                    Mobile Accessories
                  </p>
                </div>
                <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:19921" data-name="Category">
                  <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:19923">
                    Gaming Console
                  </p>
                </div>
                <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:19924" data-name="Category">
                  <FromElements className="bg-white border border-[#c9cfd2] border-solid relative rounded-[100px] shrink-0 size-[20px]" />
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[324px]" data-node-id="494:19926">{`Camera & Photo`}</p>
                </div>
              </div>
            </div>
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-start overflow-clip p-[24px] relative rounded-[6px] shrink-0" data-node-id="494:19927" data-name="Blog">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] uppercase w-[352px]" data-node-id="494:19928">
                Latest Blog
              </p>
              <div className="content-stretch flex gap-[16px] items-center justify-center relative shrink-0" data-node-id="494:19929" data-name="News">
                <div className="h-[80px] relative rounded-[2px] shrink-0 w-[104px]" data-node-id="494:19930" data-name="Image">
                  <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgImage} />
                </div>
                <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start leading-[20px] relative shrink-0 text-[14px]" data-node-id="494:19931" data-name="Content">
                  <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f] w-[232px]" data-node-id="494:19932">{`Curabitur pulvinar aliquam lectus, non blandit erat mattis vitae. `}</p>
                  <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f] w-[232px]" data-node-id="494:19933">
                    28 Nov, 2015
                  </p>
                </div>
              </div>
              <div className="content-stretch flex gap-[16px] items-center justify-center relative shrink-0" data-node-id="494:19934" data-name="News">
                <div className="h-[80px] relative rounded-[2px] shrink-0 w-[104px]" data-node-id="494:19935" data-name="Image">
                  <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgImage} />
                </div>
                <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start leading-[20px] relative shrink-0 text-[14px]" data-node-id="494:19936" data-name="Content">
                  <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f] w-[232px]" data-node-id="494:19937">{`Curabitur pulvinar aliquam lectus, non blandit erat mattis vitae. `}</p>
                  <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f] w-[232px]" data-node-id="494:19938">
                    28 Nov, 2015
                  </p>
                </div>
              </div>
              <div className="content-stretch flex gap-[16px] items-center justify-center relative shrink-0" data-node-id="494:19939" data-name="News">
                <div className="h-[80px] relative rounded-[2px] shrink-0 w-[104px]" data-node-id="494:19940" data-name="Image">
                  <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgImage} />
                </div>
                <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start leading-[20px] relative shrink-0 text-[14px]" data-node-id="494:19941" data-name="Content">
                  <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f] w-[232px]" data-node-id="494:19942">{`Curabitur pulvinar aliquam lectus, non blandit erat mattis vitae. `}</p>
                  <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f] w-[232px]" data-node-id="494:19943">
                    28 Nov, 2015
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-start overflow-clip p-[24px] relative rounded-[6px] shrink-0" data-node-id="494:19944" data-name="Blog">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] uppercase w-[352px]" data-node-id="494:19945">
                Gallery
              </p>
              <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="494:19946">
                <div className="content-stretch flex items-center justify-between relative shrink-0 w-[352px]" data-node-id="494:19947">
                  <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:19948" data-name="unsplash:aSgX9DgqEng">
                    <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashASgX9DgqEng} />
                  </div>
                  <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:19949" data-name="unsplash:8yE39sQU3cI">
                    <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplash8YE39SQu3CI} />
                  </div>
                  <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:19950" data-name="unsplash:xT1oIYEucOU">
                    <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashXT1OIyEucOu} />
                  </div>
                  <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:19951" data-name="unsplash:QZqrxmvAFzo">
                    <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashQZqrxmvAFzo} />
                  </div>
                </div>
                <div className="content-stretch flex items-center justify-between relative shrink-0 w-[352px]" data-node-id="494:19952">
                  <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:19953" data-name="unsplash:znUHEHB16GU">
                    <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashZnUhehb16Gu} />
                  </div>
                  <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:19954" data-name="unsplash:dXn4Dy55YXw">
                    <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashDXn4Dy55YXw} />
                  </div>
                  <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:19955" data-name="unsplash:zbMuMeRIdfA">
                    <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashZbMuMeRIdfA} />
                  </div>
                  <div className="relative rounded-[2px] shrink-0 size-[80px]" data-node-id="494:19956" data-name="unsplash:F4lBjJ8ApXU">
                    <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgUnsplashF4LBjJ8ApXu} />
                  </div>
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="494:19957">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] uppercase w-[400px]" data-node-id="494:19958">
                Popular Tag
              </p>
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="494:19959" data-name="Tag">
                <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:19960" data-name="Row">
                  <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:19961" data-name="Tag">
                    <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:19961;389:2385">
                      Game
                    </p>
                  </div>
                  <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:19962" data-name="Tag">
                    <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:19962;389:2385">
                      iPhone
                    </p>
                  </div>
                  <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:19963" data-name="Tag">
                    <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:19963;389:2385">
                      TV
                    </p>
                  </div>
                  <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:19964" data-name="Tag">
                    <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:19964;389:2385">
                      Asus Laptops
                    </p>
                  </div>
                </div>
                <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:19965" data-name="Row">
                  <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:19966" data-name="Tag">
                    <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:19966;389:2385">{`Macbook `}</p>
                  </div>
                  <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:19967" data-name="Tag">
                    <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:19967;389:2385">
                      SSD
                    </p>
                  </div>
                  <div className="bg-[#fff3eb] border border-[#fa8232] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:19968" data-name="Tag">
                    <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#fa8232] text-[14px] whitespace-nowrap" data-node-id="I494:19968;389:2387">{`Graphics Card `}</p>
                  </div>
                  <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:19969" data-name="Tag">
                    <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:19969;389:2385">
                      Speaker
                    </p>
                  </div>
                </div>
                <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="494:19970" data-name="Row">
                  <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:19971" data-name="Tag">
                    <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:19971;389:2385">
                      Tablet
                    </p>
                  </div>
                  <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:19972" data-name="Tag">
                    <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:19972;389:2385">
                      Microwave
                    </p>
                  </div>
                  <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:19973" data-name="Tag">
                    <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:19973;389:2385">
                      Samsung
                    </p>
                  </div>
                  <div className="border border-[#e4e7e9] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="494:19974" data-name="Tag">
                    <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I494:19974;389:2385">{`Power Bank `}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="494:20395">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[28px] relative shrink-0 text-[#191c1f] text-[20px] w-[872px]" data-node-id="494:20210">
            Leave a Commends
          </p>
          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="494:20391">
            <div className="col-1 content-stretch flex flex-col gap-[8px] items-start ml-0 mt-0 relative row-1 w-[428px]" data-node-id="494:20379" data-name="Secondary Email">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="494:20380">
                Full Name
              </p>
              <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="494:20381" data-name="Input Field" />
            </div>
            <div className="col-1 content-stretch flex flex-col gap-[8px] items-start ml-0 mt-[88px] relative row-1 w-[872px]" data-node-id="494:20387" data-name="Secondary Email">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="494:20388">
                Descripi
              </p>
              <div className="bg-white border border-[#e4e7e9] border-solid h-[124px] relative rounded-[2px] shrink-0 w-full" data-node-id="494:20389" data-name="Input Field">
                <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#77878f] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I494:20389;389:2251">
                  What’s your thought about this blog...
                </p>
              </div>
            </div>
            <div className="col-1 content-stretch flex flex-col gap-[8px] items-start ml-[444px] mt-0 relative row-1 w-[428px]" data-node-id="494:20383" data-name="Secondary Email">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="494:20384">
                Email Address
              </p>
              <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="494:20385" data-name="Input Field" />
            </div>
          </div>
          <div className="bg-[#fa8232] content-stretch flex items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="494:20392" data-name="Button">
            <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[14px] text-white tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:20392;289:752">
              post Commends
            </p>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="494:20222">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[28px] relative shrink-0 text-[#191c1f] text-[20px] whitespace-nowrap" data-node-id="494:20223">
            Commends
          </p>
          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="494:20224" data-name="Commends">
            <div className="[word-break:break-word] col-1 content-stretch flex gap-[6px] items-start leading-[20px] ml-[52px] mt-0 relative row-1 text-[14px] whitespace-nowrap" data-node-id="494:20225">
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f]" data-node-id="494:20226">
                Annette Black
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f]" data-node-id="494:20396">
                •
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f]" data-node-id="494:20227">
                26 Apr, 2021
              </p>
            </div>
            <p className="[word-break:break-word] col-1 font-['Public_Sans:Regular'] font-normal leading-[20px] ml-[52px] mt-[26px] relative row-1 text-[#475156] text-[14px] w-[794px]" data-node-id="494:20228">
              In a nisi commodo, porttitor ligula consequat, tincidunt dui. Nulla volutpat, metus eu aliquam malesuada, elit libero venenatis urna, consequat maximus arcu diam non diam.
            </p>
            <div className="col-1 ml-0 mt-0 relative row-1 size-[40px]" data-node-id="494:20229">
              <img alt="" className="absolute block inset-0 max-w-none size-full" height="40" src={imgEllipse8} width="40" />
            </div>
          </div>
          <div className="h-0 relative shrink-0 w-[844px]" data-node-id="494:20230">
            <div className="absolute inset-[-1px_0_0_0]">
              <img alt="" className="block max-w-none size-full" src={imgLine32} />
            </div>
          </div>
          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="494:20231" data-name="Commends">
            <div className="[word-break:break-word] col-1 content-stretch flex gap-[6px] items-start leading-[20px] ml-[52px] mt-0 relative row-1 text-[14px] whitespace-nowrap" data-node-id="494:20232">
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f]" data-node-id="494:20233">
                Devon Lane
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f]" data-node-id="494:20397">
                •
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f]" data-node-id="494:20234">
                24 Apr, 2021
              </p>
            </div>
            <p className="[word-break:break-word] col-1 font-['Public_Sans:Regular'] font-normal leading-[20px] ml-[52px] mt-[26px] relative row-1 text-[#475156] text-[14px] w-[794px]" data-node-id="494:20235">
              Quisque eget tortor lobortis, facilisis metus eu, elementum est. Nunc sit amet erat quis ex convallis suscipit. Nam hendrerit, velit ut aliquam euismod, nibh tortor rutrum nisi, ac sodales nunc eros porta nisi. Sed scelerisque, est eget aliquam venenatis, est sem tempor eros.
            </p>
            <div className="col-1 ml-0 mt-0 relative row-1 size-[40px]" data-node-id="494:20236">
              <img alt="" className="absolute block inset-0 max-w-none size-full" height="40" src={imgEllipse9} width="40" />
            </div>
          </div>
          <div className="h-0 relative shrink-0 w-[844px]" data-node-id="494:20237">
            <div className="absolute inset-[-1px_0_0_0]">
              <img alt="" className="block max-w-none size-full" src={imgLine32} />
            </div>
          </div>
          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="494:20238" data-name="Commends">
            <div className="[word-break:break-word] col-1 content-stretch flex gap-[6px] items-start leading-[20px] ml-[52px] mt-0 relative row-1 text-[14px] whitespace-nowrap" data-node-id="494:20239">
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f]" data-node-id="494:20240">
                Jacob Jones
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f]" data-node-id="494:20398">
                •
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f]" data-node-id="494:20241">
                20 Apr, 2021
              </p>
            </div>
            <p className="[word-break:break-word] col-1 font-['Public_Sans:Regular'] font-normal leading-[20px] ml-[52px] mt-[26px] relative row-1 text-[#475156] text-[14px] w-[794px]" data-node-id="494:20242">
              Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae.
            </p>
            <div className="col-1 ml-0 mt-0 relative row-1 size-[40px]" data-node-id="494:20243">
              <img alt="" className="absolute block inset-0 max-w-none size-full" height="40" src={imgEllipse10} width="40" />
            </div>
          </div>
          <div className="h-0 relative shrink-0 w-[844px]" data-node-id="494:20244">
            <div className="absolute inset-[-1px_0_0_0]">
              <img alt="" className="block max-w-none size-full" src={imgLine32} />
            </div>
          </div>
          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="494:20245" data-name="Commends">
            <div className="[word-break:break-word] col-1 content-stretch flex gap-[6px] items-start leading-[20px] ml-[52px] mt-0 relative row-1 text-[14px] whitespace-nowrap" data-node-id="494:20246">
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f]" data-node-id="494:20247">
                Jane Cooper
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f]" data-node-id="494:20399">
                •
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f]" data-node-id="494:20248">
                18 Apr, 2021
              </p>
            </div>
            <p className="[word-break:break-word] col-1 font-['Public_Sans:Regular'] font-normal leading-[20px] ml-[52px] mt-[26px] relative row-1 text-[#475156] text-[14px] w-[794px]" data-node-id="494:20249">
              Pellentesque feugiat, nibh vel vehicula pretium, nibh nibh bibendum elit, a volutpat arcu dui nec orci. Aenean dui odio, ullamcorper quis turpis ac, volutpat imperdiet ex.
            </p>
            <div className="col-1 ml-0 mt-0 relative row-1 size-[40px]" data-node-id="494:20250">
              <img alt="" className="absolute block inset-0 max-w-none size-full" height="40" src={imgEllipse11} width="40" />
            </div>
          </div>
          <div className="h-0 relative shrink-0 w-[844px]" data-node-id="494:20251">
            <div className="absolute inset-[-1px_0_0_0]">
              <img alt="" className="block max-w-none size-full" src={imgLine32} />
            </div>
          </div>
          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="494:20252" data-name="Commends">
            <div className="[word-break:break-word] col-1 content-stretch flex gap-[6px] items-start leading-[20px] ml-[52px] mt-0 relative row-1 text-[14px] whitespace-nowrap" data-node-id="494:20253">
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f]" data-node-id="494:20254">
                Darrell Steward
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f]" data-node-id="494:20400">
                •
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#77878f]" data-node-id="494:20255">
                7 Apr, 2021
              </p>
            </div>
            <p className="[word-break:break-word] col-1 font-['Public_Sans:Regular'] font-normal leading-[20px] ml-[52px] mt-[26px] relative row-1 text-[#475156] text-[14px] w-[794px]" data-node-id="494:20256">{`Nulla molestie interdum ultricies. `}</p>
            <div className="col-1 ml-0 mt-0 relative row-1 size-[40px]" data-node-id="494:20257">
              <img alt="" className="absolute block inset-0 max-w-none size-full" height="40" src={imgEllipse12} width="40" />
            </div>
          </div>
          <div className="border-2 border-[#ffe7d6] border-solid content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="494:20403" data-name="Button">
            <div className="relative shrink-0 size-[20px]" data-node-id="I494:20403;289:917" data-name="Regular/Circle">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneArrowsClockwise} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[#fa8232] text-[14px] tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:20403;289:918">
              Load More
            </p>
          </div>
        </div>
      </div>
      <div className="h-[472px] relative shrink-0 w-[1920px]" data-node-id="494:18768" data-name="Footer">
        <div className="absolute bg-[#191c1f] content-stretch flex gap-[24px] inset-[0_0_14.41%_0] items-start px-[300px] py-[72px]" data-node-id="I494:18768;385:2280" data-name="Footer">
          <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="I494:18768;385:2281" data-name="Clicon eCommerce">
            <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I494:18768;385:2378" data-name="Logo">
              <div className="relative shrink-0 size-[48px]" data-node-id="I494:18768;385:2378;305:1698" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[40px] relative shrink-0 text-[32px] text-white tracking-[-0.64px] whitespace-nowrap" data-node-id="I494:18768;385:2378;305:1690">
                CLICON
              </p>
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:18768;385:2287" data-name="Contact Info">
              <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I494:18768;385:2288" data-name="Phone Number">
                <p className="font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[312px]" data-node-id="I494:18768;385:2289">
                  Customer Supports:
                </p>
                <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[18px] text-white w-[312px]" data-node-id="I494:18768;385:2290">
                  (629) 555-0129
                </p>
              </div>
              <p className="font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#adb7bc] text-[16px] w-[248px]" data-node-id="I494:18768;385:2291">
                4517 Washington Ave. Manchester, Kentucky 39495
              </p>
              <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white w-[312px]" data-node-id="I494:18768;385:2292">
                info@kinbo.com
              </p>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:18768;385:2293" data-name="Top Category">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I494:18768;385:2294">
              Top Category
            </p>
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I494:18768;389:2319" data-name="Item">
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2317" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:18768;389:2317;389:2302">{`Computer & Laptop`}</p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2320" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:18768;389:2320;389:2302">
                  SmartPhone
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2322" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:18768;389:2322;389:2302">
                  Headphone
                </p>
              </div>
              <div className="content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2324" data-name="Footer Links">
                <div className="h-0 relative shrink-0 w-[24px]" data-node-id="I494:18768;389:2324;389:2312" data-name="Devider">
                  <div className="absolute inset-[-2px_0_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgDevider} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2324;389:2313">
                  Accessories
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2326" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:18768;389:2326;389:2302">{`Camera & Photo`}</p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2328" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:18768;389:2328;389:2302">{`TV & Homes`}</p>
              </div>
              <div className="bg-[#191c1f] content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2375" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#ebc80c] text-[14px] whitespace-nowrap" data-node-id="I494:18768;389:2375;312:1520">
                  Browse All Product
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="I494:18768;389:2375;312:1526" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight} />
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:18768;389:2351" data-name="Quick Links">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I494:18768;389:2352">
              Quick links
            </p>
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I494:18768;389:2353" data-name="Item">
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2354" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:18768;389:2354;389:2302">
                  Shop Product
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2355" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:18768;389:2355;389:2302">
                  Shoping Cart
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2356" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:18768;389:2356;389:2302">
                  Wishlist
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2381" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:18768;389:2381;389:2302">
                  Compare
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2357" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:18768;389:2357;389:2302">
                  Track Order
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2358" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:18768;389:2358;389:2302">
                  Customer Help
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:18768;389:2359" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:18768;389:2359;389:2302">
                  About Us
                </p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="I494:18768;389:2580" data-name="Quick Links">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I494:18768;389:2581">
              Download APp
            </p>
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:18768;385:2320" data-name="Links">
              <MobileApp className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" />
              <MobileApp className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" type="App Store" />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="I494:18768;389:2419" data-name="Popular Tag">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[312px]" data-node-id="I494:18768;389:2420">
              Popular Tag
            </p>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I494:18768;389:2649" data-name="Tag">
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I494:18768;389:2617" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:18768;389:2399" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2399;389:2389">
                    Game
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:18768;389:2615" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2615;389:2389">
                    iPhone
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:18768;389:2618" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2618;389:2389">
                    TV
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:18768;389:2620" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2620;389:2389">
                    Asus Laptops
                  </p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I494:18768;389:2622" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:18768;389:2623" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2623;389:2389">{`Macbook `}</p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:18768;389:2624" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2624;389:2389">
                    SSD
                  </p>
                </div>
                <div className="bg-[#303639] border border-solid border-white content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:18768;389:2625" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2625;389:2391">{`Graphics Card `}</p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I494:18768;389:2631" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:18768;389:2632" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2632;389:2389">{`Power Bank `}</p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:18768;389:2633" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2633;389:2389">
                    Smart TV
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:18768;389:2634" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2634;389:2389">
                    Speaker
                  </p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I494:18768;389:2640" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:18768;389:2642" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2642;389:2389">
                    Tablet
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:18768;389:2643" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2643;389:2389">
                    Microwave
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:18768;389:2656" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:18768;389:2656;389:2389">
                    Samsung
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute content-stretch flex inset-[85.59%_0_0_0] items-start px-[300px] py-[24px]" data-node-id="I494:18768;385:2375" data-name="Copyright">
          <div aria-hidden className="absolute bg-[#191c1f] inset-0 pointer-events-none" />
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[1320px]" data-node-id="I494:18768;385:2377">
            Kinbo - eCommerce Template © 2021. Design by Templatecookie
          </p>
          <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_1px_0px_0px_#303639]" />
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

These styles are contained in the design: Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/00: #FFFFFF, Secondary/700: #1B6392, Primary/500: #FA8232, Gray/500: #77878F, Gray/900: #191C1F, Body/Tiny/600: Font(family: "Public Sans", style: SemiBold, size: 12, weight: 600, lineHeight: 16, letterSpacing: 0), Body/Small/500: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Gray/50: #F2F4F5, Gray/600: #5F6C72, Body/Large/400: Font(family: "Public Sans", style: Regular, size: 18, weight: 400, lineHeight: 24, letterSpacing: 0), Secondary/500: #2DA5F3, Gray/700: #475156, Heading/01: Font(family: "Public Sans", style: SemiBold, size: 32, weight: 600, lineHeight: 40, letterSpacing: 0), Body/Medium/500: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Grayscale/White: #FFFFFF, Body/Medium/400: Font(family: "Public Sans", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0), Body/XL/400: Font(family: "Public Sans", style: Regular, size: 20, weight: 400, lineHeight: 28, letterSpacing: 0), Primary/50: #FFF3EB, Label/02: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Gray/100: #E4E7E9, Gray/200: #C9CFD2, Body/XL/500: Font(family: "Public Sans", style: Medium, size: 20, weight: 500, lineHeight: 28, letterSpacing: 0), Heading/07: Font(family: "Public Sans", style: Bold, size: 14, weight: 700, lineHeight: 48, letterSpacing: 1.2000000476837158), Primary/100: #FFE7D6, Body/Large/500: Font(family: "Public Sans", style: Medium, size: 18, weight: 500, lineHeight: 24, letterSpacing: 0), Gray/300: #ADB7BC, Gray/400: #929FA5, Warning/500: #EBC80C, Gray/800: #303639.

Images and SVGs will be stored as constants, e.g. const image = `<asset file name>`, where assetPathPrefix is declared once at the top of the code and every asset URL interpolates it. These constants will be used in the code as the source for the image, ex: <img src={image} />. Image assets are stored on a remote server for 7 days and can be fetched using the provided URLs until they expire.
