// Raw image supplied by download_assets for verified layer 611:2788.
const img110 = `assets/22b30a523f5c203bc81c5db2a018aaf29f5007731dd0ddfc25314e03c0a987d4.png`;

export default function Component110() {
  return (
    <div className="relative size-full" data-node-id="611:2788" data-name="110">
      <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={img110} />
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

Images and SVGs will be stored as constants, e.g. const image = `${assetPathPrefix}/<asset file name>`, where assetPathPrefix is declared once at the top of the code and every asset URL interpolates it. These constants will be used in the code as the source for the image, ex: <img src={image} />. Image assets are stored on a remote server for 7 days and can be fetched using the provided URLs until they expire.