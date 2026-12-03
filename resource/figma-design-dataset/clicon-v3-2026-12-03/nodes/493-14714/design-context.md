## Figma reference code

```tsx
const imgGroup = `../../assets/312cb264d7f5dd30dfc81cd70ad383cb5d06288fd152b03f48fbd97d5b9ace79.svg`;
const imgGroup1 = `../../assets/5ca4d6c7a9573829db98e6a9aee7c93986b42549502dbbd9b3e059c6a357bcc3.svg`;
const imgRegularCaretDown = `../../assets/6a7d698625ced040c92fcb0178b5778cd8729b91c3767affa28700d8d27c4ea3.svg`;
const imgRegularMagnifyingGlass = `../../assets/a7c052acc4b46c43ad21a313a481f7c8ff7acf0e0acaa858aeec542577c5ffc4.svg`;
const imgIcon = `../../assets/5f841f3484d9930d7bb72f30bf99a6b4af2d11ffde746eb9afe687ef7d6afe07.svg`;
const imgIcon1 = `../../assets/44aa255ea010a1da876bba390bada667cfc90fea3ca6f57f2d8bcf7d9327d982.svg`;
const imgRegularCaretDown1 = `../../assets/4cce9c3fb333c8cdae524dc4459413cea32fe57981598a2d2aec8fbb025bfb68.svg`;
const imgImage = `../../assets/8de6fbb73ee3586ddce964464a7255a2803968ead3738a3f2b0aeb12097c6d51.png`;
const imgImage1 = `../../assets/5a2adca8170eae507b6c6fd1a0d21b8e350a21e63b972a6f6be5fde323bf2d22.png`;
const imgImage2 = `../../assets/b5ae93cc2cc078a410343104a44159848eb449da72df1682934ab25952cb42ea.png`;
const imgTwitter = `../../assets/1d770b77d90027041136083005a7b364afa98e62bffbc8f631720413d5966e2f.svg`;
const imgFacebook = `../../assets/73dbbbbb027b9d70aa9dba531f64e2a7c3bc8e47711cd1c2434883020e986fbb.svg`;
const imgPinterest = `../../assets/90587bd29fe39ecb5d4d27c61e64bb738af41b23815858262dbd0b3520575612.svg`;
const imgReddit = `../../assets/213e6a0f38c86ae16cc80261278b7434a36b4b1adb3493554a7e91935784f27e.svg`;
const imgYoutube = `../../assets/ca5671ffe88ee2d2ce800263c2cf02245965567e78b40f922df16e4f3a8e295a.svg`;
const imgInstagram = `../../assets/24eefc8e823c53921865f7b35ca951b143c44da2f562523bbd84021fbd3282c8.svg`;
const imgLine1 = `../../assets/ae5aa9edcf1cd4b5c91ae37b02ad0568e8aeddf2ef6db7f3ae8981a833a835d2.svg`;
const imgShoppingCartSimple = `../../assets/42f0a15fbd864f9cbbda6ccc3b4426d6bb4992be4024cf8bcda837c561089a75.svg`;
const imgVector = `../../assets/3e01739aeb83a39081c4139ccc8647d83b2cfe1d132f1d5eee7d7e612b820a87.svg`;
const imgVector1 = `../../assets/01c62f784cf66afd74992392b2bfc1a78f8ec8a343f784e29296281c1fe96417.svg`;
const imgHeart = `../../assets/490c9833363228071377b0979413fc851287ed6d5bdd19aa4bae421cbd284408.svg`;
const imgRegularUser = `../../assets/785afdecf71fb476b1db4ded1e03a802d5dcb7be773d94c7a581ff55632387dd.svg`;
const imgRegularMapPinLine = `../../assets/f830eaf74ceb1ae61c8b7e16923816f9552272f619b776f88daf393a76f9ab15.svg`;
const imgDuotoneArrowsCounterClockwise = `../../assets/a899bf75dbf86a4082ed651a417bf28251643159b628f69be7e85aaf0fd7b462.svg`;
const imgRegularHeadphones = `../../assets/cd65e314a74349d23586161783b6438125459f49855df7056935c5db398d45c6.svg`;
const imgRegularInfo = `../../assets/d0da5fd3a51bb2170ee61602bea9b8b69676ea70d21c3d0a5b5e1a2374fd5c5c.svg`;
const imgRegularPhoneCall = `../../assets/ca111b0f20f663b0e2fa2ac5b2994720c73e383c5666bf3c783f54919acd6dab.svg`;
const imgRegularHouse = `../../assets/4bee98d8bf080308de78143adcb09cd6fb693ec75d55c57e1269a1a3bfeec421.svg`;
const imgRegularCaretRight = `../../assets/9cea55359769e9cd317efd5b7fbb95cc06d2be2158bcd7d15a30534f525c2160.svg`;
const imgRegularXCircle = `../../assets/9b974d30a364907f808e579f80a526257fdda3ccb83b368b3c87231ed8ea3d7b.svg`;
const imgShoppingCartSimple1 = `../../assets/53224f5346c0934c8cbc23c3cb60e35e3533dc81447e82f22b890306cb522e17.svg`;
const imgHeart1 = `../../assets/dce547057408c02058a18b6878ebfd3bd5428ced1510b9d7f19eee8358f1768c.svg`;
const imgHeart2 = `../../assets/c2617f0ac2d13cad051779b897aa3cf94a2f685881758ceb89a793dfe6e64ec4.svg`;
const imgRegularStar = `../../assets/a3f9ff32bb18753461429afdd27efb1ffdb71c1b462f4ceb2c3a2f685b5d5a6b.svg`;
const imgLines = `../../assets/c1258060aef73e89f69f7a703e06cb80a85cf4d00b284df90d337be2e1ed4d92.svg`;
const imgDevider = `../../assets/33a20e443884ef5a70d758d84eb48c39e5322593fbf6af63ab6d4112d76c75b4.svg`;
const imgRegularArrowRight = `../../assets/3dc101ccc88cdfd466f0e7370d7cdffea066a33b1aa468d06206c8e484d641e5.svg`;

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

export default function Component11Compare() {
  return (
    <div className="bg-white content-stretch flex flex-col gap-[72px] items-center justify-center relative size-full" data-node-id="493:14714" data-name="11_Compare">
      <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="629:15792" data-name="Nav">
        <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="493:14715" data-name="Navigation">
          <div className="content-stretch flex items-center justify-between px-[300px] py-[12px] relative shrink-0 w-[1920px]" data-node-id="I493:14715;305:2007" data-name="Top Nav">
            <div aria-hidden className="absolute bg-[#1b6392] inset-0 pointer-events-none" />
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14715;305:2009">{`Welcome to Clicon online eCommerce store. `}</p>
            <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I493:14715;389:2810" data-name="Left Content">
              <div className="content-stretch flex gap-[12px] items-center justify-center relative shrink-0" data-node-id="I493:14715;305:2017" data-name="Follow us">
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I493:14715;305:2018">
                  Follow us:
                </p>
                <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="I493:14715;305:2019" data-name="Social Icon">
                  <div className="relative shrink-0 size-[16px]" data-node-id="I493:14715;305:2020" data-name="Twitter">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTwitter} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I493:14715;305:2022" data-name="Facebook">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFacebook} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I493:14715;305:2025" data-name="Pinterest">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPinterest} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I493:14715;305:2027" data-name="Reddit">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgReddit} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I493:14715;305:2030" data-name="Youtube">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgYoutube} />
                  </div>
                  <div className="relative shrink-0 size-[16px]" data-node-id="I493:14715;305:2033" data-name="Instagram">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgInstagram} />
                  </div>
                </div>
              </div>
              <div className="flex h-[28px] items-center justify-center relative shrink-0 w-0" data-node-id="I493:14715;305:2010">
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
          <div className="bg-[#1b6392] content-stretch flex items-center justify-between px-[300px] py-[20px] relative shrink-0 w-[1920px]" data-node-id="I493:14715;305:2036" data-name="Middle Nav">
            <Logo className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" state="White" />
            <div className="bg-white content-stretch drop-shadow-[0px_8px_16px_rgba(0,0,0,0.08)] flex gap-[8px] items-start px-[20px] py-[14px] relative rounded-[2px] shrink-0" data-node-id="I493:14715;305:2038">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[578px]" data-node-id="I493:14715;305:2039">
                Search for anything...
              </p>
              <RegularMagnifyingGlass className="relative shrink-0 size-[20px]" />
            </div>
            <div className="content-stretch flex gap-[24px] items-center relative shrink-0" data-node-id="I493:14715;305:2041" data-name="Icons">
              <div className="relative shrink-0 size-[32px]" data-node-id="I493:14715;305:2042" data-name="ShoppingCartSimple">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgShoppingCartSimple} />
                <div className="absolute bottom-[9.38%] left-1/4 right-[62.5%] top-[78.13%]" data-node-id="I493:14715;305:2042;316:1609" data-name="Vector">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector} />
                </div>
                <div className="absolute inset-[78.13%_21.88%_9.38%_65.63%]" data-node-id="I493:14715;305:2042;316:1610" data-name="Vector">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector} />
                </div>
                <div className="absolute inset-[12.5%_13.4%_31.25%_3.13%]" data-node-id="I493:14715;305:2042;316:1611" data-name="Vector">
                  <div className="absolute inset-[-5.56%_-3.74%]">
                    <img alt="" className="block max-w-none size-full" src={imgVector1} />
                  </div>
                </div>
                <div className="absolute bg-white border-[#1b6392] border-[1.5px] border-solid content-stretch flex flex-col items-start py-[2px] right-[-4px] rounded-[100px] top-[-4px]" data-node-id="I493:14715;305:2042;316:1612">
                  <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[#1b6392] text-[12px] text-center w-[20px]" data-node-id="I493:14715;305:2042;316:1613">
                    2
                  </p>
                </div>
              </div>
              <div className="relative shrink-0 size-[32px]" data-node-id="I493:14715;305:2043" data-name="Heart">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart} />
              </div>
              <div className="relative shrink-0 size-[32px]" data-node-id="I493:14715;305:2044" data-name="Regular/User">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUser} />
              </div>
            </div>
          </div>
          <div className="content-stretch flex items-center justify-between px-[300px] py-[16px] relative shrink-0 w-[1920px]" data-node-id="I493:14715;305:2045" data-name="Bottom Nav">
            <div aria-hidden className="absolute bg-white inset-0 pointer-events-none" />
            <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I493:14715;305:2046" data-name="Left Side">
              <Category className="h-[48px] relative shrink-0 w-[154px]" />
              <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I493:14715;305:2048" data-name="Track Order">
                <div className="relative shrink-0 size-[24px]" data-node-id="I493:14715;305:2049" data-name="Regular/MapPinLine">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMapPinLine} />
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I493:14715;305:2050">
                  Track Order
                </p>
              </div>
              <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I493:14715;305:2051" data-name="Compare">
                <div className="relative shrink-0 size-[24px]" data-node-id="I493:14715;305:2052" data-name="Duotone/ArrowsCounterClockwise">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneArrowsCounterClockwise} />
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#fa8232] text-[14px] whitespace-nowrap" data-node-id="I493:14715;305:2053">
                  Compare
                </p>
              </div>
              <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I493:14715;305:2054" data-name="Customer Support">
                <div className="relative shrink-0 size-[24px]" data-node-id="I493:14715;305:2055" data-name="Regular/Headphones">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHeadphones} />
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I493:14715;305:2056">
                  Customer Support
                </p>
              </div>
              <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I493:14715;305:2057" data-name="Need Help">
                <div className="relative shrink-0 size-[24px]" data-node-id="I493:14715;305:2058" data-name="Regular/Info">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularInfo} />
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I493:14715;305:2059">
                  Need Help
                </p>
              </div>
            </div>
            <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I493:14715;305:2060" data-name="Call Now">
              <div className="relative shrink-0 size-[28px]" data-node-id="I493:14715;305:2061" data-name="Regular/PhoneCall">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularPhoneCall} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] whitespace-nowrap" data-node-id="I493:14715;305:2062">
                +1-202-555-0104
              </p>
            </div>
            <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_-1px_0px_0px_#e4e7e9]" />
          </div>
        </div>
        <div className="bg-[#f2f4f5] h-[72px] relative shrink-0 w-[1920px]" data-node-id="493:14716" data-name="Breadcrumb">
          <div className="-translate-y-1/2 absolute content-stretch flex gap-[8px] items-center justify-center left-[300px] top-1/2" data-node-id="I493:14716;391:6763" data-name="Breadcumb">
            <div className="relative shrink-0 size-[20px]" data-node-id="I493:14716;391:6789" data-name="Regular/House">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHouse} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I493:14716;391:6770">
              Home
            </p>
            <div className="relative shrink-0 size-[12px]" data-node-id="I493:14716;391:6786" data-name="Regular/CaretRight">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I493:14716;391:6785">
              Compare
            </p>
          </div>
        </div>
      </div>
      <div className="bg-white border border-[#e4e7e9] border-solid h-[896px] overflow-clip relative rounded-[4px] shrink-0 w-[1320px]" data-node-id="510:15648" data-name="Compare">
        <div className="absolute content-stretch flex flex-col gap-[16px] items-center justify-center left-[355px] top-[31px]" data-node-id="494:17440" data-name="Product">
          <div className="relative shrink-0 size-[24px]" data-node-id="510:15633" data-name="Regular/XCircle">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularXCircle} />
          </div>
          <div className="relative shrink-0 size-[272px]" data-node-id="494:17373" data-name="Image">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img alt="" className="absolute left-[4.04%] max-w-none size-[91.91%] top-[4.04%]" src={imgImage} />
            </div>
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] w-[272px]" data-node-id="494:17376">
            Gamdias ARES M2 Gaming Keyboard, Mouse and Mouse Mat Combo
          </p>
          <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="494:17413" data-name="Button">
            <div className="bg-[#fa8232] content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0 w-[212px]" data-node-id="494:17383" data-name="Button">
              <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[14px] text-white tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:17383;289:762">
                Add to card
              </p>
              <div className="relative shrink-0 size-[20px]" data-node-id="I494:17383;289:763" data-name="ShoppingCartSimple">
                <div className="absolute inset-[0_0_0_-0.63%]">
                  <img alt="" className="block max-w-none size-full" src={imgShoppingCartSimple1} />
                </div>
              </div>
            </div>
            <div className="border-[#ffe7d6] border-[1.5px] border-solid content-stretch flex items-start p-[12px] relative rounded-[2px] shrink-0" data-node-id="494:17395" data-name="Arrow Button">
              <div className="relative shrink-0 size-[24px]" data-node-id="I494:17395;292:4328" data-name="Heart">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart1} />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute content-stretch flex flex-col gap-[16px] items-center justify-center left-[691px] top-[31px]" data-node-id="494:17439" data-name="Product">
          <div className="relative shrink-0 size-[24px]" data-node-id="510:15540" data-name="Regular/XCircle">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularXCircle} />
          </div>
          <div className="relative shrink-0 size-[272px]" data-node-id="494:17374" data-name="Image">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] w-[272px]" data-node-id="494:17381">{`Apple iMac 24" 4K Retina Display M1 8 Core CPU, 8 Core GPU, 256GB SSD, Blue (MGPK3ZP/A) 2021`}</p>
          <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="494:17414" data-name="Button">
            <div className="bg-[#fa8232] content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0 w-[212px]" data-node-id="494:17415" data-name="Button">
              <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[14px] text-white tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:17415;289:762">
                Add to card
              </p>
              <div className="relative shrink-0 size-[20px]" data-node-id="I494:17415;289:763" data-name="ShoppingCartSimple">
                <div className="absolute inset-[0_0_0_-0.63%]">
                  <img alt="" className="block max-w-none size-full" src={imgShoppingCartSimple1} />
                </div>
              </div>
            </div>
            <div className="border-[#ffe7d6] border-[1.5px] border-solid content-stretch flex items-start p-[12px] relative rounded-[2px] shrink-0" data-node-id="494:17416" data-name="Arrow Button">
              <div className="relative shrink-0 size-[24px]" data-node-id="I494:17416;292:4328" data-name="Heart">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart1} />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute content-stretch flex flex-col gap-[16px] items-center justify-center left-[1021px] top-[31px]" data-node-id="494:17438" data-name="Product">
          <div className="relative shrink-0 size-[24px]" data-node-id="510:15634" data-name="Regular/XCircle">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularXCircle} />
          </div>
          <div className="relative shrink-0 size-[272px]" data-node-id="494:17375" data-name="Image">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img alt="" className="absolute h-[82.84%] left-[-12.13%] max-w-none top-[8.58%] w-[124.26%]" src={imgImage2} />
            </div>
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] w-[272px]" data-node-id="494:17382">
            Samsung Galaxy S21 FE 5G Cell Phone, Factory Unlocked Android Smartphone, 128GB, 120Hz Display.
          </p>
          <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="494:17426" data-name="Button">
            <div className="bg-[#adb7bc] content-stretch flex gap-[8px] items-center justify-center px-[24px] relative rounded-[2px] shrink-0 w-[212px]" data-node-id="494:17427" data-name="Button">
              <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[14px] text-white tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:17427;289:762">
                Add to card
              </p>
              <div className="relative shrink-0 size-[20px]" data-node-id="I494:17427;289:763" data-name="ShoppingCartSimple">
                <div className="absolute inset-[0_0_0_-0.63%]">
                  <img alt="" className="block max-w-none size-full" src={imgShoppingCartSimple1} />
                </div>
              </div>
            </div>
            <div className="border-[#e4e7e9] border-[1.5px] border-solid content-stretch flex items-start p-[12px] relative rounded-[2px] shrink-0" data-node-id="494:17428" data-name="Arrow Button">
              <div className="relative shrink-0 size-[24px]" data-node-id="I494:17428;292:4328" data-name="Heart">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart2} />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bg-[#f2f4f5] content-stretch flex gap-[64px] items-center justify-center left-[-1px] px-[24px] py-[12px] top-[527px]" data-node-id="494:17499" data-name="Customer feedback:">
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[268px]" data-node-id="494:17442">
            Customer feedback:
          </p>
          <div className="content-stretch flex gap-[6px] items-start relative shrink-0" data-node-id="494:17443" data-name="Stars">
            <div className="content-stretch flex gap-[2px] items-start relative shrink-0" data-node-id="494:17444" data-name="Star">
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17445" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17446" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17447" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17448" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17449" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[158px]" data-node-id="494:17451">
              (51,746,385)
            </p>
          </div>
          <div className="content-stretch flex gap-[6px] items-start relative shrink-0" data-node-id="494:17462" data-name="Stars">
            <div className="content-stretch flex gap-[2px] items-start relative shrink-0" data-node-id="494:17463" data-name="Star">
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17464" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17465" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17466" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17467" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17468" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[158px]" data-node-id="494:17469">
              (673,971,743)
            </p>
          </div>
          <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="494:17480" data-name="Stars">
            <div className="content-stretch flex gap-[2px] items-start relative shrink-0" data-node-id="494:17481" data-name="Star">
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17482" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17483" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17484" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17485" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
              <div className="relative shrink-0 size-[20px]" data-node-id="494:17486" data-name="Regular/Star">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
              </div>
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[154px]" data-node-id="494:17487">
              (96,459,761)
            </p>
          </div>
        </div>
        <div className="[word-break:break-word] absolute content-stretch flex gap-[64px] items-center justify-center left-[-1px] px-[24px] py-[12px] top-[571px]" data-node-id="494:17505" data-name="Price:">
          <p className="font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] w-[268px]" data-node-id="494:17506">
            Price:
          </p>
          <p className="font-['Public_Sans:SemiBold'] font-semibold leading-[24px] relative shrink-0 text-[#2da5f3] text-[18px] w-[272px]" data-node-id="494:17514">
            $899.00
          </p>
          <p className="font-['Public_Sans:SemiBold'] font-semibold leading-[24px] relative shrink-0 text-[#2da5f3] text-[18px] w-[272px]" data-node-id="494:17522">
            $1,699.00
          </p>
          <p className="font-['Public_Sans:SemiBold'] font-semibold leading-[24px] relative shrink-0 text-[#2da5f3] text-[18px] w-[268px]" data-node-id="494:17530">
            $699.99
          </p>
        </div>
        <div className="[word-break:break-word] absolute bg-[#f2f4f5] content-stretch flex font-['Public_Sans:Regular'] font-normal gap-[64px] items-center justify-center leading-[20px] left-[-1px] px-[24px] py-[12px] text-[14px] top-[619px]" data-node-id="494:17563" data-name="Sold by:">
          <p className="relative shrink-0 text-[#475156] w-[268px]" data-node-id="494:17564">
            Sold by:
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[272px]" data-node-id="494:17565">
            Clicon
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[272px]" data-node-id="494:17566">
            Apple
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[268px]" data-node-id="494:17567">
            Clicon
          </p>
        </div>
        <div className="[word-break:break-word] absolute content-stretch flex font-['Public_Sans:Regular'] font-normal gap-[64px] items-center justify-center leading-[20px] left-[-1px] px-[24px] py-[12px] text-[14px] top-[663px]" data-node-id="494:17568" data-name="Brand:">
          <p className="relative shrink-0 text-[#475156] w-[268px]" data-node-id="494:17569">
            Brand:
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[272px]" data-node-id="494:17570">
            StarTech
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[272px]" data-node-id="494:17571">
            Apple
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[268px]" data-node-id="494:17572">
            Samsung
          </p>
        </div>
        <div className="[word-break:break-word] absolute bg-[#f2f4f5] content-stretch flex font-['Public_Sans:Regular'] font-normal gap-[64px] items-center justify-center leading-[20px] left-[-1px] px-[24px] py-[12px] text-[14px] top-[795px]" data-node-id="494:17578" data-name="Size:">
          <p className="relative shrink-0 text-[#475156] w-[268px]" data-node-id="494:17579">
            Size:
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[272px]" data-node-id="494:17580">
            6.71 inches, 110.5 cm
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[272px]" data-node-id="494:17581">
            6.7 inches, 109.8 cm
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[268px]" data-node-id="494:17582">
            6.4 inches, 98.9 cm
          </p>
        </div>
        <div className="[word-break:break-word] absolute content-stretch flex gap-[64px] items-center justify-center leading-[20px] left-[-1px] px-[24px] py-[12px] text-[14px] top-[751px]" data-node-id="510:15535" data-name="Stock status:">
          <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#475156] w-[268px]" data-node-id="510:15536">
            Stock status:
          </p>
          <p className="font-['Public_Sans:SemiBold'] font-semibold relative shrink-0 text-[#2db224] w-[272px]" data-node-id="510:15537">
            IN STOCK
          </p>
          <p className="font-['Public_Sans:SemiBold'] font-semibold relative shrink-0 text-[#2db224] w-[272px]" data-node-id="510:15538">
            IN STOCK
          </p>
          <p className="font-['Public_Sans:SemiBold'] font-semibold relative shrink-0 text-[#ee5858] w-[268px]" data-node-id="510:15539">
            OUT OF STOCK
          </p>
        </div>
        <div className="[word-break:break-word] absolute bg-[#f2f4f5] content-stretch flex font-['Public_Sans:Regular'] font-normal gap-[64px] items-center justify-center leading-[20px] left-[-1px] px-[24px] py-[12px] text-[14px] top-[707px]" data-node-id="510:15525" data-name="Model:">
          <p className="relative shrink-0 text-[#475156] w-[268px]" data-node-id="510:15526">
            Model:
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[272px]" data-node-id="510:15527">
            ARES M2 and ZEUS E2
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[272px]" data-node-id="510:15528">{`Apple iMac 24" M1 Blue 2021`}</p>
          <p className="relative shrink-0 text-[#191c1f] w-[268px]" data-node-id="510:15529">
            S21 FE
          </p>
        </div>
        <div className="[word-break:break-word] absolute content-stretch flex font-['Public_Sans:Regular'] font-normal gap-[64px] items-center justify-center leading-[20px] left-[-1px] px-[24px] py-[12px] text-[14px] top-[839px]" data-node-id="494:17583" data-name="Weight:">
          <p className="relative shrink-0 text-[#475156] w-[268px]" data-node-id="494:17584">
            Weight:
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[272px]" data-node-id="494:17585">
            650 g (7.41 oz)
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[272px]" data-node-id="494:17586">
            240 g (8.47 oz)
          </p>
          <p className="relative shrink-0 text-[#191c1f] w-[268px]" data-node-id="494:17587">{`177 g (6.24 oz) `}</p>
        </div>
        <div className="absolute h-[896px] left-[323px] top-[-1px] w-[672px]" data-node-id="494:17603" data-name="Lines">
          <div className="absolute inset-[0_-0.15%_0_0]">
            <img alt="" className="block max-w-none size-full" src={imgLines} />
          </div>
        </div>
      </div>
      <div className="h-[472px] relative shrink-0 w-[1920px]" data-node-id="510:15649" data-name="Footer">
        <div className="absolute bg-[#191c1f] content-stretch flex gap-[24px] inset-[0_0_14.41%_0] items-start px-[300px] py-[72px]" data-node-id="I510:15649;385:2280" data-name="Footer">
          <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="I510:15649;385:2281" data-name="Clicon eCommerce">
            <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I510:15649;385:2378" data-name="Logo">
              <div className="relative shrink-0 size-[48px]" data-node-id="I510:15649;385:2378;305:1698" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[40px] relative shrink-0 text-[32px] text-white tracking-[-0.64px] whitespace-nowrap" data-node-id="I510:15649;385:2378;305:1690">
                CLICON
              </p>
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I510:15649;385:2287" data-name="Contact Info">
              <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I510:15649;385:2288" data-name="Phone Number">
                <p className="font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[312px]" data-node-id="I510:15649;385:2289">
                  Customer Supports:
                </p>
                <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[18px] text-white w-[312px]" data-node-id="I510:15649;385:2290">
                  (629) 555-0129
                </p>
              </div>
              <p className="font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#adb7bc] text-[16px] w-[248px]" data-node-id="I510:15649;385:2291">
                4517 Washington Ave. Manchester, Kentucky 39495
              </p>
              <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white w-[312px]" data-node-id="I510:15649;385:2292">
                info@kinbo.com
              </p>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I510:15649;385:2293" data-name="Top Category">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I510:15649;385:2294">
              Top Category
            </p>
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I510:15649;389:2319" data-name="Item">
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2317" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I510:15649;389:2317;389:2302">{`Computer & Laptop`}</p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2320" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I510:15649;389:2320;389:2302">
                  SmartPhone
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2322" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I510:15649;389:2322;389:2302">
                  Headphone
                </p>
              </div>
              <div className="content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2324" data-name="Footer Links">
                <div className="h-0 relative shrink-0 w-[24px]" data-node-id="I510:15649;389:2324;389:2312" data-name="Devider">
                  <div className="absolute inset-[-2px_0_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgDevider} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2324;389:2313">
                  Accessories
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2326" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I510:15649;389:2326;389:2302">{`Camera & Photo`}</p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2328" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I510:15649;389:2328;389:2302">{`TV & Homes`}</p>
              </div>
              <div className="bg-[#191c1f] content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2375" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#ebc80c] text-[14px] whitespace-nowrap" data-node-id="I510:15649;389:2375;312:1520">
                  Browse All Product
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="I510:15649;389:2375;312:1526" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight} />
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I510:15649;389:2351" data-name="Quick Links">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I510:15649;389:2352">
              Quick links
            </p>
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I510:15649;389:2353" data-name="Item">
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2354" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I510:15649;389:2354;389:2302">
                  Shop Product
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2355" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I510:15649;389:2355;389:2302">
                  Shoping Cart
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2356" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I510:15649;389:2356;389:2302">
                  Wishlist
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2381" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I510:15649;389:2381;389:2302">
                  Compare
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2357" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I510:15649;389:2357;389:2302">
                  Track Order
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2358" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I510:15649;389:2358;389:2302">
                  Customer Help
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I510:15649;389:2359" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I510:15649;389:2359;389:2302">
                  About Us
                </p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="I510:15649;389:2580" data-name="Quick Links">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I510:15649;389:2581">
              Download APp
            </p>
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I510:15649;385:2320" data-name="Links">
              <MobileApp className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" />
              <MobileApp className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" type="App Store" />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="I510:15649;389:2419" data-name="Popular Tag">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[312px]" data-node-id="I510:15649;389:2420">
              Popular Tag
            </p>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I510:15649;389:2649" data-name="Tag">
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I510:15649;389:2617" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I510:15649;389:2399" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2399;389:2389">
                    Game
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I510:15649;389:2615" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2615;389:2389">
                    iPhone
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I510:15649;389:2618" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2618;389:2389">
                    TV
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I510:15649;389:2620" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2620;389:2389">
                    Asus Laptops
                  </p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I510:15649;389:2622" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I510:15649;389:2623" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2623;389:2389">{`Macbook `}</p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I510:15649;389:2624" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2624;389:2389">
                    SSD
                  </p>
                </div>
                <div className="bg-[#303639] border border-solid border-white content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I510:15649;389:2625" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2625;389:2391">{`Graphics Card `}</p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I510:15649;389:2631" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I510:15649;389:2632" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2632;389:2389">{`Power Bank `}</p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I510:15649;389:2633" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2633;389:2389">
                    Smart TV
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I510:15649;389:2634" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2634;389:2389">
                    Speaker
                  </p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I510:15649;389:2640" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I510:15649;389:2642" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2642;389:2389">
                    Tablet
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I510:15649;389:2643" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2643;389:2389">
                    Microwave
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I510:15649;389:2656" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I510:15649;389:2656;389:2389">
                    Samsung
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute content-stretch flex inset-[85.59%_0_0_0] items-start px-[300px] py-[24px]" data-node-id="I510:15649;385:2375" data-name="Copyright">
          <div aria-hidden className="absolute bg-[#191c1f] inset-0 pointer-events-none" />
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[1320px]" data-node-id="I510:15649;385:2377">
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

These styles are contained in the design: Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/00: #FFFFFF, Secondary/700: #1B6392, Primary/500: #FA8232, Gray/500: #77878F, Gray/900: #191C1F, Body/Tiny/600: Font(family: "Public Sans", style: SemiBold, size: 12, weight: 600, lineHeight: 16, letterSpacing: 0), Body/Small/500: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Gray/50: #F2F4F5, Gray/600: #5F6C72, Body/Small/600: Font(family: "Public Sans", style: SemiBold, size: 14, weight: 600, lineHeight: 20, letterSpacing: 0), Body/Large/400: Font(family: "Public Sans", style: Regular, size: 18, weight: 400, lineHeight: 24, letterSpacing: 0), Secondary/500: #2DA5F3, Gray/400: #929FA5, Body/Medium/400: Font(family: "Public Sans", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0), Heading/07: Font(family: "Public Sans", style: Bold, size: 14, weight: 700, lineHeight: 48, letterSpacing: 1.2000000476837158), Primary/100: #FFE7D6, Gray/300: #ADB7BC, Gray/100: #E4E7E9, Gray/700: #475156, Body/Large/600: Font(family: "Public Sans", style: SemiBold, size: 18, weight: 600, lineHeight: 24, letterSpacing: 0), Success/500: #2DB224, Danger/500: #EE5858, Body/Large/500: Font(family: "Public Sans", style: Medium, size: 18, weight: 500, lineHeight: 24, letterSpacing: 0), Body/Medium/500: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Label/02: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Warning/500: #EBC80C, Gray/800: #303639.
