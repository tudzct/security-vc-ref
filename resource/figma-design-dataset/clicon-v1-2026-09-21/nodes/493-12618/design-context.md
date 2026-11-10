const assetPathPrefix = "./assets/context";
const imgRegularEye = `${assetPathPrefix}/63793.svg`;

function RegularEye({ className }: { className?: string }) {
  return (
    <div className={className || "relative size-[24px]"} data-node-id="279:10677" data-name="Regular/Eye">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRegularEye} />
    </div>
  );
}

export default function ChangePassword() {
  return (
    <div className="bg-white border border-[#e4e7e9] border-solid content-stretch flex flex-col gap-[24px] items-start justify-center pb-[24px] relative rounded-[4px] size-full" data-node-id="493:12618" data-name="Change Password">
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
  );
}

SUPER CRITICAL: The generated React+Tailwind code MUST be converted to match the target project's technology stack and styling system.
1. Analyze the target codebase to identify: technology stack, styling approach, component patterns, and design tokens
2. Convert React syntax to the target framework/library
3. Transform all Tailwind classes to the target styling system while preserving exact visual design
4. Follow the project's existing patterns and conventions
DO NOT install any Tailwind as a dependency unless the user instructs you to do so.


Node ids have been added to the code as data attributes, e.g. `data-node-id="1:2"`.

These styles are contained in the design: Gray/900: #191C1F, Gray/00: #FFFFFF, Gray/100: #E4E7E9, Gray/500: #77878F, Body/Small/400: Font(family: "Public Sans", style: Regular, size: 14, weight: 400, lineHeight: 20, letterSpacing: 0), Primary/500: #FA8232.

Images and SVGs will be stored as constants, e.g. const image = `<asset file name>`, where assetPathPrefix is declared once at the top of the code and every asset URL interpolates it. These constants will be used in the code as the source for the image, ex: <img src={image} />. Image assets are stored on a remote server for 7 days and can be fetched using the provided URLs until they expire.
