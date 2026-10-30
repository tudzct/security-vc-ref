const imgImage2 = "../../assets/3ae84b2f7f046c243ad265b99317aa71fe85251a026ba663a7ab00ad17095660.png";
const imgIcon = "../../assets/6911945e89a35b1281b2fc53e8adefca5d2d940d3e336a095a40af672f0e9333.svg";
const imgIcon1 = "../../assets/899634291f6109dbb3c1686159fb15f1fb7bac219489fe3e3a7937d2afd58346.svg";
const imgIcon2 = "../../assets/0819f1f3255c6793d7d5b352db11e03b3eea6b2de03d29c2bd4774e854f19443.svg";
const imgIcon3 = "../../assets/5018e4c1d77809c9630c8a817baafd986afc6223345a6b9bbe688b7f276aa478.svg";

export default function BottomBarMobile() {
  return (
    <div className="bg-gradient-to-b content-stretch flex flex-col from-[rgba(0,0,0,0)] gap-[var(--$2,16px)] items-center pb-[var(--spacing\/4,32px)] pt-[var(--$2,16px)] px-[var(--$2,16px)] relative size-full to-[61.458%] to-[rgba(0,0,0,0.64)]" data-node-id="6012:90677" data-name="Bottom Bar/Mobile">
      <div className="content-stretch flex gap-[var(--spacing\/3,24px)] items-start justify-center relative shrink-0 w-full" data-node-id="I6012:90677;6012:265712" data-name="Unit">
        <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90677;6012:265713" data-name="Action Button/Mobile">
          <div className="bg-[var(--alert\/error\/default,#c74e5b)] content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90677;6012:265713;6012:268454" data-name="Icon Button">
            <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90677;6012:265713;6012:268455" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90677;6012:265714" data-name="Action Button/Mobile">
          <div className="bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90677;6012:265714;6012:268332" data-name="Icon Button">
            <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90677;6012:265714;6012:268333" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon1} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90677;6012:265716" data-name="Action Button/Mobile">
          <div className="bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90677;6012:265716;6012:268332" data-name="Icon Button">
            <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90677;6012:265716;6012:268333" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon2} />
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[var(--$1,4px)] items-center relative shrink-0" data-node-id="I6012:90677;6012:265717" data-name="Action Button/Mobile">
          <div className="bg-[var(--background\/dim\/64,rgba(0,0,0,0.64))] content-stretch flex items-center justify-center overflow-clip px-[var(--$1,8px)] py-[var(--$2,8px)] relative rounded-[var(--radius\/1,8px)] shrink-0" data-node-id="I6012:90677;6012:265717;6012:268332" data-name="Icon Button">
            <div className="relative shrink-0 size-[24px]" data-node-id="I6012:90677;6012:265717;6012:268333" data-name="Icon">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIcon3} />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 h-[13px] left-[129px] w-[134px]" data-node-id="I6012:90677;6012:265718" data-name="image 2">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage2} />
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

Component descriptions: The following components have usage descriptions or documentation links defined in Figma. These descriptions provide important context about the intended usage, best practices, and any constraints for each component. Follow these guidelines when implementing or using these components.

## Action Button/Mobile
**Node ID:** 6012:268316

To be used in control bars and pre-join flows.

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
