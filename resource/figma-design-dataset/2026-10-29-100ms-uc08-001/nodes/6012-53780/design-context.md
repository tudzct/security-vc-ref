export default function Note() {
  return (
    <div className="bg-white border border-[#ddd] border-solid content-stretch flex flex-col gap-[16px] items-start overflow-clip p-[16px] relative rounded-[4px] shadow-[0px_4px_10px_0px_rgba(0,0,0,0.05)] size-full" data-node-id="6012:53780" data-name="Note">
      <div className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[0] min-w-full not-italic relative shrink-0 text-[#222] text-[16px] w-[min-content]" data-node-id="6012:53781">
        <p className="leading-[22px] mb-0">Local Video off in Inset:</p>
        <ul className="list-disc">
          <li className="mb-0 ms-[24px]">
            <span className="leading-[22px]">Tapping on it should enable local kebab menu</span>
          </li>
          <li className="mb-0 ms-[24px]">
            <span className="leading-[22px]">on click it should open Local Tile menu with options : Pin, Spotlight, Minimise</span>
          </li>
          <li className="ms-[24px]">
            <span className="leading-[22px]">if no tap on the screen for 3secs timeout (auto hide) or user-tap, auto hide the menu kebab from local tile</span>
          </li>
        </ul>
      </div>
      <div className="bg-[rgba(238,238,238,0)] content-stretch flex items-center overflow-clip relative shrink-0" data-node-id="6012:53782" data-name="Frame">
        <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[12px] text-[rgba(34,34,34,0.6)] whitespace-nowrap" data-node-id="6012:53783">
          Nihal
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

The generated code contains image and SVG URL constants, e.g. const image = '<temporary-asset-url-example>'. These URLs are temporary download sources and expire after 7 days. Download each asset into the project with curl -L, then replace its URL in the generated code with a reference to the downloaded asset. Never use the temporary URLs as runtime image sources.
