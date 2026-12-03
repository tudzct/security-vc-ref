## Figma reference code

```tsx
const imgRegularHouse = `../../assets/4bee98d8bf080308de78143adcb09cd6fb693ec75d55c57e1269a1a3bfeec421.svg`;
const imgRegularCaretRight = `../../assets/9cea55359769e9cd317efd5b7fbb95cc06d2be2158bcd7d15a30534f525c2160.svg`;

export default function Breadcrumb() {
  return (
    <div className="bg-[#f2f4f5] relative size-full" data-node-id="391:6834" data-name="Breadcrumb">
      <div className="-translate-y-1/2 absolute content-stretch flex gap-[8px] items-center justify-center left-[300px] top-1/2" data-node-id="I391:6834;391:6763" data-name="Breadcumb">
        <div className="relative shrink-0 size-[20px]" data-node-id="I391:6834;391:6789" data-name="Regular/House">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularHouse} />
        </div>
        <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I391:6834;391:6770">
          Home
        </p>
        <div className="relative shrink-0 size-[12px]" data-node-id="I391:6834;391:6786" data-name="Regular/CaretRight">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
        </div>
        <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I391:6834;391:6775">
          Shop
        </p>
        <div className="relative shrink-0 size-[12px]" data-node-id="I391:6834;391:6792" data-name="Regular/CaretRight">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
        </div>
        <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="I391:6834;391:6780">
          Shop Grid
        </p>
        <div className="relative shrink-0 size-[12px]" data-node-id="I391:6834;391:6795" data-name="Regular/CaretRight">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretRight} />
        </div>
        <p className="[word-break:break-word] font-['Public_Sans:Medium'] font-medium leading-[20px] relative shrink-0 text-[#2da5f3] text-[14px] whitespace-nowrap" data-node-id="I391:6834;391:6785">
          Electronics Devices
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

These styles are contained in the design: Gray/600: #5F6C72, Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/500: #77878F, Secondary/500: #2DA5F3, Body/Small/500: Font(family: "Public Sans", style: Medium, size: 14, weight: 500, lineHeight: 20, letterSpacing: 0), Gray/50: #F2F4F5.
