## Figma reference code

```tsx
const imgDuotoneX = `../../assets/28334299f86b9c6755bd396d32e79ae6800d31eabe12ada9fdf90c46e5928d76.svg`;

export default function ActiveFiltersResults() {
  return (
    <div className="bg-[#f2f4f5] content-stretch flex items-center justify-between px-[24px] py-[12px] relative rounded-[4px] size-full" data-node-id="394:7723" data-name="Active Filters & Results">
      <div className="content-stretch flex gap-[16px] items-center relative shrink-0" data-node-id="394:7682" data-name="Active Filters">
        <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#5f6c72] text-[14px] whitespace-nowrap" data-node-id="394:7683">
          Active Filters:
        </p>
        <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="394:7711" data-name="Active Filters">
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7711;394:7698">
            Electronics Devices
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I394:7711;394:7699" data-name="Duotone/X">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneX} />
          </div>
        </div>
        <div className="content-stretch flex gap-[6px] items-center relative shrink-0" data-node-id="394:7717" data-name="Active Filters">
          <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="I394:7717;394:7698">
            5 Star Rating
          </p>
          <div className="relative shrink-0 size-[12px]" data-node-id="I394:7717;394:7699" data-name="Duotone/X">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDuotoneX} />
          </div>
        </div>
      </div>
      <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[0] relative shrink-0 text-[#191c1f] text-[0px] whitespace-nowrap" data-node-id="394:7690">
        <span className="font-['Public_Sans:SemiBold'] font-semibold leading-[20px] text-[14px]">65,867</span>
        <span className="leading-[20px] text-[14px]">{` `}</span>
        <span className="leading-[20px] text-[#5f6c72] text-[14px]">Results found.</span>
      </p>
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

These styles are contained in the design: Gray/600: #5F6C72, Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/900: #191C1F, Gray/400: #929FA5, Gray/50: #F2F4F5.
