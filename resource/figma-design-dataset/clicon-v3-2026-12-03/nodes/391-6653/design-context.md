## Figma reference code

```tsx
const imgRegularCaretDown = `../../assets/6a7d698625ced040c92fcb0178b5778cd8729b91c3767affa28700d8d27c4ea3.svg`;
const imgRegularMagnifyingGlass = `../../assets/a7c052acc4b46c43ad21a313a481f7c8ff7acf0e0acaa858aeec542577c5ffc4.svg`;
const imgIcon = `../../assets/44aa255ea010a1da876bba390bada667cfc90fea3ca6f57f2d8bcf7d9327d982.svg`;
const imgRegularCaretDown1 = `../../assets/4cce9c3fb333c8cdae524dc4459413cea32fe57981598a2d2aec8fbb025bfb68.svg`;
const imgTwitter = `../../assets/1d770b77d90027041136083005a7b364afa98e62bffbc8f631720413d5966e2f.svg`;
const imgFacebook = `../../assets/2d11b54a530a4363e6121f198feb89f8752766d998693a727e0b9856c5c6d8d9.svg`;
const imgPinterest = `../../assets/116a5fb5117072dc15bc185f956daf055a4210a6d1876ee1495cba1c001a21dd.svg`;
const imgReddit = `../../assets/9a457ca1ab58a6ffc162c07b9a21ac352714ce8a6bf5a1ab9999e1667e3ef7ee.svg`;
const imgYoutube = `../../assets/ca5671ffe88ee2d2ce800263c2cf02245965567e78b40f922df16e4f3a8e295a.svg`;
const imgInstagram = `../../assets/250ebfd3c367c1eb7963366103a93188b9f38d5917aaa4f383d8b51e9fe05530.svg`;
const imgLine1 = `../../assets/ae5aa9edcf1cd4b5c91ae37b02ad0568e8aeddf2ef6db7f3ae8981a833a835d2.svg`;
const imgShoppingCartSimple = `../../assets/42f0a15fbd864f9cbbda6ccc3b4426d6bb4992be4024cf8bcda837c561089a75.svg`;
const imgVector = `../../assets/3e01739aeb83a39081c4139ccc8647d83b2cfe1d132f1d5eee7d7e612b820a87.svg`;
const imgVector1 = `../../assets/01c62f784cf66afd74992392b2bfc1a78f8ec8a343f784e29296281c1fe96417.svg`;
const imgHeart = `../../assets/490c9833363228071377b0979413fc851287ed6d5bdd19aa4bae421cbd284408.svg`;
const imgRegularUser = `../../assets/785afdecf71fb476b1db4ded1e03a802d5dcb7be773d94c7a581ff55632387dd.svg`;
const imgRegularMapPinLine = `../../assets/f830eaf74ceb1ae61c8b7e16923816f9552272f619b776f88daf393a76f9ab15.svg`;
const imgDuotoneArrowsCounterClockwise = `../../assets/e42f45982d0cd26d4d10c5940412b3419034b431c1cbe904a55ecb8bd6c4c6eb.svg`;
const imgRegularHeadphones = `../../assets/cd65e314a74349d23586161783b6438125459f49855df7056935c5db398d45c6.svg`;
const imgRegularInfo = `../../assets/1b8d3cfd704c40b0e28b02d7d86eb18561c3d55936fd69d1e131cb11ce8fa950.svg`;
const imgRegularPhoneCall = `../../assets/ca111b0f20f663b0e2fa2ac5b2994720c73e383c5666bf3c783f54919acd6dab.svg`;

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
  state?: "White";
};

function Logo({ className, mobile = "False", state = "White" }: LogoProps) {
  return (
    <div className={className || "content-stretch flex gap-[8px] items-center justify-center relative"} data-node-id="305:1716">
      <div className="relative shrink-0 size-[48px]" data-node-id="305:1717" data-name="Icon">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
      </div>
      <p className="[word-break:break-word] font-['Public_Sans:Bold'] font-bold leading-[40px] relative shrink-0 text-[32px] text-white tracking-[-0.64px] whitespace-nowrap" data-node-id="305:1722">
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

export default function Navigation() {
  return (
    <div className="content-stretch flex flex-col items-start relative size-full" data-node-id="391:6653" data-name="Navigation">
      <div className="content-stretch flex items-center justify-between px-[300px] py-[12px] relative shrink-0 w-[1920px]" data-node-id="I391:6653;305:2007" data-name="Top Nav">
        <div aria-hidden className="absolute bg-[#1b6392] inset-0 pointer-events-none" />
        <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I391:6653;305:2009">{`Welcome to Clicon online eCommerce store. `}</p>
        <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I391:6653;389:2810" data-name="Left Content">
          <div className="content-stretch flex gap-[12px] items-center justify-center relative shrink-0" data-node-id="I391:6653;305:2017" data-name="Follow us">
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[14px] text-white whitespace-nowrap" data-node-id="I391:6653;305:2018">
              Follow us:
            </p>
            <div className="content-stretch flex gap-[12px] items-start relative shrink-0" data-node-id="I391:6653;305:2019" data-name="Social Icon">
              <div className="relative shrink-0 size-[16px]" data-node-id="I391:6653;305:2020" data-name="Twitter">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgTwitter} />
              </div>
              <div className="relative shrink-0 size-[16px]" data-node-id="I391:6653;305:2022" data-name="Facebook">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFacebook} />
              </div>
              <div className="relative shrink-0 size-[16px]" data-node-id="I391:6653;305:2025" data-name="Pinterest">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPinterest} />
              </div>
              <div className="relative shrink-0 size-[16px]" data-node-id="I391:6653;305:2027" data-name="Reddit">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgReddit} />
              </div>
              <div className="relative shrink-0 size-[16px]" data-node-id="I391:6653;305:2030" data-name="Youtube">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgYoutube} />
              </div>
              <div className="relative shrink-0 size-[16px]" data-node-id="I391:6653;305:2033" data-name="Instagram">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgInstagram} />
              </div>
            </div>
          </div>
          <div className="flex h-[28px] items-center justify-center relative shrink-0 w-0" data-node-id="I391:6653;305:2010">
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
      <div className="bg-[#1b6392] content-stretch flex items-center justify-between px-[300px] py-[20px] relative shrink-0 w-[1920px]" data-node-id="I391:6653;305:2036" data-name="Middle Nav">
        <Logo className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" />
        <div className="bg-white content-stretch drop-shadow-[0px_8px_16px_rgba(0,0,0,0.08)] flex gap-[8px] items-start px-[20px] py-[14px] relative rounded-[2px] shrink-0" data-node-id="I391:6653;305:2038">
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[578px]" data-node-id="I391:6653;305:2039">
            Search for anything...
          </p>
          <RegularMagnifyingGlass className="relative shrink-0 size-[20px]" />
        </div>
        <div className="content-stretch flex gap-[24px] items-center relative shrink-0" data-node-id="I391:6653;305:2041" data-name="Icons">
          <div className="relative shrink-0 size-[32px]" data-node-id="I391:6653;305:2042" data-name="ShoppingCartSimple">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgShoppingCartSimple} />
            <div className="absolute bottom-[9.38%] left-1/4 right-[62.5%] top-[78.13%]" data-node-id="I391:6653;305:2042;316:1609" data-name="Vector">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector} />
            </div>
            <div className="absolute inset-[78.13%_21.88%_9.38%_65.63%]" data-node-id="I391:6653;305:2042;316:1610" data-name="Vector">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector} />
            </div>
            <div className="absolute inset-[12.5%_13.4%_31.25%_3.13%]" data-node-id="I391:6653;305:2042;316:1611" data-name="Vector">
              <div className="absolute inset-[-5.56%_-3.74%]">
                <img alt="" className="block max-w-none size-full" src={imgVector1} />
              </div>
            </div>
            <div className="absolute bg-white border-[#1b6392] border-[1.5px] border-solid content-stretch flex flex-col items-start py-[2px] right-[-4px] rounded-[100px] top-[-4px]" data-node-id="I391:6653;305:2042;316:1612">
              <p className="[word-break:break-word] font-['Public_Sans:SemiBold'] font-semibold leading-[16px] relative shrink-0 text-[#1b6392] text-[12px] text-center w-[20px]" data-node-id="I391:6653;305:2042;316:1613">
                2
              </p>
            </div>
          </div>
          <div className="relative shrink-0 size-[32px]" data-node-id="I391:6653;305:2043" data-name="Heart">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart} />
          </div>
          <div className="relative shrink-0 size-[32px]" data-node-id="I391:6653;305:2044" data-name="Regular/User">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularUser} />
          </div>
        </div>
      </div>
      <div className="content-stretch flex items-center justify-between px-[300px] py-[16px] relative shrink-0 w-[1920px]" data-node-id="I391:6653;305:2045" data-name="Bottom Nav">
        <div aria-hidden className="absolute bg-white inset-0 pointer-events-none" />
        <div className="content-stretch flex gap-[24px] items-center justify-center relative shrink-0" data-node-id="I391:6653;305:2046" data-name="Left Side">
          <Category className="h-[48px] relative shrink-0 w-[154px]" />
          <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I391:6653;305:2048" data-name="Track Order">
            <div className="relative shrink-0 size-[24px]" data-node-id="I391:6653;305:2049" data-name="Regular/MapPinLine">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMapPinLine} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I391:6653;305:2050">
              Track Order
            </p>
          </div>
          <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I391:6653;305:2051" data-name="Compare">
            <div className="relative shrink-0 size-[24px]" data-node-id="I391:6653;305:2052" data-name="Duotone/ArrowsCounterClockwise">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneArrowsCounterClockwise} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I391:6653;305:2053">
              Compare
            </p>
          </div>
          <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I391:6653;305:2054" data-name="Customer Support">
            <div className="relative shrink-0 size-[24px]" data-node-id="I391:6653;305:2055" data-name="Regular/Headphones">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHeadphones} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I391:6653;305:2056">
              Customer Support
            </p>
          </div>
          <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="I391:6653;305:2057" data-name="Need Help">
            <div className="relative shrink-0 size-[24px]" data-node-id="I391:6653;305:2058" data-name="Regular/Info">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularInfo} />
            </div>
            <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I391:6653;305:2059">
              Need Help
            </p>
          </div>
        </div>
        <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0" data-node-id="I391:6653;305:2060" data-name="Call Now">
          <div className="relative shrink-0 size-[28px]" data-node-id="I391:6653;305:2061" data-name="Regular/PhoneCall">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularPhoneCall} />
          </div>
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[24px] relative shrink-0 text-[#191c1f] text-[18px] whitespace-nowrap" data-node-id="I391:6653;305:2062">
            +1-202-555-0104
          </p>
        </div>
        <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_-1px_0px_0px_#e4e7e9]" />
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

These styles are contained in the design: Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/00: #FFFFFF, Secondary/700: #1B6392, Primary/500: #FA8232, Gray/500: #77878F, Gray/900: #191C1F, Body/Tiny/600: Font(family: "Public Sans", style: SemiBold, size: 12, weight: 600, lineHeight: 16, letterSpacing: 0), Body/Small/500: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Gray/50: #F2F4F5, Gray/600: #5F6C72, Body/Large/400: Font(family: "Public Sans", style: Regular, size: 18, weight: 400, lineHeight: 24, letterSpacing: 0).
