## Figma reference code

```tsx
const imgGroup = `../../assets/312cb264d7f5dd30dfc81cd70ad383cb5d06288fd152b03f48fbd97d5b9ace79.svg`;
const imgGroup1 = `../../assets/5ca4d6c7a9573829db98e6a9aee7c93986b42549502dbbd9b3e059c6a357bcc3.svg`;
const imgIcon = `../../assets/5f841f3484d9930d7bb72f30bf99a6b4af2d11ffde746eb9afe687ef7d6afe07.svg`;
const imgDevider = `../../assets/33a20e443884ef5a70d758d84eb48c39e5322593fbf6af63ab6d4112d76c75b4.svg`;
const imgRegularArrowRight = `../../assets/3dc101ccc88cdfd466f0e7370d7cdffea066a33b1aa468d06206c8e484d641e5.svg`;
const imgDuotoneCheck = `../../assets/5a8764cb8f5b1fec3edcf55e3d15cd262017539771041ffcdb8d633da3a5675f.svg`;
const imgRegularEye = `../../assets/8cf1bc34f35bd5e3ea0b5c331b8d35c0ef2b43a402b0a6b5b2f1e6bc2e4a4847.svg`;
const imgRegularCaretDown = `../../assets/6a7d698625ced040c92fcb0178b5778cd8729b91c3767affa28700d8d27c4ea3.svg`;
const imgRegularMagnifyingGlass = `../../assets/a7c052acc4b46c43ad21a313a481f7c8ff7acf0e0acaa858aeec542577c5ffc4.svg`;
const imgIcon1 = `../../assets/44aa255ea010a1da876bba390bada667cfc90fea3ca6f57f2d8bcf7d9327d982.svg`;
const imgRegularCaretDown1 = `../../assets/4cce9c3fb333c8cdae524dc4459413cea32fe57981598a2d2aec8fbb025bfb68.svg`;
const imgGoogle = `../../assets/a8e15ea3333fcae57f183ad74125344955110a7d989ce61826e7d5d430c22d8d.png`;
const imgTwitter = `../../assets/1d770b77d90027041136083005a7b364afa98e62bffbc8f631720413d5966e2f.svg`;
const imgFacebook = `../../assets/3a4f868b761886a83bb89c662a3c7af7ffbe8322d78f2e080a4d5677586dad81.svg`;
const imgPinterest = `../../assets/ce4e96770a46ff4d7165adf7d14dd3ec34eeb82f9996112f8b1bd5e31f549d72.svg`;
const imgReddit = `../../assets/09a1d6faca4bc53bb69be9bdfa131a2a26019f49f2b153c8ae99bdf538d6a819.svg`;
const imgYoutube = `../../assets/ca5671ffe88ee2d2ce800263c2cf02245965567e78b40f922df16e4f3a8e295a.svg`;
const imgInstagram = `../../assets/95a9f29e31ef3d1c89359bf08edaa1f83c936f87e7b47a285f252471945c1c12.svg`;
const imgLine1 = `../../assets/ae5aa9edcf1cd4b5c91ae37b02ad0568e8aeddf2ef6db7f3ae8981a833a835d2.svg`;
const imgShoppingCartSimple = `../../assets/42f0a15fbd864f9cbbda6ccc3b4426d6bb4992be4024cf8bcda837c561089a75.svg`;
const imgVector = `../../assets/3e01739aeb83a39081c4139ccc8647d83b2cfe1d132f1d5eee7d7e612b820a87.svg`;
const imgVector1 = `../../assets/01c62f784cf66afd74992392b2bfc1a78f8ec8a343f784e29296281c1fe96417.svg`;
const imgHeart = `../../assets/490c9833363228071377b0979413fc851287ed6d5bdd19aa4bae421cbd284408.svg`;
const imgRegularUser = `../../assets/785afdecf71fb476b1db4ded1e03a802d5dcb7be773d94c7a581ff55632387dd.svg`;
const imgRegularMapPinLine = `../../assets/f830eaf74ceb1ae61c8b7e16923816f9552272f619b776f88daf393a76f9ab15.svg`;
const imgDuotoneArrowsCounterClockwise = `../../assets/e42f45982d0cd26d4d10c5940412b3419034b431c1cbe904a55ecb8bd6c4c6eb.svg`;
const imgRegularHeadphones = `../../assets/cd65e314a74349d23586161783b6438125459f49855df7056935c5db398d45c6.svg`;
const imgRegularInfo = `../../assets/6a0e3828459c7d547540513b54da87c84ea2e3f060cfd0d73e6f60a5da0bf399.svg`;
const imgRegularPhoneCall = `../../assets/ca111b0f20f663b0e2fa2ac5b2994720c73e383c5666bf3c783f54919acd6dab.svg`;
const imgRegularHouse = `../../assets/4bee98d8bf080308de78143adcb09cd6fb693ec75d55c57e1269a1a3bfeec421.svg`;
const imgRegularCaretRight = `../../assets/9cea55359769e9cd317efd5b7fbb95cc06d2be2158bcd7d15a30534f525c2160.svg`;
const imgRegularArrowRight1 = `../../assets/cc157ac91239e0b1cd24b237f29efbfe64bbec5dd0f69ab9a1e6736ec243f85d.svg`;
const imgLine20 = `../../assets/f081a36037d9a07e35c740c6f16fb6dae95e1b685a19dc8e1d3d7ba7f0e70b6b.svg`;
const imgApple = `../../assets/8fb3f4e65ff5c6a70813694d70412281acc7cc0237ea9fc2892439f8b1cb24b3.svg`;
const imgLine29 = `../../assets/786f8910823616651bc20d513ed55fb14d7504307f07d33bae43c7b5f33b6111.svg`;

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

type FromElementsProps = {
  className?: string;
  status?: "Active";
  type?: "Checkbox";
};

function FromElements({ className, status = "Active", type = "Checkbox" }: FromElementsProps) {
  return (
    <div className={className || "bg-[#fa8232] relative rounded-[2px] size-[20px]"} data-node-id="391:6966">
      <div className="absolute left-[3px] size-[14px] top-[3px]" data-node-id="391:6956" data-name="Duotone/Check">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneCheck} />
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

export default function Component19SignUp() {
  return (
    <div className="bg-white content-stretch flex flex-col items-start relative size-full" data-node-id="429:8800" data-name="19_Sign Up">
      <div className="content-stretch flex flex-col items-start relative shrink-0" data-node-id="429:8801" data-name="Navigation">
        <div className="content-stretch flex items-center justify-between px-[300px] py-[12px] relative shrink-0 w-[1920px]" data-node-id="I429:8801;305:2007" data-name="Top Nav">
          <div aria-hidden className="absolute bg-[#1b6392] inset-0 pointer-events-none" />
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I429:8801;305:2009">{`Welcome to Clicon online eCommerce store. `}</p>
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I429:8801;389:2810" data-name="Left Content">
            <div className="content-stretch flex gap-[12px] items-center justify-center relative shrink-0" data-node-id="I429:8801;305:2017" data-name="Follow us">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I429:8801;305:2018">
                Follow us:
              </p>
              <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="I429:8801;305:2019" data-name="Social Icon">
                <div className="relative shrink-0 size-[16px]" data-node-id="I429:8801;305:2020" data-name="Twitter">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTwitter} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I429:8801;305:2022" data-name="Facebook">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFacebook} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I429:8801;305:2025" data-name="Pinterest">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPinterest} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I429:8801;305:2027" data-name="Reddit">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgReddit} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I429:8801;305:2030" data-name="Youtube">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgYoutube} />
                </div>
                <div className="relative shrink-0 size-[16px]" data-node-id="I429:8801;305:2033" data-name="Instagram">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgInstagram} />
                </div>
              </div>
            </div>
            <div className="flex h-[28px] items-center justify-center relative shrink-0 w-0" data-node-id="I429:8801;305:2010">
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
        <div className="bg-[#1b6392] content-stretch flex items-center justify-between px-[300px] py-[20px] relative shrink-0 w-[1920px]" data-node-id="I429:8801;305:2036" data-name="Middle Nav">
          <Logo className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" state="White" />
          <div className="bg-white content-stretch drop-shadow-[0px_8px_16px_rgba(0,0,0,0.08)] flex gap-[8px] items-start px-[20px] py-[14px] relative rounded-[2px] shrink-0" data-node-id="I429:8801;305:2038">
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[578px]" data-node-id="I429:8801;305:2039">
              Search for anything...
            </p>
            <RegularMagnifyingGlass className="relative shrink-0 size-[20px]" />
          </div>
          <div className="content-stretch flex gap-[24px] items-center relative shrink-0" data-node-id="I429:8801;305:2041" data-name="Icons">
            <div className="relative shrink-0 size-[32px]" data-node-id="I429:8801;305:2042" data-name="ShoppingCartSimple">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgShoppingCartSimple} />
              <div className="absolute bottom-[9.38%] left-1/4 right-[62.5%] top-[78.13%]" data-node-id="I429:8801;305:2042;316:1609" data-name="Vector">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector} />
              </div>
              <div className="absolute inset-[78.13%_21.88%_9.38%_65.63%]" data-node-id="I429:8801;305:2042;316:1610" data-name="Vector">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector} />
              </div>
              <div className="absolute inset-[12.5%_13.4%_31.25%_3.13%]" data-node-id="I429:8801;305:2042;316:1611" data-name="Vector">
                <div className="absolute inset-[-5.56%_-3.74%]">
                  <img alt="" className="block max-w-none size-full" src={imgVector1} />
                </div>
              </div>
              <div className="absolute bg-white border-[#1b6392] border-[1.5px] border-solid content-stretch flex flex-col items-start py-[2px] right-[-4px] rounded-[100px] top-[-4px]" data-node-id="I429:8801;305:2042;316:1612">
                <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[#1b6392] text-[12px] text-center w-[20px]" data-node-id="I429:8801;305:2042;316:1613">
                  2
                </p>
              </div>
            </div>
            <div className="relative shrink-0 size-[32px]" data-node-id="I429:8801;305:2043" data-name="Heart">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart} />
            </div>
            <div className="relative shrink-0 size-[32px]" data-node-id="I429:8801;305:2044" data-name="Regular/User">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUser} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex items-center justify-between px-[300px] py-[16px] relative shrink-0 w-[1920px]" data-node-id="I429:8801;305:2045" data-name="Bottom Nav">
          <div aria-hidden className="absolute bg-white inset-0 pointer-events-none" />
          <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I429:8801;305:2046" data-name="Left Side">
            <Category className="h-[48px] relative shrink-0 w-[154px]" />
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I429:8801;305:2048" data-name="Track Order">
              <div className="relative shrink-0 size-[24px]" data-node-id="I429:8801;305:2049" data-name="Regular/MapPinLine">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMapPinLine} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I429:8801;305:2050">
                Track Order
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I429:8801;305:2051" data-name="Compare">
              <div className="relative shrink-0 size-[24px]" data-node-id="I429:8801;305:2052" data-name="Duotone/ArrowsCounterClockwise">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneArrowsCounterClockwise} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I429:8801;305:2053">
                Compare
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I429:8801;305:2054" data-name="Customer Support">
              <div className="relative shrink-0 size-[24px]" data-node-id="I429:8801;305:2055" data-name="Regular/Headphones">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHeadphones} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I429:8801;305:2056">
                Customer Support
              </p>
            </div>
            <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I429:8801;305:2057" data-name="Need Help">
              <div className="relative shrink-0 size-[24px]" data-node-id="I429:8801;305:2058" data-name="Regular/Info">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularInfo} />
              </div>
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I429:8801;305:2059">
                Need Help
              </p>
            </div>
          </div>
          <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I429:8801;305:2060" data-name="Call Now">
            <div className="relative shrink-0 size-[28px]" data-node-id="I429:8801;305:2061" data-name="Regular/PhoneCall">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularPhoneCall} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] whitespace-nowrap" data-node-id="I429:8801;305:2062">
              +1-202-555-0104
            </p>
          </div>
          <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_-1px_0px_0px_#e4e7e9]" />
        </div>
      </div>
      <div className="bg-[#f2f4f5] h-[72px] relative shrink-0 w-[1920px]" data-node-id="429:8802" data-name="Breadcrumb">
        <div className="-translate-y-1/2 absolute content-stretch flex gap-[8px] items-center justify-center left-[300px] top-1/2" data-node-id="I429:8802;391:6763" data-name="Breadcumb">
          <div className="relative shrink-0 size-[20px]" data-node-id="I429:8802;391:6789" data-name="Regular/House">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHouse} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I429:8802;391:6770">
            Home
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I429:8802;391:6786" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I429:8802;391:6821">
            User Account
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I429:8802;391:6822" data-name="Regular/CaretRight">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I429:8802;391:6785">
            Sign Up
          </p>
        </div>
      </div>
      <div className="content-stretch flex items-start px-[748px] py-[100px] relative shrink-0" data-node-id="429:9129">
        <div className="bg-white border border-[#e4e7e9] border-solid h-[744px] overflow-clip relative rounded-[4px] shadow-[0px_8px_40px_0px_rgba(0,0,0,0.12)] shrink-0 w-[424px]" data-node-id="429:8804" data-name="Login">
          <div className="absolute content-stretch flex flex-col gap-[16px] items-start left-[31px] top-[83px]" data-node-id="I429:8804;429:8297" data-name="From">
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[360px]" data-node-id="I429:8804;429:8298" data-name="Order ID">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="I429:8804;429:8299">
                Name
              </p>
              <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="I429:8804;429:8300" data-name="Input Field" />
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[360px]" data-node-id="I429:8804;429:8334" data-name="Order ID">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="I429:8804;429:8335">
                Email Address
              </p>
              <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="I429:8804;429:8336" data-name="Input Field" />
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[360px]" data-node-id="I429:8804;429:8301" data-name="Order ID">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="I429:8804;429:8302">
                Password
              </p>
              <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="I429:8804;429:8303" data-name="Input Field">
                <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#77878f] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I429:8804;429:8303;429:7097">
                  8+ characters
                </p>
                <RegularEye className="-translate-y-1/2 absolute right-[15px] size-[20px] top-1/2" />
              </div>
            </div>
            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-[360px]" data-node-id="I429:8804;429:8338" data-name="Order ID">
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] w-full" data-node-id="I429:8804;429:8339">
                Confirm Password
              </p>
              <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-full" data-node-id="I429:8804;429:8340" data-name="Input Field">
                <RegularEye className="-translate-y-1/2 absolute right-[15px] size-[20px] top-1/2" />
              </div>
            </div>
            <div className="content-stretch flex gap-[8px] items-start relative shrink-0" data-node-id="I429:8804;429:9269" data-name="Check-box">
              <FromElements className="bg-[#fa8232] relative rounded-[2px] shrink-0 size-[20px]" />
              <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[0] relative shrink-0 text-[#475156] text-[0px] w-[332px]" data-node-id="I429:8804;429:9271">
                <span className="leading-[20px] text-[14px]">{`Are you agree to Clicon `}</span>
                <span className="font-['Public_Sans:Medium'] font-medium leading-[20px] text-[#2da5f3] text-[14px]">Terms of Condition</span>
                <span className="leading-[20px] text-[14px]">{` and `}</span>
                <span className="font-['Public_Sans:Medium'] font-medium leading-[20px] text-[#2da5f3] text-[14px]">{`Privacy Policy. `}</span>
              </p>
            </div>
          </div>
          <div className="absolute bg-[#fa8232] content-stretch flex gap-[8px] items-center justify-center left-[31px] px-[24px] rounded-[2px] top-[507px] w-[360px]" data-node-id="I429:8804;429:8304" data-name="Button">
            <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[48px] relative shrink-0 text-[14px] text-white tracking-[0.168px] uppercase whitespace-nowrap" data-node-id="I429:8804;429:8304;289:762">
              Sign up
            </p>
            <div className="relative shrink-0 size-[20px]" data-node-id="I429:8804;429:8304;289:763" data-name="Regular/ArrowRight">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowRight1} />
            </div>
          </div>
          <div className="absolute content-stretch flex flex-col gap-[12px] items-start left-[31px] top-[579px]" data-node-id="I429:8804;429:8305" data-name="Or login with">
            <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="I429:8804;429:8306" data-name="Don't have account">
              <div className="col-1 h-0 ml-0 mt-[10px] relative row-1 w-[360px]" data-node-id="I429:8804;429:8307">
                <div className="absolute inset-[-1px_0_0_0]">
                  <img alt="" className="block max-w-none size-full" src={imgLine20} />
                </div>
              </div>
              <div className="bg-white col-1 content-stretch flex items-start ml-[165px] mt-0 px-[8px] relative row-1" data-node-id="I429:8804;429:8308" data-name="Label">
                <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] whitespace-nowrap" data-node-id="I429:8804;429:8309">
                  or
                </p>
              </div>
            </div>
            <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-[360px]" data-node-id="I429:8804;429:8310" data-name="Login/register with">
              <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[calc(50%+0.5px)] text-[#475156] text-[14px] text-center top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I429:8804;429:8310;429:7749">
                Sign up with Google
              </p>
              <div className="-translate-y-1/2 absolute left-[15px] size-[20px] top-1/2" data-node-id="I429:8804;429:8310;429:7757" data-name="Google">
                <img alt="" className="absolute inset-0 max-w-none object-contain pointer-events-none size-full" src={imgGoogle} />
              </div>
            </div>
            <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] relative rounded-[2px] shrink-0 w-[360px]" data-node-id="I429:8804;429:8311" data-name="Login/register with">
              <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[calc(50%+0.5px)] text-[#475156] text-[14px] text-center top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I429:8804;429:8311;429:7755">
                Sign up with Apple
              </p>
              <div className="-translate-y-1/2 absolute left-[15px] size-[20px] top-1/2" data-node-id="I429:8804;429:8311;429:7758" data-name="Apple">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgApple} />
              </div>
            </div>
          </div>
          <div className="absolute h-0 left-[-1px] top-[59px] w-[424px]" data-node-id="I429:8804;510:15395">
            <div className="absolute inset-[-1px_0_0_0]">
              <img alt="" className="block max-w-none size-full" src={imgLine29} />
            </div>
          </div>
          <div className="absolute content-stretch flex items-start left-[-1px] top-[-1px]" data-node-id="I429:8804;510:15396" data-name="Tab">
            <div className="content-stretch flex items-start py-[16px] relative shrink-0" data-node-id="I429:8804;510:15398" data-name="Tab">
              <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[28px] relative shrink-0 text-[#77878f] text-[20px] text-center w-[212px]" data-node-id="I429:8804;510:15398;429:8272">
                Sign In
              </p>
            </div>
            <div className="content-stretch flex items-start py-[16px] relative shrink-0" data-node-id="I429:8804;510:15397" data-name="Tab">
              <div aria-hidden className="absolute bg-white inset-0 pointer-events-none" />
              <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[28px] relative shrink-0 text-[#191c1f] text-[20px] text-center w-[212px]" data-node-id="I429:8804;510:15397;429:8276">
                Sign Up
              </p>
              <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_-1px_0px_0px_0px_#e4e7e9,inset_0px_1px_0px_0px_#e4e7e9,inset_0px_-3px_0px_0px_#fa8232]" />
            </div>
          </div>
        </div>
      </div>
      <Footer className="h-[472px] relative shrink-0 w-[1920px]" />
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

These styles are contained in the design: Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/00: #FFFFFF, Secondary/700: #1B6392, Primary/500: #FA8232, Gray/500: #77878F, Gray/900: #191C1F, Body/Tiny/600: Font(family: "Public Sans", style: SemiBold, size: 12, weight: 600, lineHeight: 16, letterSpacing: 0), Body/Small/500: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Gray/50: #F2F4F5, Gray/600: #5F6C72, Body/Large/400: Font(family: "Public Sans", style: Regular, size: 18, weight: 400, lineHeight: 24, letterSpacing: 0), Secondary/500: #2DA5F3, Gray/100: #E4E7E9, Gray/700: #475156, Heading/07: Font(family: "Public Sans", style: Bold, size: 14, weight: 700, lineHeight: 48, letterSpacing: 1.2000000476837158), Body/XL/600: Font(family: "Public Sans", style: SemiBold, size: 20, weight: 600, lineHeight: 28, letterSpacing: 0), Dropdown Shadow: Effect(type: DROP_SHADOW, color: #0000001F, offset: (0, 8), radius: 40, spread: 0), Body/Large/500: Font(family: "Public Sans", style: Medium, size: 18, weight: 500, lineHeight: 24, letterSpacing: 0), Gray/300: #ADB7BC, Body/Medium/400: Font(family: "Public Sans", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0), Body/Medium/500: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Label/02: Font(family: "Public Sans", style: Medium, size: 16, weight: 500, lineHeight: 24, letterSpacing: 0), Gray/400: #929FA5, Warning/500: #EBC80C, Gray/800: #303639.
