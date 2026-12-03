## Figma reference code

```tsx
const imgRegularMagnifyingGlass = `../../assets/fd8439983cd93bc03b099a3bb7c205c827782e7276c51f65ed799645245f68f1.svg`;
const imgRegularCaretDown = `../../assets/bf6bf5aadc375764d5ab4c2c50b8920643b18e0d670ad513ad2c82f76b606a55.svg`;

export default function SearchSortBy() {
  return (
    <div className="content-stretch flex gap-[307px] items-start relative size-full" data-node-id="391:6927" data-name="Search & Sort by:">
      <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex gap-[8px] items-center justify-center px-[16px] py-[12px] relative rounded-[2px] shrink-0" data-node-id="391:6896" data-name="Search">
        <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#77878f] text-[14px] w-[364px]" data-node-id="391:6897">
          Search for anything...
        </p>
        <div className="relative shrink-0 size-[20px]" data-node-id="391:6898" data-name="Regular/MagnifyingGlass">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularMagnifyingGlass} />
        </div>
      </div>
      <div className="content-stretch flex gap-[22px] items-center relative shrink-0" data-node-id="391:6926" data-name="Sort By">
        <p className="[word-break:break-word] font-['Public_Sans:Regular'] font-normal leading-[20px] relative shrink-0 text-[#191c1f] text-[14px] whitespace-nowrap" data-node-id="391:6873">
          Sort by:
        </p>
        <div className="bg-white border border-[#e4e7e9] border-solid h-[44px] overflow-clip relative rounded-[2px] shrink-0 w-[180px]" data-node-id="391:6921" data-name="Dropdown">
          <p className="[word-break:break-word] absolute font-['Public_Sans:Regular'] font-normal leading-[20px] left-[15px] text-[#475156] text-[14px] top-[calc(50%-10px)] whitespace-nowrap" data-node-id="I391:6921;389:3011">
            Most Popular
          </p>
          <div className="-translate-y-1/2 absolute right-[15px] size-[16px] top-1/2" data-node-id="I391:6921;389:3012" data-name="Regular/CaretDown">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularCaretDown} />
          </div>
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

These styles are contained in the design: Gray/500: #77878F, Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Gray/900: #191C1F, Gray/00: #FFFFFF, Gray/100: #E4E7E9, Gray/700: #475156, Gray/300: #ADB7BC.
