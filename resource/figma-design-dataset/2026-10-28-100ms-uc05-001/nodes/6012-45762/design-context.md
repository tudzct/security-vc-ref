const imgProgressIndicatorsCircular = "../../assets/6938555ddb12050994118f05ef9adc0c4237bcc53483b732227feb7b6b65aeb9.svg";

export default function JoiningNoVideo() {
  return (
    <div className="bg-[var(--background\/dim,black)] relative size-full" data-node-id="6012:45762" data-name="Joining - No Video">
      <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Inter:Regular'] font-normal leading-[24px] left-1/2 not-italic text-[16px] text-[color:var(--on-surface\/high,#eff0fa)] text-center top-[calc(50%+62px)] tracking-[0.5px] whitespace-nowrap" data-node-id="6012:45763">
        Starting live stream...
      </p>
      <div className="-translate-x-1/2 -translate-y-1/2 absolute left-1/2 size-[56px] top-[calc(50%+5px)]" data-node-id="6012:45764" data-name="Progress Indicators/Circular">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgProgressIndicatorsCircular} />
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

These styles are contained in the design: Desktop/Body 1-Regular-16px: Font(family: "Inter", style: Regular, size: 16, weight: 400, lineHeight: 24, letterSpacing: 0.5), Primary/200: #BB86FC.

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
