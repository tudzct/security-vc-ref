const assetPathPrefix = "./assets/context";
const imgGroup = `${assetPathPrefix}/fab8c.svg`;
const imgGroup1 = `${assetPathPrefix}/8443f.svg`;
const imgLine18 = `${assetPathPrefix}/bbaea.svg`;
const imgRegularMedal = `${assetPathPrefix}/f81e8.svg`;
const imgRegularTruck = `${assetPathPrefix}/12cbc.svg`;
const imgRegularHandshake = `${assetPathPrefix}/2319f.svg`;
const imgRegularHeadphones = `${assetPathPrefix}/40967.svg`;
const imgRegularCreditCard = `${assetPathPrefix}/abb62.svg`;
const imgLine19 = `${assetPathPrefix}/6cb15.svg`;
const imgPaymentMethod = `${assetPathPrefix}/83699.png`;
const imgHeart = `${assetPathPrefix}/1aa4f.svg`;
const imgRegularCaretDown = `${assetPathPrefix}/a45cd.svg`;
const imgRegularMagnifyingGlass = `${assetPathPrefix}/d10dc.svg`;
const imgIcon = `${assetPathPrefix}/0ebdb.svg`;
const imgIcon1 = `${assetPathPrefix}/9a958.svg`;
const imgRegularCaretDown1 = `${assetPathPrefix}/80581.svg`;
const imgMainImage = `${assetPathPrefix}/24d9f.png`;
const img05 = `${assetPathPrefix}/721fc.png`;
const img03 = `${assetPathPrefix}/382b9.png`;
const img04 = `${assetPathPrefix}/123e5.png`;
const img02 = `${assetPathPrefix}/2b745.png`;
const img06 = `${assetPathPrefix}/d9c59.png`;
const imgImage = `${assetPathPrefix}/5ab04.png`;
const imgImage1 = `${assetPathPrefix}/4aa86.png`;
const imgImage2 = `${assetPathPrefix}/d4f3f.png`;
const imgImage3 = `${assetPathPrefix}/e6f97.png`;
const imgImage4 = `${assetPathPrefix}/bc6b1.png`;
const imgImage5 = `${assetPathPrefix}/bdac3.png`;
const imgImage6 = `${assetPathPrefix}/83f32.png`;
const imgImage7 = `${assetPathPrefix}/d7dd9.png`;
const imgImage8 = `${assetPathPrefix}/dd62b.png`;
const imgImage9 = `${assetPathPrefix}/d27b6.png`;
const imgImage10 = `${assetPathPrefix}/9596c.png`;
const imgImage11 = `${assetPathPrefix}/e61dd.png`;
const imgTwitter = `${assetPathPrefix}/6e59f.svg`;
const imgFacebook = `${assetPathPrefix}/549c2.svg`;
const imgPinterest = `${assetPathPrefix}/6703a.svg`;
const imgReddit = `${assetPathPrefix}/58ef9.svg`;
const imgYoutube = `${assetPathPrefix}/a156c.svg`;
const imgInstagram = `${assetPathPrefix}/17bbd.svg`;
const imgLine1 = `${assetPathPrefix}/eb923.svg`;
const imgShoppingCartSimple = `${assetPathPrefix}/a5f45.svg`;
const imgHeart1 = `${assetPathPrefix}/bbc7f.svg`;
const imgRegularUser = `${assetPathPrefix}/a08bf.svg`;
const imgRegularMapPinLine = `${assetPathPrefix}/7eb02.svg`;
const imgDuotoneArrowsCounterClockwise = `${assetPathPrefix}/662fe.svg`;
const imgRegularHeadphones1 = `${assetPathPrefix}/aacb6.svg`;
const imgRegularInfo = `${assetPathPrefix}/cf7f0.svg`;
const imgRegularPhoneCall = `${assetPathPrefix}/817a9.svg`;
const imgRegularHouse = `${assetPathPrefix}/18a24.svg`;
const imgRegularCaretRight = `${assetPathPrefix}/85d37.svg`;
const imgRegularArrowLeft = `${assetPathPrefix}/d8c7a.svg`;
const imgRegularArrowRight = `${assetPathPrefix}/61646.svg`;
const imgRegularStar = `${assetPathPrefix}/656ff.svg`;
const imgDevider = `${assetPathPrefix}/c20d9.svg`;
const imgColor = `${assetPathPrefix}/2db24.svg`;
const imgColor1 = `${assetPathPrefix}/716aa.svg`;
const imgRegularCaretDown2 = `${assetPathPrefix}/4e117.svg`;
const imgDuotoneMinus = `${assetPathPrefix}/15611.svg`;
const imgDuotonePlus = `${assetPathPrefix}/c7a10.svg`;
const imgShoppingCartSimple1 = `${assetPathPrefix}/34ee4.svg`;
const imgDuotoneArrowsClockwise = `${assetPathPrefix}/5466d.svg`;
const imgRegularCopy = `${assetPathPrefix}/d00a0.svg`;
const imgFacebook1 = `${assetPathPrefix}/287b0.svg`;
const imgTwitter1 = `${assetPathPrefix}/7ae80.svg`;
const imgPinterest1 = `${assetPathPrefix}/41066.svg`;
const imgDevider1 = `${assetPathPrefix}/2f979.svg`;
const imgRegularArrowRight1 = `${assetPathPrefix}/f5548.svg`;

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

type TabProps = {
  className?: string;
  mobile?: "False";
  status?: "Normal" | "Active";
};

function Tab({ className, mobile = "False", status = "Normal" }: TabProps) {
  const isActiveAndFalse = status === "Active" && mobile === "False";
  return (
    <div className={className || `content-stretch flex items-start px-[20px] relative ${isActiveAndFalse ? "py-[18px]" : "py-[10px] rounded-[2px]"}`} id={isActiveAndFalse ? "node-399_4125" : "node-399_4127"}>
      {status === "Normal" && mobile === "False" && (
        <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] uppercase whitespace-nowrap" data-node-id="399:4117">
          Description
        </p>
      )}
      {isActiveAndFalse && (
        <>
          <div aria-hidden className="absolute bg-white inset-0 pointer-events-none" />
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] uppercase whitespace-nowrap" data-node-id="399:4123">
            Description
          </p>
          <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_1px_0px_0px_#e4e7e9,inset_0px_-3px_0px_0px_#fa8232]" />
        </>
      )}
    </div>
  );
}

type ProductInformationProps = {
  className?: string;
  property1?: "Description";
};

function ProductInformation({ className, property1 = "Description" }: ProductInformationProps) {
  return (
    <div className={className || "bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[40px] items-center justify-center overflow-clip pb-[40px] relative rounded-[4px]"} data-node-id="399:4449">
      <div className="h-[56px] relative shrink-0 w-[1320px]" data-node-id="399:4141" data-name="Tab">
        <div className="absolute h-0 left-0 top-[56px] w-[1320px]" data-node-id="399:4072">
          <div className="absolute inset-[-1px_0_0_0]">
            <img alt="" className="block max-w-none size-full" src={imgLine18} />
          </div>
        </div>
        <Tab className="absolute content-stretch flex items-start left-[341px] px-[20px] py-[18px] top-0" status="Active" />
        <div className="absolute content-stretch flex items-start left-[487px] px-[20px] py-[10px] rounded-[2px] top-[8px]" data-node-id="399:4133" data-name="Tab">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] uppercase whitespace-nowrap" data-node-id="I399:4133;399:4117">
            Additional information
          </p>
        </div>
        <div className="absolute content-stretch flex items-start left-[726px] px-[20px] py-[10px] rounded-[2px] top-[8px]" data-node-id="399:4135" data-name="Tab">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] uppercase whitespace-nowrap" data-node-id="I399:4135;399:4117">
            Specification
          </p>
        </div>
        <div className="absolute content-stretch flex items-start left-[884px] px-[20px] py-[10px] rounded-[2px] top-[8px]" data-node-id="399:4137" data-name="Tab">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] uppercase whitespace-nowrap" data-node-id="I399:4137;399:4117">
            Review
          </p>
        </div>
      </div>
      <div className="content-stretch flex gap-[24px] items-start relative shrink-0" data-node-id="399:4208" data-name="Content">
        <div className="[word-break:break-word] content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="399:4142" data-name="Desciption">
          <p className="font-['Public_Sans:SemiBold'] font-semibold leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] w-[616px]" data-node-id="399:4047">
            Description
          </p>
          <p className="font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] w-[576px]" data-node-id="399:4062">
            The most powerful MacBook Pro ever is here. With the blazing-fast M1 Pro or M1 Max chip — the first Apple silicon designed for pros — you get groundbreaking performance and amazing battery life. Add to that a stunning Liquid Retina XDR display, the best camera and audio ever in a Mac notebook, and all the ports you need. The first notebook of its kind, this MacBook Pro is a beast. M1 Pro takes the exceptional performance of the M1 architecture to a whole new level for pro users.
          </p>
          <p className="font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] w-[576px]" data-node-id="399:4063">{`Even the most ambitious projects are easily handled with up to 10 CPU cores, up to 16 GPU cores, a 16‑core Neural Engine, and dedicated encode and decode media engines that support H.264, HEVC, and ProRes codecs. `}</p>
        </div>
        <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="399:4205" data-name="Feature">
          <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] w-[280px]" data-node-id="399:4048">
            Feature
          </p>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="399:4187">
            <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="399:4149" data-name="Badge">
              <div className="relative shrink-0 size-[24px]" data-node-id="399:4144" data-name="Regular/Medal">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMedal} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[248px]" data-node-id="399:4075">
                Free 1 Year Warranty
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="399:4171" data-name="Badge">
              <div className="relative shrink-0 size-[24px]" data-node-id="399:4178" data-name="Regular/Truck">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularTruck} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[248px]" data-node-id="399:4173">{`Free Shipping & Fasted Delivery`}</p>
            </div>
            <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="399:4150" data-name="Badge">
              <div className="relative shrink-0 size-[24px]" data-node-id="399:4188" data-name="Regular/Handshake">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHandshake} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[248px]" data-node-id="399:4152">
                100% Money-back guarantee
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="399:4157" data-name="Badge">
              <div className="relative shrink-0 size-[24px]" data-node-id="399:4196" data-name="Regular/Headphones">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHeadphones} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[248px]" data-node-id="399:4159">
                24/7 Customer support
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="399:4164" data-name="Badge">
              <div className="relative shrink-0 size-[24px]" data-node-id="399:4199" data-name="Regular/CreditCard">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCreditCard} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[248px]" data-node-id="399:4166">
                Secure payment method
              </p>
            </div>
          </div>
        </div>
        <div className="flex h-[228px] items-center justify-center relative shrink-0 w-0" data-node-id="399:4088">
          <div className="flex-none rotate-90">
            <div className="h-0 relative w-[228px]">
              <div className="absolute inset-[-1px_0_0_0]">
                <img alt="" className="block max-w-none size-full" src={imgLine19} />
              </div>
            </div>
          </div>
        </div>
        <div className="[word-break:break-word] content-stretch flex flex-col gap-[20px] items-start relative shrink-0" data-node-id="399:4207" data-name="Shipping Information">
          <p className="font-['Public_Sans:SemiBold'] font-semibold leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] w-[272px]" data-node-id="399:4049">
            Shipping Information
          </p>
          <div className="content-stretch flex flex-col gap-[12px] items-start leading-[20px] relative shrink-0 text-[14px] whitespace-nowrap" data-node-id="399:4206" data-name="Content">
            <div className="content-stretch flex items-start relative shrink-0" data-node-id="399:4050" data-name="Courier">
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f]" data-node-id="399:4051">
                Courier:
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#5f6c72]" data-node-id="399:4052">{` 2 - 4 days, free shipping`}</p>
            </div>
            <div className="content-stretch flex items-start relative shrink-0" data-node-id="399:4053" data-name="Local Shipping">
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f]" data-node-id="399:4054">
                Local Shipping:
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#5f6c72]" data-node-id="399:4055">{` up to one week, $19.00 `}</p>
            </div>
            <div className="content-stretch flex items-start relative shrink-0" data-node-id="399:4056" data-name="UPS Ground Shippping">
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f]" data-node-id="399:4057">
                UPS Ground Shipping:
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#5f6c72]" data-node-id="399:4058">{` 4 - 6 days, $29.00 `}</p>
            </div>
            <div className="content-stretch flex items-start relative shrink-0" data-node-id="399:4059" data-name="Inishop Global Export">
              <p className="font-['Public_Sans:Medium'] font-medium relative shrink-0 text-[#191c1f]" data-node-id="399:4060">
                Unishop Global Export:
              </p>
              <p className="font-['Public_Sans:Regular'] font-normal relative shrink-0 text-[#5f6c72]" data-node-id="399:4061">{` 3 - 4 days, $39.00`}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Component100GuaranteeSafeCHeckout({ className }: { className?: string }) {
  return (
    <div className={className || "bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[12px] items-start p-[20px] relative rounded-[3px]"} data-node-id="399:4037" data-name="100% Guarantee Safe CHeckout">
      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[608px]" data-node-id="394:9171">
        100% Guarantee Safe Checkout
      </p>
      <div className="h-[18px] relative shrink-0 w-[312px]" data-node-id="394:9172" data-name="Payment Method">
        <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgPaymentMethod} />
      </div>
    </div>
  );
}

type AddToWishlistProps = {
  className?: string;
  property1?: "False";
};

function AddToWishlist({ className, property1 = "False" }: AddToWishlistProps) {
  return (
    <div className={className || "content-stretch flex gap-[6px] items-center justify-center relative"} data-node-id="399:3986">
      <div className="relative shrink-0 size-[24px]" data-node-id="394:10204" data-name="Heart">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart} />
      </div>
      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="394:9165">
        Add to Wishlist
      </p>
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

export default function Component08ProductDetail() {
  return (
    <div className="bg-white content-stretch flex flex-col items-center justify-center relative size-full" data-node-id="394:8951" data-name="08_Product Detail">
      <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="394:9910" data-name="Navigation">
        <div className="content-stretch flex items-center justify-between px-[300px] py-[12px] relative shrink-0 w-[1920px]" data-node-id="I394:9910;305:2007" data-name="Top Nav">
          <div aria-hidden className="absolute bg-[#1b6392] inset-0 pointer-events-none" />
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I394:9910;305:2009">{`Welcome to Clicon online eCommerce store. `}</p>
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I394:9910;389:2810" data-name="Left Content">
            <div className="content-stretch flex gap-[12px] items-center justify-center relative shrink-0" data-node-id="I394:9910;305:2017" data-name="Follow us">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I394:9910;305:2018">
                Follow us:
              </p>
              <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="I394:9910;305:2019" data-name="Social Icon">
                <div className="relative shrink-0 size-[16px]" data-node-id="I394:9910;305:2020" data-name="Twitter">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTwitter} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I394:9910;305:2022" data-name="Facebook">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFacebook} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I394:9910;305:2025" data-name="Pinterest">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPinterest} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I394:9910;305:2027" data-name="Reddit">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgReddit} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I394:9910;305:2030" data-name="Youtube">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgYoutube} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I394:9910;305:2033" data-name="Instagram">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgInstagram} />
                </div>
              </div>
            </div>
            <div className="flex h-[28px] items-center justify-center relative shrink-0 w-0" data-node-id="I394:9910;305:2010">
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
        <div className="bg-[#1b6392] content-stretch flex items-center justify-between px-[300px] py-[20px] relative shrink-0 w-[1920px]" data-node-id="I394:9910;305:2036" data-name="Middle Nav">
          <Logo className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" state="White" />
          <div className="bg-white content-stretch drop-shadow-[0px_8px_16px_rgba(0,0,0,0.08)] flex gap-[8px] items-start px-[20px] py-[14px] relative rounded-[2px] shrink-0" data-node-id="I394:9910;305:2038">
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[578px]" data-node-id="I394:9910;305:2039">
              Search for anything...
            </p>
            <RegularMagnifyingGlass className="relative shrink-0 size-[20px]" />
          </div>
          <div className="content-stretch flex gap-[24px] items-center relative shrink-0" data-node-id="I394:9910;305:2041" data-name="Icons">
            <div className="relative shrink-0 size-[32px]" data-node-id="I394:9910;305:2042" data-name="ShoppingCartSimple">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgShoppingCartSimple} />
            </div>
            <div className="relative shrink-0 size-[32px]" data-node-id="I394:9910;305:2043" data-name="Heart">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart1} />
            </div>
            <div className="relative shrink-0 size-[32px]" data-node-id="I394:9910;305:2044" data-name="Regular/User">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUser} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex items-center justify-between px-[300px] py-[16px] relative shrink-0 w-[1920px]" data-node-id="I394:9910;305:2045" data-name="Bottom Nav">
          <div aria-hidden className="absolute bg-white inset-0 pointer-events-none" />
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I394:9910;305:2046" data-name="Left Side">
            <Category className="h-[48px] relative shrink-0 w-[154px]" />
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I394:9910;305:2048" data-name="Track Order">
              <div className="relative shrink-0 size-[24px]" data-node-id="I394:9910;305:2049" data-name="Regular/MapPinLine">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMapPinLine} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I394:9910;305:2050">
                Track Order
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I394:9910;305:2051" data-name="Compare">
              <div className="relative shrink-0 size-[24px]" data-node-id="I394:9910;305:2052" data-name="Duotone/ArrowsCounterClockwise">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneArrowsCounterClockwise} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I394:9910;305:2053">
                Compare
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I394:9910;305:2054" data-name="Customer Support">
              <div className="relative shrink-0 size-[24px]" data-node-id="I394:9910;305:2055" data-name="Regular/Headphones">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHeadphones1} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I394:9910;305:2056">
                Customer Support
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I394:9910;305:2057" data-name="Need Help">
              <div className="relative shrink-0 size-[24px]" data-node-id="I394:9910;305:2058" data-name="Regular/Info">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularInfo} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I394:9910;305:2059">
                Need Help
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I394:9910;305:2060" data-name="Call Now">
            <div className="relative shrink-0 size-[28px]" data-node-id="I394:9910;305:2061" data-name="Regular/PhoneCall">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularPhoneCall} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] whitespace-nowrap" data-node-id="I394:9910;305:2062">
              +1-202-555-0104
            </p>
          </div>
          <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_-1px_0px_0px_#e4e7e9]" />
        </div>
      </div>
      <div className="bg-[#f2f4f5] h-[72px] relative shrink-0 w-[1920px]" data-node-id="394:9911" data-name="Breadcrumb">
        <div className="-translate-y-1/2 absolute content-stretch flex gap-[8px] items-center justify-center left-[300px] top-1/2" data-node-id="I394:9911;391:6763" data-name="Breadcumb">
          <div className="relative shrink-0 size-[20px]" data-node-id="I394:9911;391:6789" data-name="Regular/House">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHouse} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I394:9911;391:6770">
            Home
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I394:9911;391:6786" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I394:9911;391:6775">
            Shop
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I394:9911;391:6792" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I394:9911;391:6780">
            Shop Grid
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I394:9911;391:6795" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I394:9911;391:6809">
            Electronics Devices
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I394:9911;391:6810" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I394:9911;391:6785">
            Macbook Pro
          </p>
        </div>
      </div>
      <div className="content-stretch flex gap-[56px] items-start pb-[72px] pt-[32px] relative shrink-0" data-node-id="399:4303" data-name="Product Detail">
        <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="399:4044" data-name="Product Preview">
          <div className="border border-[#e4e7e9] border-solid h-[464px] relative rounded-[4px] shrink-0 w-[616px]" data-node-id="394:8952" data-name="Main Image">
            <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[4px]">
              <img alt="" className="absolute h-[73.28%] left-[4.91%] max-w-none top-[13.36%] w-[90.19%]" src={imgMainImage} />
            </div>
          </div>
          <div className="h-[96px] relative shrink-0 w-[616px]" data-node-id="394:10069" data-name="Images">
            <div className="absolute content-stretch flex gap-[8px] items-start left-0 top-0" data-node-id="399:4043" data-name="Photo">
              <div className="border-2 border-[#fa8232] border-solid relative rounded-[2px] shrink-0 size-[96px]" data-node-id="394:8953" data-name="01">
                <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[2px]">
                  <img alt="" className="absolute h-[45.83%] left-[12.55%] max-w-none top-[27.08%] w-[74.89%]" src={imgMainImage} />
                </div>
              </div>
              <div className="border border-[#e4e7e9] border-solid relative rounded-[2px] shrink-0 size-[96px]" data-node-id="394:8958" data-name="05">
                <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[2px]">
                  <img alt="" className="absolute h-[60.42%] left-[3.48%] max-w-none top-[19.79%] w-[93.03%]" src={img05} />
                </div>
              </div>
              <div className="border border-[#e4e7e9] border-solid relative rounded-[2px] shrink-0 size-[96px]" data-node-id="394:8957" data-name="03">
                <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none rounded-[2px] size-full" src={img03} />
              </div>
              <div className="border border-[#e4e7e9] border-solid relative rounded-[2px] shrink-0 size-[96px]" data-node-id="394:8955" data-name="04">
                <div aria-hidden className="absolute inset-0 pointer-events-none rounded-[2px]">
                  <div className="absolute bg-[#fafafa] inset-0 rounded-[2px]" />
                  <div className="absolute inset-0 overflow-hidden rounded-[2px]">
                    <img alt="" className="absolute h-[43.75%] left-[-0.48%] max-w-none top-[28.12%] w-[100.96%]" src={img04} />
                  </div>
                </div>
              </div>
              <div className="border border-[#e4e7e9] border-solid relative rounded-[2px] shrink-0 size-[96px]" data-node-id="394:8956" data-name="02">
                <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[2px]">
                  <img alt="" className="absolute h-[77.08%] left-[8.52%] max-w-none top-[11.46%] w-[82.96%]" src={img02} />
                </div>
              </div>
              <div className="border border-[#e4e7e9] border-solid relative rounded-[2px] shrink-0 size-[96px]" data-node-id="394:8954" data-name="06">
                <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[2px]">
                  <img alt="" className="absolute h-[62.5%] left-[14.77%] max-w-none top-[18.75%] w-[70.46%]" src={img06} />
                </div>
              </div>
            </div>
            <div className="absolute content-stretch flex gap-[568px] items-start left-[-24px] top-[24px]" data-node-id="394:10071" data-name="Arrow">
              <div className="bg-[#fa8232] border-2 border-solid border-white content-stretch flex items-start p-[12px] relative rounded-[100px] shrink-0" data-node-id="394:10072" data-name="Arrow Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I394:10072;292:4073" data-name="Regular/ArrowLeft">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowLeft} />
                </div>
              </div>
              <div className="bg-[#fa8232] border-2 border-solid border-white content-stretch flex items-start p-[12px] relative rounded-[100px] shrink-0" data-node-id="394:10073" data-name="Arrow Button">
                <div className="relative shrink-0 size-[24px]" data-node-id="I394:10073;292:4348" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="399:4042" data-name="Product Detail">
          <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="399:4041" data-name="Product Content">
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="394:10098" data-name="Heading">
              <div className="content-stretch flex gap-[6px] items-start relative shrink-0" data-node-id="394:9090" data-name="Stars">
                <div className="content-stretch flex gap-[2px] items-start relative shrink-0" data-node-id="394:9091" data-name="Star">
                  <div className="relative shrink-0 size-[20px]" data-node-id="394:10082" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[20px]" data-node-id="394:10086" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[20px]" data-node-id="394:10089" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[20px]" data-node-id="394:10092" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                  <div className="relative shrink-0 size-[20px]" data-node-id="394:10095" data-name="Regular/Star">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStar} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="394:9098">
                  4.7 Star Rating
                </p>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="394:9099">
                  (21,671 User feedback)
                </p>
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[28px] relative shrink-0 text-[#191c1f] text-[20px] w-[648px]" data-node-id="394:9100">
                2020 Apple MacBook Pro with Apple M1 Chip (13-inch, 8GB RAM, 256GB SSD Storage) - Space Gray
              </p>
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col font-['Inter:Regular'] font-normal gap-[8px] items-start leading-[0] not-italic relative shrink-0 text-[0px] text-black" data-node-id="394:10106" data-name="Fun-Fact">
              <div className="content-stretch flex gap-[24px] items-start relative shrink-0" data-node-id="394:10105" data-name="Row">
                <p className="relative shrink-0 w-[312px]" data-node-id="394:9103">
                  <span className="font-['Public_Sans:Regular'] leading-[20px] text-[#5f6c72] text-[14px]">{`Sku: `}</span>
                  <span className="font-['Public_Sans:SemiBold'] font-semibold leading-[20px] text-[#191c1f] text-[14px]">A264671</span>
                </p>
                <p className="relative shrink-0 w-[312px]" data-node-id="394:10099">
                  <span className="font-['Public_Sans:Regular'] leading-[20px] text-[#5f6c72] text-[14px]">{`Availability: `}</span>
                  <span className="font-['Public_Sans:SemiBold'] font-semibold leading-[20px] text-[#2db224] text-[14px]">In Stock</span>
                </p>
              </div>
              <div className="content-stretch flex gap-[24px] items-start relative shrink-0" data-node-id="394:10104" data-name="Row">
                <p className="relative shrink-0 w-[312px]" data-node-id="394:10100">
                  <span className="font-['Public_Sans:Regular'] leading-[20px] text-[#5f6c72] text-[14px]">{`Brand: `}</span>
                  <span className="font-['Public_Sans:SemiBold'] font-semibold leading-[20px] text-[#191c1f] text-[14px]">Apple</span>
                </p>
                <p className="relative shrink-0 w-[312px]" data-node-id="394:10103">
                  <span className="font-['Public_Sans:Regular'] leading-[20px] text-[#5f6c72] text-[14px]">{`Category: `}</span>
                  <span className="font-['Public_Sans:SemiBold'] font-semibold leading-[20px] text-[#191c1f] text-[14px]">Electronics Devices</span>
                </p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex gap-[12px] items-center justify-center relative shrink-0" data-node-id="394:10115" data-name="Prices">
            <div className="[word-break:break-word] content-stretch flex gap-[4px] items-center relative shrink-0 whitespace-nowrap" data-node-id="394:9109" data-name="Price">
              <p className="font-['Public_Sans:SemiBold'] font-semibold leading-[32px] relative shrink-0 text-[#2da5f3] text-[24px]" data-node-id="394:9110">
                $1699
              </p>
              <p className="[text-decoration-skip-ink:none] [text-underline-position:from-font] decoration-from-font decoration-solid font-['Public_Sans:Regular'] font-normal leading-[24px] line-through relative shrink-0 text-[#77878f] text-[18px]" data-node-id="394:9111">
                $1999.00
              </p>
            </div>
            <div className="bg-[#efd33d] content-stretch flex items-start px-[10px] py-[5px] relative rounded-[2px] shrink-0" data-node-id="394:10112" data-name="Badge">
              <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:10112;316:1558">
                21% OFF
              </p>
            </div>
          </div>
          <div className="h-0 relative shrink-0 w-[648px]" data-node-id="394:9114" data-name="Devider">
            <div className="absolute inset-[-1px_0_0_0]">
              <img alt="" className="block max-w-none size-full" src={imgDevider} />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="394:10151" data-name="Form">
            <div className="content-stretch flex gap-[24px] items-start relative shrink-0" data-node-id="394:10150" data-name="Row">
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="394:10124" data-name="Color">
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[312px]" data-node-id="394:9118">
                  Color
                </p>
                <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="394:10123" data-name="Color">
                  <div className="relative shrink-0 size-[44px]" data-node-id="394:10118" data-name="Color">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgColor} />
                  </div>
                  <div className="relative shrink-0 size-[44px]" data-node-id="394:10119" data-name="Color">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgColor1} />
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="394:10134" data-name="Size">
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[312px]" data-node-id="394:9126">
                  Size
                </p>
                <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-full" data-node-id="394:10125" data-name="Dropdown">
                  <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I394:10125;389:3011">
                    14-inch Liquid Retina XDR display
                  </p>
                  <div className="-translate-y-1/2 absolute right-[15px] size-[16px] top-1/2" data-node-id="I394:10125;389:3012" data-name="Regular/CaretDown">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown2} />
                  </div>
                </div>
              </div>
            </div>
            <div className="content-stretch flex gap-[24px] items-start relative shrink-0" data-node-id="394:10149" data-name="Row">
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="394:10135" data-name="Size">
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[312px]" data-node-id="394:10136">
                  Memory
                </p>
                <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-full" data-node-id="394:10137" data-name="Dropdown">
                  <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I394:10137;389:3011">
                    16GB unified memory
                  </p>
                  <div className="-translate-y-1/2 absolute right-[15px] size-[16px] top-1/2" data-node-id="I394:10137;389:3012" data-name="Regular/CaretDown">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown2} />
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="394:10142" data-name="Size">
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[312px]" data-node-id="394:10143">
                  Storage
                </p>
                <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-full" data-node-id="394:10144" data-name="Dropdown">
                  <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I394:10144;389:3011">
                    1TV SSD Storage
                  </p>
                  <div className="-translate-y-1/2 absolute right-[15px] size-[16px] top-1/2" data-node-id="I394:10144;389:3012" data-name="Regular/CaretDown">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown2} />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex gap-[16px] items-start pt-[12px] relative shrink-0" data-node-id="394:10202" data-name="Buttons">
            <div className="bg-white border-2 border-[#e4e7e9] border-solid content-stretch flex items-center justify-between px-[20px] py-[16px] relative rounded-[3px] shrink-0 w-[164px]" data-node-id="394:10170" data-name="Button">
              <div className="relative shrink-0 size-[16px]" data-node-id="394:10181" data-name="Duotone/Minus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneMinus} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#475156] text-[16px] text-center whitespace-nowrap" data-node-id="394:10184">
                01
              </p>
              <div className="relative shrink-0 size-[16px]" data-node-id="394:10177" data-name="Duotone/Plus">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotonePlus} />
              </div>
            </div>
            <div className="bg-[#fa8232] content-stretch flex gap-[12px] items-center justify-center px-[32px] relative rounded-[3px] shrink-0 w-[310px]" data-node-id="394:10152" data-name="Button">
              <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[56px] relative shrink-0 text-[16px] text-white tracking-[0.192px] uppercase whitespace-nowrap" data-node-id="I394:10152;285:748">
                Add to card
              </p>
              <div className="relative shrink-0 size-[24px]" data-node-id="I394:10152;285:749" data-name="Regular/ArrowRight">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgShoppingCartSimple1} />
              </div>
            </div>
            <div className="border-2 border-[#fa8232] border-solid content-stretch flex items-center justify-center px-[32px] relative rounded-[3px] shrink-0" data-node-id="394:10188" data-name="Button">
              <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[56px] relative shrink-0 text-[#fa8232] text-[16px] tracking-[0.192px] uppercase whitespace-nowrap" data-node-id="I394:10188;279:21305">
                Buy now
              </p>
            </div>
          </div>
          <div className="content-stretch flex items-center justify-between pb-[8px] relative shrink-0 w-[648px]" data-node-id="399:4036" data-name="Content">
            <div className="content-stretch flex gap-[24px] items-start relative shrink-0" data-node-id="399:4008" data-name="Button">
              <AddToWishlist className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" />
              <div className="content-stretch flex gap-[6px] items-center justify-center relative shrink-0" data-node-id="399:3998" data-name="Add to Wishlist">
                <div className="relative shrink-0 size-[24px]" data-node-id="I399:3998;394:10204" data-name="Heart">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneArrowsClockwise} />
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="I399:3998;394:9165">
                  Add to Compare
                </p>
              </div>
            </div>
            <div className="content-stretch flex gap-[12px] items-center justify-center relative shrink-0" data-node-id="394:9174" data-name="Share Product">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#475156] text-[14px] whitespace-nowrap" data-node-id="394:9175">
                Share product:
              </p>
              <div className="content-stretch flex gap-[12px] items-center justify-center relative shrink-0" data-node-id="399:4009" data-name="Social Icon">
                <div className="relative shrink-0 size-[24px]" data-node-id="399:4032" data-name="Regular/Copy">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCopy} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="399:4012" data-name="Facebook">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFacebook1} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="399:4010" data-name="Twitter">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTwitter1} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="399:4015" data-name="Pinterest">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPinterest1} />
                </div>
              </div>
            </div>
          </div>
          <Component100GuaranteeSafeCHeckout className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[12px] items-start p-[20px] relative rounded-[3px] shrink-0" />
        </div>
      </div>
      <ProductInformation className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[40px] items-center justify-center overflow-clip pb-[40px] relative rounded-[4px] shrink-0" />
      <div className="content-stretch flex gap-[24px] items-center justify-center px-[300px] py-[72px] relative shrink-0" data-node-id="399:4210" data-name="Products">
        <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="399:4211" data-name="Flash Sale Today">
          <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] w-[312px]" data-node-id="399:4212">
            RELATED PRODUCT
          </p>
          <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[12px] items-center justify-center p-[12px] relative rounded-[3px] shrink-0" data-node-id="399:4213" data-name="Product">
            <div className="relative shrink-0 size-[80px]" data-node-id="I399:4213;305:2857" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage} />
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I399:4213;305:2864" data-name="Content">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[196px]" data-node-id="I399:4213;305:2865">
                Bose Sport Earbuds - Wireless Earphones - Bluetooth In Ear...
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I399:4213;380:2447" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I399:4213;380:2449">
                  $1,500
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[12px] items-center justify-center p-[12px] relative rounded-[3px] shrink-0" data-node-id="399:4214" data-name="Product">
            <div className="relative shrink-0 size-[80px]" data-node-id="I399:4214;305:2857" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage1} />
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I399:4214;305:2864" data-name="Content">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[196px]" data-node-id="I399:4214;305:2865">
                Simple Mobile 4G LTE Prepaid Smartphone
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I399:4214;380:2447" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I399:4214;380:2449">
                  $1,500
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[12px] items-center justify-center p-[12px] relative rounded-[3px] shrink-0" data-node-id="399:4215" data-name="Product">
            <div className="relative shrink-0 size-[80px]" data-node-id="I399:4215;305:2857" data-name="Image">
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img alt="" className="absolute h-[59.3%] left-[6.1%] max-w-none top-[20.35%] w-[87.81%]" src={imgImage2} />
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I399:4215;305:2864" data-name="Content">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[196px]" data-node-id="I399:4215;305:2865">
                4K UHD LED Smart TV with Chromecast Built-in
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I399:4215;380:2447" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I399:4215;380:2449">
                  $1,500
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="399:4216" data-name="Best Sellers">
          <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] w-[312px]" data-node-id="399:4217">
            PRODUCT ACCESSORIES
          </p>
          <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[12px] items-center justify-center p-[12px] relative rounded-[3px] shrink-0" data-node-id="399:4218" data-name="Product">
            <div className="relative shrink-0 size-[80px]" data-node-id="I399:4218;305:2857" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage3} />
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I399:4218;305:2864" data-name="Content">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[196px]" data-node-id="I399:4218;305:2865">
                Samsung Electronics Samsung Galexy S21 5G
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I399:4218;380:2447" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I399:4218;380:2449">
                  $1,500
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[12px] items-center justify-center p-[12px] relative rounded-[3px] shrink-0" data-node-id="399:4219" data-name="Product">
            <div className="relative shrink-0 size-[80px]" data-node-id="I399:4219;305:2857" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage4} />
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I399:4219;305:2864" data-name="Content">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[196px]" data-node-id="I399:4219;305:2865">
                Simple Mobile 5G LTE Galexy 12 Mini 512GB Gaming Phone
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I399:4219;380:2447" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I399:4219;380:2449">
                  $1,500
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[12px] items-center justify-center p-[12px] relative rounded-[3px] shrink-0" data-node-id="399:4220" data-name="Product">
            <div className="relative shrink-0 size-[80px]" data-node-id="I399:4220;305:2857" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage5} />
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I399:4220;305:2864" data-name="Content">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[196px]" data-node-id="I399:4220;305:2865">{`Sony DSCHX8 High Zoom Point & Shoot Camera`}</p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I399:4220;380:2447" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I399:4220;380:2449">
                  $1,500
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="399:4226" data-name="NEW ARRIVAL">
          <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] w-[312px]" data-node-id="399:4227">
            APPLE PRODUCT
          </p>
          <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[12px] items-center justify-center p-[12px] relative rounded-[3px] shrink-0" data-node-id="399:4228" data-name="Product">
            <div className="relative shrink-0 size-[80px]" data-node-id="I399:4228;305:2857" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage6} />
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I399:4228;305:2864" data-name="Content">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[196px]" data-node-id="I399:4228;305:2865">
                TOZO T6 True Wireless Earbuds Bluetooth Headpho...
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I399:4228;380:2447" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I399:4228;380:2449">
                  $1,500
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[12px] items-center justify-center p-[12px] relative rounded-[3px] shrink-0" data-node-id="399:4229" data-name="Product">
            <div className="relative shrink-0 size-[80px]" data-node-id="I399:4229;305:2857" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage7} />
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I399:4229;305:2864" data-name="Content">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[196px]" data-node-id="I399:4229;305:2865">
                JBL FLIP 4 - Waterproof Portable Bluetooth Speaker...
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I399:4229;380:2447" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I399:4229;380:2449">
                  $1,500
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[12px] items-center justify-center p-[12px] relative rounded-[3px] shrink-0" data-node-id="399:4230" data-name="Product">
            <div className="relative shrink-0 size-[80px]" data-node-id="I399:4230;305:2857" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage8} />
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I399:4230;305:2864" data-name="Content">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[196px]" data-node-id="I399:4230;305:2865">
                Wyze Cam Pan v2 1080p Pan/Tilt/Zoom Wi-Fi Indoor Smar...
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I399:4230;380:2447" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I399:4230;380:2449">
                  $1,500
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="399:4221" data-name="Top Rated">
          <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[24px] relative shrink-0 text-[#191c1f] text-[16px] w-[312px]" data-node-id="399:4222">
            FEATURED PRODUCTS
          </p>
          <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[12px] items-center justify-center p-[12px] relative rounded-[3px] shrink-0" data-node-id="399:4223" data-name="Product">
            <div className="relative shrink-0 size-[80px]" data-node-id="I399:4223;305:2857" data-name="Image">
              <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage9} />
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I399:4223;305:2864" data-name="Content">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[196px]" data-node-id="I399:4223;305:2865">
                Portable Wshing Machine, 11lbs capacity Model 18NMF...
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I399:4223;380:2447" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I399:4223;380:2449">
                  $1,500
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[12px] items-center justify-center p-[12px] relative rounded-[3px] shrink-0" data-node-id="399:4224" data-name="Product">
            <div className="relative shrink-0 size-[80px]" data-node-id="I399:4224;305:2857" data-name="Image">
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img alt="" className="absolute left-[-13.38%] max-w-none size-[122.39%] top-[-9.22%]" src={imgImage10} />
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I399:4224;305:2864" data-name="Content">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[196px]" data-node-id="I399:4224;305:2865">{`Sony DSCHX8 High Zoom Point & Shoot Camera`}</p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I399:4224;380:2447" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I399:4224;380:2449">
                  $1,500
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[12px] items-center justify-center p-[12px] relative rounded-[3px] shrink-0" data-node-id="399:4225" data-name="Product">
            <div className="relative shrink-0 size-[80px]" data-node-id="I399:4225;305:2857" data-name="Image">
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img alt="" className="absolute left-[-27.5%] max-w-none size-[155%] top-[-27.5%]" src={imgImage11} />
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I399:4225;305:2864" data-name="Content">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-[196px]" data-node-id="I399:4225;305:2865">
                Dell Optiplex 7000x7480 All-in-One Computer Monitor
              </p>
              <div className="content-stretch flex gap-[4px] items-start relative shrink-0" data-node-id="I399:4225;380:2447" data-name="Price">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I399:4225;380:2449">
                  $1,500
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="h-[472px] relative shrink-0 w-[1920px]" data-node-id="399:4306" data-name="Footer">
        <div className="absolute bg-[#191c1f] content-stretch flex gap-[24px] inset-[0_0_14.41%_0] items-start px-[300px] py-[72px]" data-node-id="I399:4306;385:2280" data-name="Footer">
          <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="I399:4306;385:2281" data-name="Clicon eCommerce">
            <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I399:4306;385:2378" data-name="Logo">
              <div className="relative shrink-0 size-[48px]" data-node-id="I399:4306;385:2378;305:1698" data-name="Icon">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[40px] relative shrink-0 text-[32px] text-white tracking-[-0.64px] whitespace-nowrap" data-node-id="I399:4306;385:2378;305:1690">
                CLICON
              </p>
            </div>
            <div className="[word-break:break-word] content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I399:4306;385:2287" data-name="Contact Info">
              <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I399:4306;385:2288" data-name="Phone Number">
                <p className="font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[312px]" data-node-id="I399:4306;385:2289">
                  Customer Supports:
                </p>
                <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[18px] text-white w-[312px]" data-node-id="I399:4306;385:2290">
                  (629) 555-0129
                </p>
              </div>
              <p className="font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#adb7bc] text-[16px] w-[248px]" data-node-id="I399:4306;385:2291">
                4517 Washington Ave. Manchester, Kentucky 39495
              </p>
              <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white w-[312px]" data-node-id="I399:4306;385:2292">
                info@kinbo.com
              </p>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I399:4306;385:2293" data-name="Top Category">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I399:4306;385:2294">
              Top Category
            </p>
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I399:4306;389:2319" data-name="Item">
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2317" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I399:4306;389:2317;389:2302">{`Computer & Laptop`}</p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2320" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I399:4306;389:2320;389:2302">
                  SmartPhone
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2322" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I399:4306;389:2322;389:2302">
                  Headphone
                </p>
              </div>
              <div className="content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2324" data-name="Footer Links">
                <div className="h-0 relative shrink-0 w-[24px]" data-node-id="I399:4306;389:2324;389:2312" data-name="Devider">
                  <div className="absolute inset-[-2px_0_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgDevider1} />
                  </div>
                </div>
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2324;389:2313">
                  Accessories
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2326" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I399:4306;389:2326;389:2302">{`Camera & Photo`}</p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2328" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I399:4306;389:2328;389:2302">{`TV & Homes`}</p>
              </div>
              <div className="bg-[#191c1f] content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2375" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#ebc80c] text-[14px] whitespace-nowrap" data-node-id="I399:4306;389:2375;312:1520">
                  Browse All Product
                </p>
                <div className="relative shrink-0 size-[20px]" data-node-id="I399:4306;389:2375;312:1526" data-name="Regular/ArrowRight">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight1} />
                </div>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I399:4306;389:2351" data-name="Quick Links">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I399:4306;389:2352">
              Quick links
            </p>
            <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I399:4306;389:2353" data-name="Item">
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2354" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I399:4306;389:2354;389:2302">
                  Shop Product
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2355" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I399:4306;389:2355;389:2302">
                  Shoping Cart
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2356" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I399:4306;389:2356;389:2302">
                  Wishlist
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2381" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I399:4306;389:2381;389:2302">
                  Compare
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2357" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I399:4306;389:2357;389:2302">
                  Track Order
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2358" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I399:4306;389:2358;389:2302">
                  Customer Help
                </p>
              </div>
              <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I399:4306;389:2359" data-name="Footer Links">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I399:4306;389:2359;389:2302">
                  About Us
                </p>
              </div>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="I399:4306;389:2580" data-name="Quick Links">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I399:4306;389:2581">
              Download APp
            </p>
            <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I399:4306;385:2320" data-name="Links">
              <MobileApp className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" />
              <MobileApp className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" type="App Store" />
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="I399:4306;389:2419" data-name="Popular Tag">
            <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[312px]" data-node-id="I399:4306;389:2420">
              Popular Tag
            </p>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I399:4306;389:2649" data-name="Tag">
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I399:4306;389:2617" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I399:4306;389:2399" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2399;389:2389">
                    Game
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I399:4306;389:2615" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2615;389:2389">
                    iPhone
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I399:4306;389:2618" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2618;389:2389">
                    TV
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I399:4306;389:2620" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2620;389:2389">
                    Asus Laptops
                  </p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I399:4306;389:2622" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I399:4306;389:2623" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2623;389:2389">{`Macbook `}</p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I399:4306;389:2624" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2624;389:2389">
                    SSD
                  </p>
                </div>
                <div className="bg-[#303639] border border-solid border-white content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I399:4306;389:2625" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2625;389:2391">{`Graphics Card `}</p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I399:4306;389:2631" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I399:4306;389:2632" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2632;389:2389">{`Power Bank `}</p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I399:4306;389:2633" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2633;389:2389">
                    Smart TV
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I399:4306;389:2634" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2634;389:2389">
                    Speaker
                  </p>
                </div>
              </div>
              <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I399:4306;389:2640" data-name="Row">
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I399:4306;389:2642" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2642;389:2389">
                    Tablet
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I399:4306;389:2643" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2643;389:2389">
                    Microwave
                  </p>
                </div>
                <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I399:4306;389:2656" data-name="Tag">
                  <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I399:4306;389:2656;389:2389">
                    Samsung
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute content-stretch flex inset-[85.59%_0_0_0] items-start px-[300px] py-[24px]" data-node-id="I399:4306;385:2375" data-name="Copyright">
          <div aria-hidden className="absolute bg-[#191c1f] inset-0 pointer-events-none" />
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[1320px]" data-node-id="I399:4306;385:2377">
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

These styles are contained in the design: Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/00: #FFFFFF, Secondary/700: #1B6392, Primary/500: #FA8232, Gray/500: #77878F, Gray/900: #191C1F, Body/Tiny/600: Font(family: "Public Sans", style: SemiBold, size: 12, weight: 600, lineHeight: 16, letterSpacing: 0), Body/Small/500: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Gray/50: #F2F4F5, Gray/600: #5F6C72, Body/Large/400: Font(family: "Public Sans", style: Regular, size: 18, weight: 400, lineHeight: 24, letterSpacing: 0), Secondary/500: #2DA5F3, Gray/100: #E4E7E9, Body/Small/600: Font(family: "Public Sans", style: SemiBold, size: 14, weight: 600, lineHeight: 20, letterSpacing: 0), Body/XL/400: Font(family: "Public Sans", style: Regular, size: 20, weight: 400, lineHeight: 28, letterSpacing: 0), Heading/03: Font(family: "Public Sans", style: SemiBold, size: 24, weight: 600, lineHeight: 32, letterSpacing: 0), Warning/400: #EFD33D, Gray/700: #475156, Gray/300: #ADB7BC, Body/Medium/400: Font(family: "Public Sans", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0), Heading/06: Font(family: "Public Sans", style: Bold, size: 16, weight: 700, lineHeight: 56, letterSpacing: 1.2000000476837158), Label/03: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Body/Medium/600: Font(family: "Public Sans", style: SemiBold, size: 16, weight: 600, lineHeight: 24, letterSpacing: 0), Body/Large/500: Font(family: "Public Sans", style: Medium, size: 18, weight: 500, lineHeight: 24, letterSpacing: 0), Body/Medium/500: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Label/02: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Gray/400: #929FA5, Warning/500: #EBC80C, Gray/800: #303639.

Images and SVGs will be stored as constants, e.g. const image = `<asset file name>`, where assetPathPrefix is declared once at the top of the code and every asset URL interpolates it. These constants will be used in the code as the source for the image, ex: <img src={image} />. Image assets are stored on a remote server for 7 days and can be fetched using the provided URLs until they expire.
