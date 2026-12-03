## Figma reference code

```tsx
const imgGroup = `../../assets/312cb264d7f5dd30dfc81cd70ad383cb5d06288fd152b03f48fbd97d5b9ace79.svg`;
const imgGroup1 = `../../assets/5ca4d6c7a9573829db98e6a9aee7c93986b42549502dbbd9b3e059c6a357bcc3.svg`;
const imgIcon = `../../assets/5f841f3484d9930d7bb72f30bf99a6b4af2d11ffde746eb9afe687ef7d6afe07.svg`;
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

export default function Footer() {
  return (
    <div className="relative size-full" data-node-id="494:17760" data-name="Footer">
      <div className="absolute bg-[#191c1f] content-stretch flex gap-[24px] inset-[0_0_14.41%_0] items-start px-[300px] py-[72px]" data-node-id="I494:17760;385:2280" data-name="Footer">
        <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0" data-node-id="I494:17760;385:2281" data-name="Clicon eCommerce">
          <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I494:17760;385:2378" data-name="Logo">
            <div className="relative shrink-0 size-[48px]" data-node-id="I494:17760;385:2378;305:1698" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[40px] relative shrink-0 text-[32px] text-white tracking-[-0.64px] whitespace-nowrap" data-node-id="I494:17760;385:2378;305:1690">
              CLICON
            </p>
          </div>
          <div className="[word-break:break-word] content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:17760;385:2287" data-name="Contact Info">
            <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0" data-node-id="I494:17760;385:2288" data-name="Phone Number">
              <p className="font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[312px]" data-node-id="I494:17760;385:2289">
                Customer Supports:
              </p>
              <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[18px] text-white w-[312px]" data-node-id="I494:17760;385:2290">
                (629) 555-0129
              </p>
            </div>
            <p className="font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#adb7bc] text-[16px] w-[248px]" data-node-id="I494:17760;385:2291">
              4517 Washington Ave. Manchester, Kentucky 39495
            </p>
            <p className="font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white w-[312px]" data-node-id="I494:17760;385:2292">
              info@kinbo.com
            </p>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:17760;385:2293" data-name="Top Category">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I494:17760;385:2294">
            Top Category
          </p>
          <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I494:17760;389:2319" data-name="Item">
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2317" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:17760;389:2317;389:2302">{`Computer & Laptop`}</p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2320" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:17760;389:2320;389:2302">
                SmartPhone
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2322" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:17760;389:2322;389:2302">
                Headphone
              </p>
            </div>
            <div className="content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2324" data-name="Footer Links">
              <div className="h-0 relative shrink-0 w-[24px]" data-node-id="I494:17760;389:2324;389:2312" data-name="Devider">
                <div className="absolute inset-[-2px_0_0_0]">
                  <img alt="" className="block max-w-none size-full" src={imgDevider} />
                </div>
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2324;389:2313">
                Accessories
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2326" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:17760;389:2326;389:2302">{`Camera & Photo`}</p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2328" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:17760;389:2328;389:2302">{`TV & Homes`}</p>
            </div>
            <div className="bg-[#191c1f] content-stretch flex gap-[8px] items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2375" data-name="Button">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#ebc80c] text-[14px] whitespace-nowrap" data-node-id="I494:17760;389:2375;312:1520">
                Browse All Product
              </p>
              <div className="relative shrink-0 size-[20px]" data-node-id="I494:17760;389:2375;312:1526" data-name="Regular/ArrowRight">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight} />
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:17760;389:2351" data-name="Quick Links">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I494:17760;389:2352">
            Quick links
          </p>
          <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="I494:17760;389:2353" data-name="Item">
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2354" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:17760;389:2354;389:2302">
                Shop Product
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2355" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:17760;389:2355;389:2302">
                Shoping Cart
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2356" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:17760;389:2356;389:2302">
                Wishlist
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2381" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:17760;389:2381;389:2302">
                Compare
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2357" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:17760;389:2357;389:2302">
                Track Order
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2358" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:17760;389:2358;389:2302">
                Customer Help
              </p>
            </div>
            <div className="content-stretch flex items-center py-[6px] relative shrink-0" data-node-id="I494:17760;389:2359" data-name="Footer Links">
              <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#929fa5] text-[14px] whitespace-nowrap" data-node-id="I494:17760;389:2359;389:2302">
                About Us
              </p>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="I494:17760;389:2580" data-name="Quick Links">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[200px]" data-node-id="I494:17760;389:2581">
            Download APp
          </p>
          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0" data-node-id="I494:17760;385:2320" data-name="Links">
            <MobileApp className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" />
            <MobileApp className="bg-[#303639] content-stretch flex gap-[16px] items-center justify-center px-[20px] py-[16px] relative rounded-[3px] shrink-0" type="App Store" />
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[18px] items-start relative shrink-0" data-node-id="I494:17760;389:2419" data-name="Popular Tag">
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[24px] relative shrink-0 text-[16px] text-white uppercase w-[312px]" data-node-id="I494:17760;389:2420">
            Popular Tag
          </p>
          <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0" data-node-id="I494:17760;389:2649" data-name="Tag">
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I494:17760;389:2617" data-name="Row">
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:17760;389:2399" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2399;389:2389">
                  Game
                </p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:17760;389:2615" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2615;389:2389">
                  iPhone
                </p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:17760;389:2618" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2618;389:2389">
                  TV
                </p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:17760;389:2620" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2620;389:2389">
                  Asus Laptops
                </p>
              </div>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I494:17760;389:2622" data-name="Row">
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:17760;389:2623" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2623;389:2389">{`Macbook `}</p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:17760;389:2624" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2624;389:2389">
                  SSD
                </p>
              </div>
              <div className="bg-[#303639] border border-solid border-white content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:17760;389:2625" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2625;389:2391">{`Graphics Card `}</p>
              </div>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I494:17760;389:2631" data-name="Row">
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:17760;389:2632" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2632;389:2389">{`Power Bank `}</p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:17760;389:2633" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2633;389:2389">
                  Smart TV
                </p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:17760;389:2634" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2634;389:2389">
                  Speaker
                </p>
              </div>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I494:17760;389:2640" data-name="Row">
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:17760;389:2642" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2642;389:2389">
                  Tablet
                </p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:17760;389:2643" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2643;389:2389">
                  Microwave
                </p>
              </div>
              <div className="border border-[#303639] border-solid content-stretch flex items-center justify-center px-[12px] py-[6px] relative rounded-[2px] shrink-0" data-node-id="I494:17760;389:2656" data-name="Tag">
                <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I494:17760;389:2656;389:2389">
                  Samsung
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex inset-[85.59%_0_0_0] items-start px-[300px] py-[24px]" data-node-id="I494:17760;385:2375" data-name="Copyright">
        <div aria-hidden className="absolute bg-[#191c1f] inset-0 pointer-events-none" />
        <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#adb7bc] text-[14px] text-center w-[1320px]" data-node-id="I494:17760;385:2377">
          Kinbo - eCommerce Template © 2021. Design by Templatecookie
        </p>
        <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_1px_0px_0px_#303639]" />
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

These styles are contained in the design: Primary/500: #FA8232, Gray/00: #FFFFFF, Gray/500: #77878F, Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Body/Large/500: Font(family: "Public Sans", style: Medium, size: 18, weight: 500, lineHeight: 24, letterSpacing: 0), Gray/300: #ADB7BC, Body/Medium/400: Font(family: "Public Sans", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0), Body/Medium/500: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Label/02: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Gray/400: #929FA5, Body/Small/500: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Warning/500: #EBC80C, Gray/900: #191C1F, Gray/800: #303639.
