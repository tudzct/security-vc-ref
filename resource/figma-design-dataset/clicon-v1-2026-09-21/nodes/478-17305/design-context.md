const assetPathPrefix = "./assets/context";
const imgGroup = `${assetPathPrefix}/fab8c.svg`;
const imgGroup1 = `${assetPathPrefix}/8443f.svg`;
const imgIcon = `${assetPathPrefix}/0ebdb.svg`;
const imgDevider = `${assetPathPrefix}/2f979.svg`;
const imgRegularArrowRight = `${assetPathPrefix}/f5548.svg`;
const imgRegularEye = `${assetPathPrefix}/63793.svg`;
const imgStatusFalse = `${assetPathPrefix}/c77d5.png`;
const imgRegularCaretDown = `${assetPathPrefix}/a45cd.svg`;
const imgRegularMagnifyingGlass = `${assetPathPrefix}/d10dc.svg`;
const imgIcon1 = `${assetPathPrefix}/9a958.svg`;
const imgRegularCaretDown1 = `${assetPathPrefix}/80581.svg`;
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
const img = `${assetPathPrefix}/662fe.svg`;
const imgRegularHeadphones = `${assetPathPrefix}/aacb6.svg`;
const imgRegularInfo = `${assetPathPrefix}/cf7f0.svg`;
const imgRegularPhoneCall = `${assetPathPrefix}/817a9.svg`;
const imgRegularHouse = `${assetPathPrefix}/18a24.svg`;
const imgRegularCaretRight = `${assetPathPrefix}/85d37.svg`;
const imgRegularStack = `${assetPathPrefix}/4c7c7.svg`;
const imgRegularStorefront = `${assetPathPrefix}/a3686.svg`;
const imgRegularMapPinLine1 = `${assetPathPrefix}/d08ff.svg`;
const imgShoppingCartSimple1 = `${assetPathPrefix}/e3259.svg`;
const imgHeart1 = `${assetPathPrefix}/13dd3.svg`;
const imgRegularArrowsCounterClockwise = `${assetPathPrefix}/5ef30.svg`;
const imgRegularNotebook = `${assetPathPrefix}/562c1.svg`;
const imgRegularClockClockwise = `${assetPathPrefix}/648f7.svg`;
const imgDuotoneGear = `${assetPathPrefix}/ca5f6.svg`;
const imgRegularSignOut = `${assetPathPrefix}/e7c66.svg`;
const imgRegularCaretDown2 = `${assetPathPrefix}/4e117.svg`;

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

function Footer({ className }: { className?: string }) {
  return (
    <div className={className || "h-[472px] relative w-[1920px]"} data-node-id="389:2613" data-name="Footer">
      <div className="absolute bg-[#191c1f] content-stretch flex gap-[24px] inset-[0_0_14.41%_0] items-start px-[300px] py-[72px]" data-node-id="385:2280" data-name="Footer">
        <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="385:2281" data-name="Clicon eCommerce">
          <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="385:2378" data-name="Logo">
            <div className="relative shrink-0 size-[48px]" data-node-id="I385:2378;305:1698" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[40px] relative shrink-0 text-[32px] text-white tracking-[-0.64px] whitespace-nowrap" data-node-id="I385:2378;305:1690">
              CLICON
            </p>
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="385:2287" data-name="Contact Info">
            <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="385:2288" data-name="Phone Number">
              <p className="font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[312px]" data-node-id="385:2289">
                Customer Supports:
              </p>
              <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[18px] text-white w-[312px]" data-node-id="385:2290">
                (629) 555-0129
              </p>
            </div>
            <p className="font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#adb7bc] text-[16px] w-[248px]" data-node-id="385:2291">
              4517 Washington Ave. Manchester, Kentucky 39495
            </p>
            <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white w-[312px]" data-node-id="385:2292">
              info@kinbo.com
            </p>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="385:2293" data-name="Top Category">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="385:2294">
            Top Category
          </p>
          <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="389:2319" data-name="Item">
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="389:2317" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I389:2317;389:2302">{`Computer & Laptop`}</p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="389:2320" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I389:2320;389:2302">
                SmartPhone
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="389:2322" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I389:2322;389:2302">
                Headphone
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="389:2324" data-name="Footer Links">
              <div className="h-0 relative shrink-0 w-[24px]" data-node-id="I389:2324;389:2312" data-name="Devider">
                <div className="absolute inset-[-2px_0_0_0]">
                  <img alt="" className="block max-w-none size-full" src={imgDevider} />
                </div>
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2324;389:2313">
                Accessories
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="389:2326" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I389:2326;389:2302">{`Camera & Photo`}</p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="389:2328" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I389:2328;389:2302">{`TV & Homes`}</p>
            </div>
            <div className="bg-[#191c1f] content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="389:2375" data-name="Button">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#ebc80c] text-[14px] whitespace-nowrap" data-node-id="I389:2375;312:1520">
                Browse All Product
              </p>
              <div className="relative shrink-0 size-[20px]" data-node-id="I389:2375;312:1526" data-name="Regular/ArrowRight">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="389:2351" data-name="Quick Links">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="389:2352">
            Quick links
          </p>
          <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="389:2353" data-name="Item">
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="389:2354" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I389:2354;389:2302">
                Shop Product
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="389:2355" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I389:2355;389:2302">
                Shoping Cart
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="389:2356" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I389:2356;389:2302">
                Wishlist
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="389:2381" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I389:2381;389:2302">
                Compare
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="389:2357" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I389:2357;389:2302">
                Track Order
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="389:2358" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I389:2358;389:2302">
                Customer Help
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="389:2359" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I389:2359;389:2302">
                About Us
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="389:2580" data-name="Quick Links">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="389:2581">
            Download APp
          </p>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="385:2320" data-name="Links">
            <MobileApp className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" />
            <MobileApp className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" type="App Store" />
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="389:2419" data-name="Popular Tag">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[312px]" data-node-id="389:2420">
            Popular Tag
          </p>
          <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="389:2649" data-name="Tag">
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="389:2617" data-name="Row">
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="389:2399" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2399;389:2389">
                  Game
                </p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="389:2615" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2615;389:2389">
                  iPhone
                </p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="389:2618" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2618;389:2389">
                  TV
                </p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="389:2620" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2620;389:2389">
                  Asus Laptops
                </p>
              </div>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="389:2622" data-name="Row">
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="389:2623" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2623;389:2389">{`Macbook `}</p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="389:2624" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2624;389:2389">
                  SSD
                </p>
              </div>
              <div className="bg-[#303639] border border-solid border-white content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="389:2625" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2625;389:2391">{`Graphics Card `}</p>
              </div>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="389:2631" data-name="Row">
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="389:2632" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2632;389:2389">{`Power Bank `}</p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="389:2633" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2633;389:2389">
                  Smart TV
                </p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="389:2634" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2634;389:2389">
                  Speaker
                </p>
              </div>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="389:2640" data-name="Row">
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="389:2642" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2642;389:2389">
                  Tablet
                </p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="389:2643" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2643;389:2389">
                  Microwave
                </p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="389:2656" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I389:2656;389:2389">
                  Samsung
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex inset-[85.59%_0_0_0] items-start px-[300px] py-[24px]" data-node-id="385:2375" data-name="Copyright">
        <div aria-hidden className="absolute bg-[#191c1f] inset-0 pointer-events-none" />
        <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[1320px]" data-node-id="385:2377">
          Kinbo - eCommerce Template © 2021. Design by Templatecookie
        </p>
        <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_1px_0px_0px_#303639]" />
      </div>
    </div>
  );
}

function RegularEye({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="279:10677" data-name="Regular/Eye">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularEye} />
    </div>
  );
}

type AvatarProps = {
  className?: string;
  status?: "False";
};

function Avatar({ className, status = "False" }: AvatarProps) {
  return (
    <div className={className || "relative rounded-[100px] size-[176px]"} data-node-id="493:12296">
      <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[100px] size-full" src={imgStatusFalse} />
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

export default function Component34DasboardSetting() {
  return (
    <div className="bg-white content-stretch flex flex-col items-start relative size-full" data-node-id="478:17305" data-name="34_Dasboard_Setting">
      <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="478:17306" data-name="Navigation">
        <div className="content-stretch flex items-center justify-between px-[300px] py-[12px] relative shrink-0 w-[1920px]" data-node-id="I478:17306;305:2007" data-name="Top Nav">
          <div aria-hidden className="absolute bg-[#1b6392] inset-0 pointer-events-none" />
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I478:17306;305:2009">{`Welcome to Clicon online eCommerce store. `}</p>
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I478:17306;389:2810" data-name="Left Content">
            <div className="content-stretch flex gap-[12px] items-center justify-center relative shrink-0" data-node-id="I478:17306;305:2017" data-name="Follow us">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I478:17306;305:2018">
                Follow us:
              </p>
              <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="I478:17306;305:2019" data-name="Social Icon">
                <div className="relative shrink-0 size-[16px]" data-node-id="I478:17306;305:2020" data-name="Twitter">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTwitter} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I478:17306;305:2022" data-name="Facebook">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFacebook} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I478:17306;305:2025" data-name="Pinterest">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPinterest} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I478:17306;305:2027" data-name="Reddit">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgReddit} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I478:17306;305:2030" data-name="Youtube">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgYoutube} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I478:17306;305:2033" data-name="Instagram">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgInstagram} />
                </div>
              </div>
            </div>
            <div className="flex h-[28px] items-center justify-center relative shrink-0 w-0" data-node-id="I478:17306;305:2010">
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
        <div className="bg-[#1b6392] content-stretch flex items-center justify-between px-[300px] py-[20px] relative shrink-0 w-[1920px]" data-node-id="I478:17306;305:2036" data-name="Middle Nav">
          <Logo className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" state="White" />
          <div className="bg-white content-stretch drop-shadow-[0px_8px_16px_rgba(0,0,0,0.08)] flex gap-[8px] items-start px-[20px] py-[14px] relative rounded-[2px] shrink-0" data-node-id="I478:17306;305:2038">
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[578px]" data-node-id="I478:17306;305:2039">
              Search for anything...
            </p>
            <RegularMagnifyingGlass className="relative shrink-0 size-[20px]" />
          </div>
          <div className="content-stretch flex gap-[24px] items-center relative shrink-0" data-node-id="I478:17306;305:2041" data-name="Icons">
            <div className="relative shrink-0 size-[32px]" data-node-id="I478:17306;305:2042" data-name="ShoppingCartSimple">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgShoppingCartSimple} />
            </div>
            <div className="relative shrink-0 size-[32px]" data-node-id="I478:17306;305:2043" data-name="Heart">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart} />
            </div>
            <div className="relative shrink-0 size-[32px]" data-node-id="I478:17306;305:2044" data-name="Regular/User">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUser} />
            </div>
          </div>
        </div>
        <div className="bg-white content-stretch flex items-center justify-between px-[300px] py-[16px] relative shrink-0 w-[1920px]" data-node-id="I478:17306;305:2045" data-name="Bottom Nav">
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I478:17306;305:2046" data-name="Left Side">
            <Category className="h-[48px] relative shrink-0 w-[154px]" />
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I478:17306;305:2048" data-name="Track Order">
              <div className="relative shrink-0 size-[24px]" data-node-id="I478:17306;305:2049" data-name="Regular/MapPinLine">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMapPinLine} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I478:17306;305:2050">
                Track Order
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I478:17306;305:2051" data-name="Compare">
              <div className="relative shrink-0 size-[24px]" data-node-id="I478:17306;305:2052" data-name>
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={img} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I478:17306;305:2053">
                Compare
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I478:17306;305:2054" data-name="Customer Support">
              <div className="relative shrink-0 size-[24px]" data-node-id="I478:17306;305:2055" data-name="Regular/Headphones">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHeadphones} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I478:17306;305:2056">
                Customer Support
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I478:17306;305:2057" data-name="Need Help">
              <div className="relative shrink-0 size-[24px]" data-node-id="I478:17306;305:2058" data-name="Regular/Info">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularInfo} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I478:17306;305:2059">
                Need Help
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I478:17306;305:2060" data-name="Call Now">
            <div className="relative shrink-0 size-[28px]" data-node-id="I478:17306;305:2061" data-name="Regular/PhoneCall">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularPhoneCall} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] whitespace-nowrap" data-node-id="I478:17306;305:2062">
              +1-202-555-0104
            </p>
          </div>
        </div>
      </div>
      <div className="bg-[#f2f4f5] h-[72px] relative shrink-0 w-[1920px]" data-node-id="478:17307" data-name="Breadcrumb">
        <div className="-translate-y-1/2 absolute content-stretch flex gap-[8px] items-center justify-center left-[300px] top-1/2" data-node-id="I478:17307;391:6763" data-name="Breadcumb">
          <div className="relative shrink-0 size-[20px]" data-node-id="I478:17307;391:6789" data-name="Regular/House">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHouse} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I478:17307;391:6770">
            Home
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I478:17307;391:6786" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I478:17307;391:6775">
            User Account
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I478:17307;391:6792" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I478:17307;391:6780">
            Dashboard
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I478:17307;391:6795" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I478:17307;391:6785">{`Cards & Address`}</p>
        </div>
      </div>
      <div className="content-stretch flex gap-[72px] items-start pb-[72px] pt-[40px] px-[300px] relative shrink-0" data-node-id="493:12630" data-name="Dashboard">
        <div className="bg-white border border-[#e4e7e9] border-solid content-stretch drop-shadow-[0px_8px_20px_rgba(0,0,0,0.08)] flex flex-col items-start py-[16px] relative rounded-[4px] shrink-0" data-node-id="478:17309" data-name="Navigation Side-bar">
          <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:17309;457:10307" data-name="Dashboard/Nav/Item">
            <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:17309;457:10307;457:10277" data-name="Regular/Stack">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStack} />
            </div>
            <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:17309;457:10307;457:10260">
              Dashboard
            </p>
          </div>
          <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:17309;457:10330" data-name="Dashboard/Nav/Item">
            <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:17309;457:10330;457:10277" data-name="Regular/Stack">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStorefront} />
            </div>
            <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:17309;457:10330;457:10260">
              Order History
            </p>
          </div>
          <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:17309;457:10316" data-name="Dashboard/Nav/Item">
            <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:17309;457:10316;457:10277" data-name="Regular/Stack">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMapPinLine1} />
            </div>
            <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:17309;457:10316;457:10260">
              Track Order
            </p>
          </div>
          <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:17309;457:10351" data-name="Dashboard/Nav/Item">
            <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:17309;457:10351;457:10277" data-name="Regular/Stack">
              <div className="absolute inset-[0_0_0_-0.63%]">
                <img alt="" className="block max-w-none size-full" src={imgShoppingCartSimple1} />
              </div>
            </div>
            <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:17309;457:10351;457:10260">
              Shopping Cart
            </p>
          </div>
          <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:17309;457:10358" data-name="Dashboard/Nav/Item">
            <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:17309;457:10358;457:10277" data-name="Regular/Stack">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart1} />
            </div>
            <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:17309;457:10358;457:10260">
              Wishlist
            </p>
          </div>
          <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:17309;457:10365" data-name="Dashboard/Nav/Item">
            <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:17309;457:10365;457:10277" data-name="Regular/Stack">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowsCounterClockwise} />
            </div>
            <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:17309;457:10365;457:10260">
              Compare
            </p>
          </div>
          <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:17309;457:10337" data-name="Dashboard/Nav/Item">
            <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:17309;457:10337;457:10277" data-name="Regular/Stack">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularNotebook} />
            </div>
            <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:17309;457:10337;457:10260">{`Cards & Address`}</p>
          </div>
          <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:17309;478:10681" data-name="Dashboard/Nav/Item">
            <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:17309;478:10681;457:10277" data-name="Regular/Stack">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularClockClockwise} />
            </div>
            <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:17309;478:10681;457:10260">
              Browsing History
            </p>
          </div>
          <div className="bg-[#fa8232] h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:17309;457:10372" data-name="Dashboard/Nav/Item">
            <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:17309;457:10372;457:10296" data-name="Duotone/Stack">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneGear} />
            </div>
            <p className="[word-break:break-word] absolute font-['Public_Sans:SemiBold'] font-semibold leading-[20px] left-[56px] text-[14px] text-white top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:17309;457:10372;457:10291">
              Setting
            </p>
          </div>
          <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:17309;457:10379" data-name="Dashboard/Nav/Item">
            <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:17309;457:10379;457:10277" data-name="Regular/Stack">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularSignOut} />
            </div>
            <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:17309;457:10379;457:10260">
              Log-out
            </p>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="493:12629" data-name="Setting">
          <div className="bg-white border border-[#e4e7e9] border-solid h-[508px] overflow-clip relative rounded-[4px] shrink-0 w-[984px]" data-node-id="493:12317" data-name="Account Setting">
            <div className="absolute bg-white border border-[#e4e7e9] border-solid h-[52px] left-[-1px] rounded-tl-[4px] rounded-tr-[4px] top-[-1px] w-[984px]" data-node-id="484:12235" data-name="Heading">
              <p className="[word-break:break-word] absolute font-['Public_Sans:Medium'] font-medium leading-[20px] left-[23px] text-[#191c1f] text-[14px] top-[calc(50%-10px)] uppercase whitespace-nowrap" data-node-id="I484:12235;476:9566">
                Account Setting
              </p>
            </div>
            <div className="absolute bg-[#fa8232] content-stretch flex items-center justify-center left-[223px] px-[24px] rounded-[2px] top-[435px]" data-node-id="484:12237" data-name="Button">
              <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[14px] text-white tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I484:12237;289:752">
                Save Changes
              </p>
            </div>
            <div className="absolute content-stretch flex flex-col gap-[16px] items-start left-[223px] top-[75px]" data-node-id="493:12287" data-name="Input Field">
              <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="493:12286" data-name="Display & User-name">
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[360px]" data-node-id="484:12255" data-name="Display Name">
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="484:12254">
                    Display name
                  </p>
                  <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="484:12252" data-name="Input Field">
                    <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I484:12252;389:2251">
                      Kevin
                    </p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[360px]" data-node-id="493:12243" data-name="User Name">
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12244">
                    Username
                  </p>
                  <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12245" data-name="Input Field">
                    <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I493:12245;389:2251">
                      Display name
                    </p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="493:12285" data-name="Full Name & Email">
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[360px]" data-node-id="493:12247" data-name="Full Name">
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12248">
                    Full Name
                  </p>
                  <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12249" data-name="Input Field">
                    <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I493:12249;389:2251">
                      Kevin Gilbert
                    </p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[360px]" data-node-id="493:12251" data-name="Email">
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12252">
                    Email
                  </p>
                  <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12253" data-name="Input Field">
                    <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I493:12253;389:2251">
                      Kevin.gilbert@gmail.com
                    </p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="493:12284" data-name="Phone & Sec Email">
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[360px]" data-node-id="493:12255" data-name="Secondary Email">
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12256">
                    Secondary Email
                  </p>
                  <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12257" data-name="Input Field">
                    <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I493:12257;389:2251">
                      kevin12345@gmail.com
                    </p>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[360px]" data-node-id="493:12259" data-name="Phone">
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12260">
                    Phone Number
                  </p>
                  <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12261" data-name="Input Field">
                    <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I493:12261;389:2251">
                      +1-202-555-0118
                    </p>
                  </div>
                </div>
              </div>
              <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="493:12283" data-name="location">
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[360px]" data-node-id="493:12263" data-name="Country">
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12264">
                    Country/Region
                  </p>
                  <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-full" data-node-id="493:12267" data-name="Dropdown">
                    <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I493:12267;389:2958">
                      Bangladesh
                    </p>
                    <div className="-translate-y-1/2 absolute right-[15px] size-[16px] top-1/2" data-node-id="I493:12267;389:2959" data-name="Regular/CaretDown">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown2} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[172px]" data-node-id="493:12272" data-name="City">
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12273">
                    States
                  </p>
                  <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-full" data-node-id="493:12274" data-name="Dropdown">
                    <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I493:12274;389:2958">
                      Dhaka
                    </p>
                    <div className="-translate-y-1/2 absolute right-[15px] size-[16px] top-1/2" data-node-id="I493:12274;389:2959" data-name="Regular/CaretDown">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown2} />
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[172px]" data-node-id="493:12279" data-name="Zip Code">
                  <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12280">
                    Zip Code
                  </p>
                  <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12281" data-name="Input Field">
                    <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I493:12281;389:2251">
                      1207
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <Avatar className="absolute left-[23px] rounded-[100px] size-[176px] top-[75px]" />
          </div>
          <div className="content-stretch flex gap-[24px] items-start relative shrink-0" data-node-id="493:12628" data-name="Shipping & Billing Address">
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-center justify-center pb-[24px] relative rounded-[4px] shrink-0" data-node-id="493:12498" data-name="Billing Address">
              <div className="bg-white border border-[#e4e7e9] border-solid h-[52px] relative rounded-tl-[4px] rounded-tr-[4px] shrink-0 w-[480px]" data-node-id="493:12393" data-name="Heading">
                <p className="[word-break:break-word] absolute font-['Public_Sans:Medium'] font-medium leading-[20px] left-[23px] text-[#191c1f] text-[14px] top-[calc(50%-10px)] uppercase whitespace-nowrap" data-node-id="I493:12393;476:9566">
                  Billing Address
                </p>
              </div>
              <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="494:16945">
                <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="494:16944">
                  <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="494:16943">
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[208px]" data-node-id="493:12454" data-name="Secondary Email">
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12455">
                        First Name
                      </p>
                      <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12456" data-name="Input Field">
                        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I493:12456;389:2251">{`Kevin `}</p>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[208px]" data-node-id="493:12458" data-name="Secondary Email">
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12459">
                        Last Name
                      </p>
                      <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12460" data-name="Input Field">
                        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I493:12460;389:2251">
                          Gilbert
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[432px]" data-node-id="493:12462" data-name="Secondary Email">
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[0] relative shrink-0 text-[#191c1f] text-[0px] w-full" data-node-id="493:12463">
                      <span className="leading-[20px] text-[14px]">{`Company Name `}</span>
                      <span className="leading-[20px] text-[#5f6c72] text-[14px]">(Optional)</span>
                    </p>
                    <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12464" data-name="Input Field" />
                  </div>
                  <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-[432px]" data-node-id="493:12466" data-name="Secondary Email">
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12467">
                      Address
                    </p>
                    <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12468" data-name="Input Field">
                      <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I493:12468;389:2251">
                        Road No. 13/x, House no. 1320/C, Flat No. 5D
                      </p>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[431px]" data-node-id="493:12470" data-name="Country">
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12471">
                      Country
                    </p>
                    <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-full" data-node-id="493:12472" data-name="Dropdown">
                      <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I493:12472;389:2958">
                        Bangladesh
                      </p>
                      <div className="-translate-y-1/2 absolute right-[15px] size-[16px] top-1/2" data-node-id="I493:12472;389:2959" data-name="Regular/CaretDown">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown2} />
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[431px]" data-node-id="494:16997" data-name="Country">
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="494:16998">
                      Region/State
                    </p>
                    <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-full" data-node-id="494:16999" data-name="Dropdown">
                      <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#929fa5] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I494:16999;389:2958">
                        Select...
                      </p>
                      <div className="-translate-y-1/2 absolute right-[15px] size-[16px] top-1/2" data-node-id="I494:16999;389:2959" data-name="Regular/CaretDown">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown2} />
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="494:16942">
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[208px]" data-node-id="493:12477" data-name="State">
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12478">
                        City
                      </p>
                      <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-full" data-node-id="493:12479" data-name="Dropdown">
                        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I493:12479;389:2958">
                          Dhaka
                        </p>
                        <div className="-translate-y-1/2 absolute right-[15px] size-[16px] top-1/2" data-node-id="I493:12479;389:2959" data-name="Regular/CaretDown">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown2} />
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[208px]" data-node-id="493:12480" data-name="Zip Code">
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12481">
                        Zip Code
                      </p>
                      <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12482" data-name="Input Field">
                        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I493:12482;389:2251">
                          1207
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[432px]" data-node-id="493:12488" data-name="Email Address">
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12489">
                      Email
                    </p>
                    <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12490" data-name="Input Field">
                      <a className="[word-break:break-word] absolute block font-['Public_Sans:Regular'] font-normal leading-[0] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" href="mailto:kevin12345@gmail.com" data-node-id="I493:12490;389:2251" target="_blank">
                        <p className="cursor-pointer leading-[20px]">kevin12345@gmail.com</p>
                      </a>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[432px]" data-node-id="493:12492" data-name="Phone Number">
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12493">
                      Phone Number
                    </p>
                    <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12494" data-name="Input Field">
                      <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I493:12494;389:2251">
                        +1-202-555-0118
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-[#fa8232] content-stretch flex items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="493:12496" data-name="Button">
                  <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[14px] text-white tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I493:12496;289:752">
                    Save Changes
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-center justify-center pb-[24px] relative rounded-[4px] shrink-0" data-node-id="494:17004" data-name="Billing Address">
              <div className="bg-white border border-[#e4e7e9] border-solid h-[52px] relative rounded-tl-[4px] rounded-tr-[4px] shrink-0 w-[480px]" data-node-id="494:17005" data-name="Heading">
                <p className="[word-break:break-word] absolute font-['Public_Sans:Medium'] font-medium leading-[20px] left-[23px] text-[#191c1f] text-[14px] top-[calc(50%-10px)] uppercase whitespace-nowrap" data-node-id="I494:17005;476:9566">
                  Shipping Address
                </p>
              </div>
              <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="494:17006">
                <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0" data-node-id="494:17007">
                  <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="494:17008">
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[208px]" data-node-id="494:17009" data-name="Secondary Email">
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="494:17010">
                        First Name
                      </p>
                      <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="494:17011" data-name="Input Field">
                        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I494:17011;389:2251">{`Kevin `}</p>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[208px]" data-node-id="494:17012" data-name="Secondary Email">
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="494:17013">
                        Last Name
                      </p>
                      <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="494:17014" data-name="Input Field">
                        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I494:17014;389:2251">
                          Gilbert
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[432px]" data-node-id="494:17015" data-name="Secondary Email">
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[0] relative shrink-0 text-[#191c1f] text-[0px] w-full" data-node-id="494:17016">
                      <span className="leading-[20px] text-[14px]">{`Company Name `}</span>
                      <span className="leading-[20px] text-[#5f6c72] text-[14px]">(Optional)</span>
                    </p>
                    <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="494:17017" data-name="Input Field" />
                  </div>
                  <div className="content-stretch flex flex-col gap-[8px] items-start overflow-clip relative shrink-0 w-[432px]" data-node-id="494:17018" data-name="Secondary Email">
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="494:17019">
                      Address
                    </p>
                    <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="494:17020" data-name="Input Field">
                      <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I494:17020;389:2251">
                        Road No. 13/x, House no. 1320/C, Flat No. 5D
                      </p>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[431px]" data-node-id="494:17021" data-name="Country">
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="494:17022">
                      Country
                    </p>
                    <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-full" data-node-id="494:17023" data-name="Dropdown">
                      <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I494:17023;389:2958">
                        Bangladesh
                      </p>
                      <div className="-translate-y-1/2 absolute right-[15px] size-[16px] top-1/2" data-node-id="I494:17023;389:2959" data-name="Regular/CaretDown">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown2} />
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[431px]" data-node-id="494:17024" data-name="Country">
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="494:17025">
                      Region/State
                    </p>
                    <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-full" data-node-id="494:17026" data-name="Dropdown">
                      <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#929fa5] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I494:17026;389:2958">
                        Select...
                      </p>
                      <div className="-translate-y-1/2 absolute right-[15px] size-[16px] top-1/2" data-node-id="I494:17026;389:2959" data-name="Regular/CaretDown">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown2} />
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="494:17027">
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[208px]" data-node-id="494:17028" data-name="State">
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="494:17029">
                        City
                      </p>
                      <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-full" data-node-id="494:17030" data-name="Dropdown">
                        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I494:17030;389:2958">
                          Dhaka
                        </p>
                        <div className="-translate-y-1/2 absolute right-[15px] size-[16px] top-1/2" data-node-id="I494:17030;389:2959" data-name="Regular/CaretDown">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown2} />
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[208px]" data-node-id="494:17031" data-name="Zip Code">
                      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="494:17032">
                        Zip Code
                      </p>
                      <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="494:17033" data-name="Input Field">
                        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I494:17033;389:2251">
                          1207
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[432px]" data-node-id="494:17034" data-name="Email Address">
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="494:17035">
                      Email
                    </p>
                    <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="494:17036" data-name="Input Field">
                      <a className="[word-break:break-word] absolute block font-['Public_Sans:Regular'] font-normal leading-[0] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" href="mailto:kevin12345@gmail.com" data-node-id="I494:17036;389:2251" target="_blank">
                        <p className="cursor-pointer leading-[20px]">kevin12345@gmail.com</p>
                      </a>
                    </div>
                  </div>
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[432px]" data-node-id="494:17037" data-name="Phone Number">
                    <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="494:17038">
                      Phone Number
                    </p>
                    <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="494:17039" data-name="Input Field">
                      <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[11px] whitespace-nowrap" data-node-id="I494:17039;389:2251">
                        +1-202-555-0118
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-[#fa8232] content-stretch flex items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="494:17040" data-name="Button">
                  <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[14px] text-white tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I494:17040;289:752">
                    Save Changes
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-start justify-center pb-[24px] relative rounded-[4px] shrink-0" data-node-id="493:12618" data-name="Change Password">
            <div className="bg-white border border-[#e4e7e9] border-solid h-[52px] relative rounded-tl-[4px] rounded-tr-[4px] shrink-0 w-[984px]" data-node-id="493:12548" data-name="Heading">
              <p className="[word-break:break-word] absolute font-['Public_Sans:Medium'] font-medium leading-[20px] left-[23px] text-[#191c1f] text-[14px] top-[calc(50%-10px)] uppercase whitespace-nowrap" data-node-id="I493:12548;476:9566">
                Change Password
              </p>
            </div>
            <div className="content-stretch flex flex-col gap-[16px] items-start pl-[24px] relative shrink-0" data-node-id="493:12601" data-name="Input Feild">
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[936px]" data-node-id="493:12620" data-name="Order ID">
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12621">
                  Current Password
                </p>
                <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12622" data-name="Input Field">
                  <RegularEye className="-translate-y-1/2 absolute right-[15px] size-[20px] top-1/2" />
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[936px]" data-node-id="493:12602" data-name="Order ID">
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12603">
                  New Password
                </p>
                <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12604" data-name="Input Field">
                  <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#77878f] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I493:12604;429:7097">
                    8+ characters
                  </p>
                  <RegularEye className="-translate-y-1/2 absolute right-[15px] size-[20px] top-1/2" />
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[936px]" data-node-id="493:12605" data-name="Order ID">
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="493:12606">
                  Confirm Password
                </p>
                <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="493:12607" data-name="Input Field">
                  <RegularEye className="-translate-y-1/2 absolute right-[15px] size-[20px] top-1/2" />
                </div>
              </div>
            </div>
            <div className="content-stretch flex flex-col items-start pl-[24px] relative shrink-0" data-node-id="493:12619">
              <div className="bg-[#fa8232] content-stretch flex items-center justify-center px-[24px] relative rounded-[2px] shrink-0" data-node-id="493:12549" data-name="Button">
                <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[14px] text-white tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I493:12549;289:752">
                  Change Passowrd
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer className="h-[472px] relative shrink-0 w-[1920px]" />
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

These styles are contained in the design: Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/00: #FFFFFF, Secondary/700: #1B6392, Primary/500: #FA8232, Gray/500: #77878F, Gray/900: #191C1F, Body/Tiny/600: Font(family: "Public Sans", style: SemiBold, size: 12, weight: 600, lineHeight: 16, letterSpacing: 0), Body/Small/500: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Gray/50: #F2F4F5, Gray/600: #5F6C72, Body/Large/400: Font(family: "Public Sans", style: Regular, size: 18, weight: 400, lineHeight: 24, letterSpacing: 0), Secondary/500: #2DA5F3, Body/Small/600: Font(family: "Public Sans", style: SemiBold, size: 14, weight: 600, lineHeight: 20, letterSpacing: 0), Gray/100: #E4E7E9, Label/03: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Heading/07: Font(family: "Public Sans", style: Bold, size: 14, weight: 700, lineHeight: 48, letterSpacing: 1.2000000476837158), Gray/700: #475156, Gray/300: #ADB7BC, Gray/400: #929FA5, Body/Large/500: Font(family: "Public Sans", style: Medium, size: 18, weight: 500, lineHeight: 24, letterSpacing: 0), Body/Medium/400: Font(family: "Public Sans", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0), Body/Medium/500: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Label/02: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Warning/500: #EBC80C, Gray/800: #303639.

Images and SVGs will be stored as constants, e.g. const image = `<asset file name>`, where assetPathPrefix is declared once at the top of the code and every asset URL interpolates it. These constants will be used in the code as the source for the image, ex: <img src={image} />. Image assets are stored on a remote server for 7 days and can be fetched using the provided URLs until they expire.
