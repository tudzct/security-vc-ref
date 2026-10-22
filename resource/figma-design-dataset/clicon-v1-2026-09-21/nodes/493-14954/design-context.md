const assetPathPrefix = "./assets/context";
const imgGroup = `${assetPathPrefix}/fab8c.svg`;
const imgGroup1 = `${assetPathPrefix}/8443f.svg`;
const imgRegularCaretDown = `${assetPathPrefix}/a45cd.svg`;
const imgRegularMagnifyingGlass = `${assetPathPrefix}/d10dc.svg`;
const imgIcon = `${assetPathPrefix}/0ebdb.svg`;
const imgIcon1 = `${assetPathPrefix}/9a958.svg`;
const imgRegularCaretDown1 = `${assetPathPrefix}/80581.svg`;
const imgImage = `${assetPathPrefix}/d27b6.png`;
const imgImage1 = `${assetPathPrefix}/dfc34.png`;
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
const imgDevider = `${assetPathPrefix}/2f979.svg`;
const imgRegularArrowRight = `${assetPathPrefix}/f5548.svg`;
const imgRegularXCircle = `${assetPathPrefix}/ec3d9.svg`;
const imgDuotoneMinus = `${assetPathPrefix}/d6464.svg`;
const imgDuotonePlus = `${assetPathPrefix}/c7a10.svg`;
const imgRegularXCircle1 = `${assetPathPrefix}/7cb76.svg`;
const imgDuotoneMinus1 = `${assetPathPrefix}/15611.svg`;
const imgLine25 = `${assetPathPrefix}/55d9c.svg`;
const imgRegularArrowLeft = `${assetPathPrefix}/85b5c.svg`;
const imgLine26 = `${assetPathPrefix}/a4b5f.svg`;
const imgRegularArrowRight1 = `${assetPathPrefix}/61646.svg`;

type InputFieldProps = {
  className?: string;
  property1?: "Normal";
};

function InputField({ className, property1 = "Normal" }: InputFieldProps) {
  return (
    <div className={className || "bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] w-[276px]"} data-node-id="389:2284">
      <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#77878f] text-[14px] top-[11px] whitespace-nowrap" data-node-id="389:2251">
        Email address
      </p>
    </div>
  );
}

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

export default function Component13ShoppingCard() {
  return (
    <div className="bg-white relative size-full" data-node-id="493:14954" data-name="13_Shopping Card">
      <div className="absolute content-stretch flex flex-col items-start left-0 top-0" data-node-id="493:14955" data-name="Navigation">
        <div className="content-stretch flex items-center justify-between px-[300px] py-[12px] relative shrink-0 w-[1920px]" data-node-id="I493:14955;305:2007" data-name="Top Nav">
          <div aria-hidden className="absolute bg-[#1b6392] inset-0 pointer-events-none" />
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14955;305:2009">{`Welcome to Clicon online eCommerce store. `}</p>
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I493:14955;389:2810" data-name="Left Content">
            <div className="content-stretch flex gap-[12px] items-center justify-center relative shrink-0" data-node-id="I493:14955;305:2017" data-name="Follow us">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14955;305:2018">
                Follow us:
              </p>
              <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="I493:14955;305:2019" data-name="Social Icon">
                <div className="relative shrink-0 size-[16px]" data-node-id="I493:14955;305:2020" data-name="Twitter">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTwitter} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I493:14955;305:2022" data-name="Facebook">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFacebook} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I493:14955;305:2025" data-name="Pinterest">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPinterest} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I493:14955;305:2027" data-name="Reddit">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgReddit} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I493:14955;305:2030" data-name="Youtube">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgYoutube} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I493:14955;305:2033" data-name="Instagram">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgInstagram} />
                </div>
              </div>
            </div>
            <div className="flex h-[28px] items-center justify-center relative shrink-0 w-0" data-node-id="I493:14955;305:2010">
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
        <div className="bg-[#1b6392] content-stretch flex items-center justify-between px-[300px] py-[20px] relative shrink-0 w-[1920px]" data-node-id="I493:14955;305:2036" data-name="Middle Nav">
          <Logo className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" state="White" />
          <div className="bg-white content-stretch drop-shadow-[0px_8px_16px_rgba(0,0,0,0.08)] flex gap-[8px] items-start px-[20px] py-[14px] relative rounded-[2px] shrink-0" data-node-id="I493:14955;305:2038">
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[578px]" data-node-id="I493:14955;305:2039">
              Search for anything...
            </p>
            <RegularMagnifyingGlass className="relative shrink-0 size-[20px]" />
          </div>
          <div className="content-stretch flex gap-[24px] items-center relative shrink-0" data-node-id="I493:14955;305:2041" data-name="Icons">
            <div className="relative shrink-0 size-[32px]" data-node-id="I493:14955;305:2042" data-name="ShoppingCartSimple">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgShoppingCartSimple} />
            </div>
            <div className="relative shrink-0 size-[32px]" data-node-id="I493:14955;305:2043" data-name="Heart">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart} />
            </div>
            <div className="relative shrink-0 size-[32px]" data-node-id="I493:14955;305:2044" data-name="Regular/User">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUser} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex items-center justify-between px-[300px] py-[16px] relative shrink-0 w-[1920px]" data-node-id="I493:14955;305:2045" data-name="Bottom Nav">
          <div aria-hidden className="absolute bg-white inset-0 pointer-events-none" />
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I493:14955;305:2046" data-name="Left Side">
            <Category className="h-[48px] relative shrink-0 w-[154px]" />
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I493:14955;305:2048" data-name="Track Order">
              <div className="relative shrink-0 size-[24px]" data-node-id="I493:14955;305:2049" data-name="Regular/MapPinLine">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMapPinLine} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I493:14955;305:2050">
                Track Order
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I493:14955;305:2051" data-name="Compare">
              <div className="relative shrink-0 size-[24px]" data-node-id="I493:14955;305:2052" data-name="Duotone/ArrowsCounterClockwise">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneArrowsCounterClockwise} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I493:14955;305:2053">
                Compare
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I493:14955;305:2054" data-name="Customer Support">
              <div className="relative shrink-0 size-[24px]" data-node-id="I493:14955;305:2055" data-name="Regular/Headphones">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHeadphones} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I493:14955;305:2056">
                Customer Support
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I493:14955;305:2057" data-name="Need Help">
              <div className="relative shrink-0 size-[24px]" data-node-id="I493:14955;305:2058" data-name="Regular/Info">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularInfo} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I493:14955;305:2059">
                Need Help
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I493:14955;305:2060" data-name="Call Now">
            <div className="relative shrink-0 size-[28px]" data-node-id="I493:14955;305:2061" data-name="Regular/PhoneCall">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularPhoneCall} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] whitespace-nowrap" data-node-id="I493:14955;305:2062">
              +1-202-555-0104
            </p>
          </div>
          <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_-1px_0px_0px_#e4e7e9]" />
        </div>
      </div>
      <div className="absolute bg-[#f2f4f5] h-[72px] left-0 top-[220px] w-[1920px]" data-node-id="493:14956" data-name="Breadcrumb">
        <div className="-translate-y-1/2 absolute content-stretch flex gap-[8px] items-center justify-center left-[300px] top-1/2" data-node-id="I493:14956;391:6763" data-name="Breadcumb">
          <div className="relative shrink-0 size-[20px]" data-node-id="I493:14956;391:6789" data-name="Regular/House">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHouse} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I493:14956;391:6770">
            Home
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I493:14956;391:6786" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I493:14956;391:6785">
            Shoping Card
          </p>
        </div>
      </div>
      <div className="absolute bottom-0 h-[472px] left-0 w-[1920px]" data-node-id="493:14957" data-name="Footer">
        <div className="absolute bg-[#191c1f] content-stretch flex gap-[24px] inset-[0_0_14.41%_0] items-start px-[300px] py-[72px]" data-node-id="I493:14957;385:2280" data-name="Footer">
          <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="I493:14957;385:2281" data-name="Clicon eCommerce">
            <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I493:14957;385:2378" data-name="Logo">
              <div className="relative shrink-0 size-[48px]" data-node-id="I493:14957;385:2378;305:1698" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[40px] relative shrink-0 text-[32px] text-white tracking-[-0.64px] whitespace-nowrap" data-node-id="I493:14957;385:2378;305:1690">
                CLICON
              </p>
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I493:14957;385:2287" data-name="Contact Info">
              <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I493:14957;385:2288" data-name="Phone Number">
                <p className="font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[312px]" data-node-id="I493:14957;385:2289">
                  Customer Supports:
                </p>
                <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[18px] text-white w-[312px]" data-node-id="I493:14957;385:2290">
                  (629) 555-0129
                </p>
              </div>
              <p className="font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#adb7bc] text-[16px] w-[248px]" data-node-id="I493:14957;385:2291">
                4517 Washington Ave. Manchester, Kentucky 39495
              </p>
              <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white w-[312px]" data-node-id="I493:14957;385:2292">
                info@kinbo.com
              </p>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I493:14957;385:2293" data-name="Top Category">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I493:14957;385:2294">
              Top Category
            </p>
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I493:14957;389:2319" data-name="Item">
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2317" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I493:14957;389:2317;389:2302">{`Computer & Laptop`}</p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2320" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I493:14957;389:2320;389:2302">
                  SmartPhone
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2322" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I493:14957;389:2322;389:2302">
                  Headphone
                </p>
              </div>
              <div className="content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2324" data-name="Footer Links">
                <div className="h-0 relative shrink-0 w-[24px]" data-node-id="I493:14957;389:2324;389:2312" data-name="Devider">
                  <div className="absolute inset-[-2px_0_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgDevider} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2324;389:2313">
                  Accessories
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2326" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I493:14957;389:2326;389:2302">{`Camera & Photo`}</p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2328" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I493:14957;389:2328;389:2302">{`TV & Homes`}</p>
              </div>
              <div className="bg-[#191c1f] content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2375" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#ebc80c] text-[14px] whitespace-nowrap" data-node-id="I493:14957;389:2375;312:1520">
                  Browse All Product
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="I493:14957;389:2375;312:1526" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight} />
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I493:14957;389:2351" data-name="Quick Links">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I493:14957;389:2352">
              Quick links
            </p>
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I493:14957;389:2353" data-name="Item">
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2354" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I493:14957;389:2354;389:2302">
                  Shop Product
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2355" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I493:14957;389:2355;389:2302">
                  Shoping Cart
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2356" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I493:14957;389:2356;389:2302">
                  Wishlist
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2381" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I493:14957;389:2381;389:2302">
                  Compare
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2357" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I493:14957;389:2357;389:2302">
                  Track Order
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2358" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I493:14957;389:2358;389:2302">
                  Customer Help
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I493:14957;389:2359" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I493:14957;389:2359;389:2302">
                  About Us
                </p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="I493:14957;389:2580" data-name="Quick Links">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I493:14957;389:2581">
              Download APp
            </p>
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I493:14957;385:2320" data-name="Links">
              <MobileApp className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" />
              <MobileApp className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" type="App Store" />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="I493:14957;389:2419" data-name="Popular Tag">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[312px]" data-node-id="I493:14957;389:2420">
              Popular Tag
            </p>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I493:14957;389:2649" data-name="Tag">
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I493:14957;389:2617" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I493:14957;389:2399" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2399;389:2389">
                    Game
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I493:14957;389:2615" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2615;389:2389">
                    iPhone
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I493:14957;389:2618" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2618;389:2389">
                    TV
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I493:14957;389:2620" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2620;389:2389">
                    Asus Laptops
                  </p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I493:14957;389:2622" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I493:14957;389:2623" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2623;389:2389">{`Macbook `}</p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I493:14957;389:2624" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2624;389:2389">
                    SSD
                  </p>
                </div>
                <div className="bg-[#303639] border border-solid border-white content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I493:14957;389:2625" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2625;389:2391">{`Graphics Card `}</p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I493:14957;389:2631" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I493:14957;389:2632" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2632;389:2389">{`Power Bank `}</p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I493:14957;389:2633" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2633;389:2389">
                    Smart TV
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I493:14957;389:2634" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2634;389:2389">
                    Speaker
                  </p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I493:14957;389:2640" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I493:14957;389:2642" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2642;389:2389">
                    Tablet
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I493:14957;389:2643" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2643;389:2389">
                    Microwave
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I493:14957;389:2656" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14957;389:2656;389:2389">
                    Samsung
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute content-stretch flex inset-[85.59%_0_0_0] items-start px-[300px] py-[24px]" data-node-id="I493:14957;385:2375" data-name="Copyright">
          <div aria-hidden className="absolute bg-[#191c1f] inset-0 pointer-events-none" />
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[1320px]" data-node-id="I493:14957;385:2377">
            Kinbo - eCommerce Template © 2021. Design by Templatecookie
          </p>
          <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_1px_0px_0px_#303639]" />
        </div>
      </div>
      <div className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col items-start left-[300px] rounded-[4px] top-[364px]" data-node-id="493:16555" data-name="Shoping Card">
        <div className="content-stretch flex items-start px-[24px] py-[20px] relative shrink-0" data-node-id="493:16550" data-name="Heading">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[824px]" data-node-id="493:16468">
            Shopping Card
          </p>
        </div>
        <div className="[word-break:break-word] bg-[#f2f4f5] border border-[#e4e7e9] border-solid content-stretch flex font-['Public_Sans:Medium'] font-medium gap-[24px] items-center leading-[1.5] px-[24px] py-[10px] relative shrink-0 text-[#475156] text-[12px] uppercase" data-node-id="493:16472" data-name="Sub-Heading">
          <p className="relative shrink-0 w-[380px]" data-node-id="493:16473">
            Products
          </p>
          <p className="relative shrink-0 w-[88px]" data-node-id="493:16475">
            Price
          </p>
          <p className="relative shrink-0 w-[172px]" data-node-id="493:16476">
            Quantity
          </p>
          <p className="relative shrink-0 w-[112px]" data-node-id="493:16477">
            Sub-Total
          </p>
        </div>
        <div className="content-stretch flex flex-col gap-[16px] items-start p-[24px] relative shrink-0" data-node-id="493:16549" data-name="Products">
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="493:16504" data-name="Product">
            <div className="content-stretch flex gap-[12px] items-center relative shrink-0" data-node-id="493:16501" data-name="Product">
              <div className="relative shrink-0 size-[24px]" data-node-id="493:16700" data-name="Regular/XCircle">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularXCircle} />
              </div>
              <div className="relative rounded-[2px] shrink-0 size-[72px]" data-node-id="493:16495" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgImage} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[260px]" data-node-id="493:16497">
                4K UHD LED Smart TV with Chromecast Built-in
              </p>
            </div>
            <div className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal h-[20px] leading-[20px] relative shrink-0 text-[14px] w-[88px] whitespace-nowrap" data-node-id="493:16802">
              <p className="[text-decoration-skip-ink:none] [text-underline-position:from-font] absolute decoration-from-font decoration-solid left-0 line-through text-[#929fa5] top-0" data-node-id="493:16803">
                $99
              </p>
              <p className="absolute left-[31px] text-[#475156] top-0" data-node-id="493:16804">
                $70
              </p>
            </div>
            <div className="content-stretch flex flex-col items-start pr-[24px] relative shrink-0" data-node-id="493:16520" data-name="Quantity">
              <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex items-center justify-between px-[20px] py-[12px] relative rounded-[3px] shrink-0 w-[148px]" data-node-id="493:16478" data-name="Button">
                <div className="relative shrink-0 size-[16px]" data-node-id="493:16479" data-name="Duotone/Minus">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneMinus} />
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#475156] text-[16px] whitespace-nowrap" data-node-id="493:16480">
                  01
                </p>
                <div className="relative shrink-0 size-[16px]" data-node-id="493:16481" data-name="Duotone/Plus">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotonePlus} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[112px]" data-node-id="493:16503">
              $70
            </p>
          </div>
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="493:16521" data-name="Product">
            <div className="content-stretch flex gap-[12px] items-center relative shrink-0" data-node-id="493:16522" data-name="Product">
              <div className="relative shrink-0 size-[24px]" data-node-id="493:16707" data-name="Regular/XCircle">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularXCircle1} />
              </div>
              <div className="relative rounded-[2px] shrink-0 size-[72px]" data-node-id="493:16523" data-name="Image">
                <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[2px] size-full" src={imgImage1} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[260px]" data-node-id="493:16524">
                Wired Over-Ear Gaming Headphones with USB
              </p>
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[88px]" data-node-id="493:16525">
              $250
            </p>
            <div className="content-stretch flex flex-col items-start pr-[24px] relative shrink-0" data-node-id="493:16526" data-name="Quantity">
              <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex items-center justify-between px-[20px] py-[12px] relative rounded-[3px] shrink-0 w-[148px]" data-node-id="493:16527" data-name="Button">
                <div className="relative shrink-0 size-[16px]" data-node-id="493:16528" data-name="Duotone/Minus">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneMinus1} />
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#475156] text-[16px] whitespace-nowrap" data-node-id="493:16529">
                  03
                </p>
                <div className="relative shrink-0 size-[16px]" data-node-id="493:16530" data-name="Duotone/Plus">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotonePlus} />
                </div>
              </div>
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[112px]" data-node-id="493:16531">
              $250
            </p>
          </div>
        </div>
        <div className="h-0 relative shrink-0 w-[872px]" data-node-id="493:16537">
          <div className="absolute inset-[-1px_0_0_0]">
            <img alt="" className="block max-w-none size-full" src={imgLine25} />
          </div>
        </div>
        <div className="content-stretch flex items-center justify-between p-[24px] relative shrink-0 w-[872px]" data-node-id="493:16545" data-name="Button">
          <div className="border-2 border-[#2da5f3] border-solid content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="493:16538" data-name="Button">
            <div className="relative shrink-0 size-[20px]" data-node-id="I493:16538;289:860" data-name="Regular/Circle">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowLeft} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[#2da5f3] text-[14px] tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I493:16538;289:861">
              Return to Shop
            </p>
          </div>
          <div className="border-2 border-[#2da5f3] border-solid content-stretch flex items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="493:16543" data-name="Button">
            <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[#2da5f3] text-[14px] tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I493:16543;289:814">
              Update cart
            </p>
          </div>
        </div>
      </div>
      <div className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col items-center justify-center left-[calc(66.67%-84px)] overflow-clip pb-[24px] rounded-[4px] top-[364px]" data-node-id="493:16634" data-name="Card Total">
        <div className="content-stretch flex items-start px-[24px] py-[20px] relative shrink-0" data-node-id="493:16557" data-name="Heading">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[376px]" data-node-id="493:16558">
            Card Totals
          </p>
        </div>
        <div className="content-stretch flex flex-col gap-[16px] items-start pb-[24px] relative shrink-0" data-node-id="493:16626" data-name="Total">
          <div className="[word-break:break-word] content-stretch flex flex-col gap-[12px] items-start leading-[20px] pb-[4px] relative shrink-0 text-[14px] whitespace-nowrap" data-node-id="493:16625" data-name="Content">
            <div className="content-stretch flex items-center justify-between relative shrink-0 w-[376px]" data-node-id="493:16608">
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#5f6c72]" data-node-id="493:16603">
                Sub-total
              </p>
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f]" data-node-id="493:16607">
                $320
              </p>
            </div>
            <div className="content-stretch flex items-center justify-between relative shrink-0 w-[376px]" data-node-id="493:16609">
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#5f6c72]" data-node-id="493:16610">
                Shipping
              </p>
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f]" data-node-id="493:16611">
                Free
              </p>
            </div>
            <div className="content-stretch flex items-center justify-between relative shrink-0 w-[376px]" data-node-id="493:16612">
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#5f6c72]" data-node-id="493:16613">
                Discount
              </p>
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f]" data-node-id="493:16614">
                $24
              </p>
            </div>
            <div className="content-stretch flex items-center justify-between relative shrink-0 w-[376px]" data-node-id="493:16615">
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#5f6c72]" data-node-id="493:16616">
                Tax
              </p>
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f]" data-node-id="493:16617">
                $61.99
              </p>
            </div>
          </div>
          <div className="h-0 relative shrink-0 w-[376px]" data-node-id="493:16621">
            <div className="absolute inset-[-1px_0_0_0]">
              <img alt="" className="block max-w-none size-full" src={imgLine26} />
            </div>
          </div>
          <div className="[word-break:break-word] content-stretch flex items-center justify-between leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] w-[376px] whitespace-nowrap" data-node-id="493:16622">
            <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0" data-node-id="493:16623">
              Total
            </p>
            <p className="font-['Public_Sans:SemiBold'] font-semibold relative shrink-0" data-node-id="493:16624">
              $357.99 USD
            </p>
          </div>
        </div>
        <div className="bg-[#fa8232] content-stretch flex gap-[12px] items-center justify-center px-[32px] relative rounded-[3px] shrink-0 w-[376px]" data-node-id="493:16627" data-name="Button">
          <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[56px] relative shrink-0 text-[16px] text-white tracking-[0.192px] uppercase whitespace-nowrap" data-node-id="I493:16627;285:748">
            Proceed to Checkout
          </p>
          <div className="relative shrink-0 size-[24px]" data-node-id="I493:16627;285:749" data-name="Regular/ArrowRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight1} />
          </div>
        </div>
      </div>
      <div className="absolute bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-center justify-center left-[calc(66.67%-84px)] overflow-clip rounded-[4px] top-[732px]" data-node-id="493:16655" data-name="Coupone Code">
        <div className="border border-[#e4e7e9] border-solid content-stretch flex items-start px-[24px] py-[20px] relative shrink-0" data-node-id="493:16656" data-name="Heading">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] w-[376px]" data-node-id="493:16657">
            Coupon Code
          </p>
        </div>
        <div className="content-stretch flex flex-col gap-[16px] items-start pb-[24px] relative shrink-0" data-node-id="493:16698" data-name="Apply Coupone">
          <InputField className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-[376px]" />
          <div className="bg-[#2da5f3] content-stretch flex items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="493:16695" data-name="Button">
            <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[14px] text-white tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I493:16695;289:754">
              Apply Coupon
            </p>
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

These styles are contained in the design: Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/00: #FFFFFF, Secondary/700: #1B6392, Primary/500: #FA8232, Gray/500: #77878F, Gray/900: #191C1F, Body/Tiny/600: Font(family: "Public Sans", style: SemiBold, size: 12, weight: 600, lineHeight: 16, letterSpacing: 0), Body/Small/500: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Gray/50: #F2F4F5, Gray/600: #5F6C72, Body/Large/400: Font(family: "Public Sans", style: Regular, size: 18, weight: 400, lineHeight: 24, letterSpacing: 0), Secondary/500: #2DA5F3, Body/Large/500: Font(family: "Public Sans", style: Medium, size: 18, weight: 500, lineHeight: 24, letterSpacing: 0), Gray/300: #ADB7BC, Body/Medium/400: Font(family: "Public Sans", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0), Body/Medium/500: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Label/02: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Gray/400: #929FA5, Warning/500: #EBC80C, Gray/800: #303639, Gray/700: #475156, Label/04: Font(family: "Public Sans", style: Medium, size: 12, weight: 500, lineHeight: 1.5, letterSpacing: 0), Gray/100: #E4E7E9, Danger/500: #EE5858, Heading/07: Font(family: "Public Sans", style: Bold, size: 14, weight: 700, lineHeight: 48, letterSpacing: 1.2000000476837158), Body/Medium/600: Font(family: "Public Sans", style: SemiBold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0), Heading/06: Font(family: "Public Sans", style: Bold, size: 16, weight: 700, lineHeight: 56, letterSpacing: 1.2000000476837158).

Images and SVGs will be stored as constants, e.g. const image = `<asset file name>`, where assetPathPrefix is declared once at the top of the code and every asset URL interpolates it. These constants will be used in the code as the source for the image, ex: <img src={image} />. Image assets are stored on a remote server for 7 days and can be fetched using the provided URLs until they expire.
