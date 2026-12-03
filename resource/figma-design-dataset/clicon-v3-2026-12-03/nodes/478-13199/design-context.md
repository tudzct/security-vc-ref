## Figma reference code

```tsx
const imgRegularStack = `../../assets/9f0086a5f775651fe6e1fd940b04d2538d93f06a345dd6aab90cfefbebb4dea3.svg`;
const imgRegularStorefront = `../../assets/35446705cbbbbfd1bda034f55095a629285d380e94b541bce5e319dbcc8b2d7c.svg`;
const imgRegularMapPinLine = `../../assets/982ad876a35ab0b20f675ff016123a0320bf021950b9a5ecfdb370f932f9ac24.svg`;
const imgShoppingCartSimple = `../../assets/0bd3e81394b56e2ba1aeed0545a6e0fc2a1646b36edc40ff624646eaac8f093b.svg`;
const imgHeart = `../../assets/8b930a6de748a5ed0b82f4a76c31b25cbd6170f2351ceeeaea2452d475bf65f6.svg`;
const imgRegularArrowsCounterClockwise = `../../assets/d1d4a70ae5d3697de697506e4e771eca17b8b9ba523fdd40fa24a7cd58cab8e7.svg`;
const imgRegularNotebook = `../../assets/1fd9a350e4de6d050e82f0614917af3d0999813be6e3b99ce3a28d9209f27fb1.svg`;
const imgDuotoneClockClockwise = `../../assets/1ba2799c57a65d27125f39dcc397f3c13b166b67fd17ecb4d97d8a2a46246fb4.svg`;
const imgRegularGear = `../../assets/6a44dfc7f0d5cd49a87b4d293ead14329acda26138ea10efd1b44472e162bebf.svg`;
const imgRegularSignOut = `../../assets/4201b37443b2406563bde40e31b11b554c1e7be5b92ea416256082551de74851.svg`;

export default function NavigationSideBar() {
  return (
    <div className="bg-white border border-[#e4e7e9] border-solid content-stretch drop-shadow-[0px_8px_20px_rgba(0,0,0,0.08)] flex flex-col items-start py-[16px] relative rounded-[4px] size-full" data-node-id="478:13199" data-name="Navigation Side-bar">
      <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:13199;457:10307" data-name="Dashboard/Nav/Item">
        <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:13199;457:10307;457:10277" data-name="Regular/Stack">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStack} />
        </div>
        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:13199;457:10307;457:10260">
          Dashboard
        </p>
      </div>
      <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:13199;457:10330" data-name="Dashboard/Nav/Item">
        <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:13199;457:10330;457:10277" data-name="Regular/Storefront">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularStorefront} />
        </div>
        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:13199;457:10330;457:10260">
          Order History
        </p>
      </div>
      <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:13199;457:10316" data-name="Dashboard/Nav/Item">
        <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:13199;457:10316;457:10277" data-name="Regular/MapPinLine">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMapPinLine} />
        </div>
        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:13199;457:10316;457:10260">
          Track Order
        </p>
      </div>
      <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:13199;457:10351" data-name="Dashboard/Nav/Item">
        <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:13199;457:10351;457:10277" data-name="ShoppingCartSimple">
          <div className="absolute inset-[0_0_0_-0.63%]">
            <img alt="" className="block max-w-none size-full" src={imgShoppingCartSimple} />
          </div>
        </div>
        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:13199;457:10351;457:10260">
          Shopping Cart
        </p>
      </div>
      <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:13199;457:10358" data-name="Dashboard/Nav/Item">
        <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:13199;457:10358;457:10277" data-name="Heart">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart} />
        </div>
        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:13199;457:10358;457:10260">
          Wishlist
        </p>
      </div>
      <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:13199;457:10365" data-name="Dashboard/Nav/Item">
        <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:13199;457:10365;457:10277" data-name="Regular/ArrowsCounterClockwise">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularArrowsCounterClockwise} />
        </div>
        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:13199;457:10365;457:10260">
          Compare
        </p>
      </div>
      <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:13199;457:10337" data-name="Dashboard/Nav/Item">
        <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:13199;457:10337;457:10277" data-name="Regular/Notebook">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularNotebook} />
        </div>
        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:13199;457:10337;457:10260">{`Cards & Address`}</p>
      </div>
      <div className="bg-[#fa8232] h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:13199;478:10681" data-name="Dashboard/Nav/Item">
        <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:13199;478:10681;457:10296" data-name="Duotone/ClockClockwise">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneClockClockwise} />
        </div>
        <p className="[word-break:break-word] absolute font-['Public_Sans:SemiBold'] font-semibold leading-[20px] left-[56px] text-[14px] text-white top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:13199;478:10681;457:10291">
          Browsing History
        </p>
      </div>
      <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:13199;457:10372" data-name="Dashboard/Nav/Item">
        <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:13199;457:10372;457:10277" data-name="Regular/Gear">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularGear} />
        </div>
        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:13199;457:10372;457:10260">
          Setting
        </p>
      </div>
      <div className="h-[40px] relative shrink-0 w-[264px]" data-node-id="I478:13199;457:10379" data-name="Dashboard/Nav/Item">
        <div className="-translate-y-1/2 absolute left-[24px] size-[20px] top-1/2" data-node-id="I478:13199;457:10379;457:10277" data-name="Regular/SignOut">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularSignOut} />
        </div>
        <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[56px] text-[#5f6c72] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I478:13199;457:10379;457:10260">
          Log-out
        </p>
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

These styles are contained in the design: Gray/600: #5F6C72, Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/900: #191C1F, Gray/00: #FFFFFF, Body/Small/600: Font(family: "Public Sans", style: SemiBold, size: 14, weight: 600, lineHeight: 20, letterSpacing: 0), Primary/500: #FA8232, Gray/100: #E4E7E9.
