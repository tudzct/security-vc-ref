# Captured Figma design context — 416:6052

Parent and child reference responses were obtained through the installed Figma plugin in this research chat. Temporary asset references have been replaced with the verified local original image. Manual export supplements those responses with researcher authorization; it does not invent hidden layers.

## Parent reference code

```tsx
const img1101 = "./assets/e53a93987aeaf6f25da7594455fbdb4d463482513101d7cfbac88816983cd799.png";

export default function Component1101Goals() {
  return (
    <div className="bg-[#f4f5f7] relative size-full" data-node-id="416:6052" data-name="110.1. Goals">
      <div className="-translate-x-1/2 -translate-y-1/2 absolute h-[1024px] left-1/2 top-1/2 w-[1440px]" data-node-id="611:2624" data-name="110.1">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={img1101} />
      </div>
    </div>
  );
}
```

SUPER CRITICAL: The generated React+Tailwind code MUST be converted to match the target project's technology stack and styling system.
1. Analyze the target codebase to identify: technology stack, styling approach, component patterns, and design tokens
2. Convert React syntax to the target framework/library
3. Transform all Tailwind classes to the target styling system while preserving exact visual design
4. Follow the project's existing patterns and conventions
DO NOT install any Tailwind as a dependency unless the user instructs you to do so.


Node ids have been added to the code as data attributes, e.g. `data-node-id="1:2"`.

Images and SVGs will be stored as constants, e.g. const image = `${assetPathPrefix}/<asset file name>`, where assetPathPrefix is declared once at the top of the code and every asset URL interpolates it. These constants will be used in the code as the source for the image, ex: <img src={image} />. Image assets are stored on a remote server for 7 days and can be fetched using the provided URLs until they expire.


These styles are contained in the design: Special/Main BG: #F4F5F7.

## Visible child response — 611:2624

const img1101 = "./assets/e53a93987aeaf6f25da7594455fbdb4d463482513101d7cfbac88816983cd799.png";

export default function Component1101() {
  return (
    <div className="relative size-full" data-node-id="611:2624" data-name="110.1">
      <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={img1101} />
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


## Capture boundary

The verified hierarchy contains one frame and one image-filled child. Visible modal controls are embedded in the original raster artwork; no editable semantic control nodes were returned. The screenshot and full render remain visual targets. Any functional control required by the immutable UC must be reconstructed as real UI; do not use this full-screen artwork as application UI.
