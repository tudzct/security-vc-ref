const imgProgressIndicatorsCircular = "../../assets/6938555ddb12050994118f05ef9adc0c4237bcc53483b732227feb7b6b65aeb9.svg";

export default function DetailsFilled() {
  return (
    <div className="bg-[var(--background\/dim,black)] relative size-full" data-node-id="6007:51128" data-name="Details Filled">
      <div className="-translate-x-1/2 -translate-y-1/2 absolute content-stretch flex flex-col gap-[29px] items-center left-1/2 top-[calc(50%-0.5px)]" data-node-id="6007:51129" data-name="Unit">
        <div className="relative shrink-0 size-[56px]" data-node-id="6007:51130" data-name="Progress Indicators/Circular">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgProgressIndicatorsCircular} />
        </div>
        <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[32px] not-italic relative shrink-0 text-[24px] text-[color:var(--on-surface\/high,#eff0fa)] text-center whitespace-nowrap" data-node-id="6007:51131">
          Joining...
        </p>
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

These styles are contained in the design: Primary/200: #BB86FC, Desktop/Heading 5-Semibold-24px: Font(family: "Inter", style: Semi Bold, size: 24, weight: 600, lineHeight: 32, letterSpacing: 0).

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
