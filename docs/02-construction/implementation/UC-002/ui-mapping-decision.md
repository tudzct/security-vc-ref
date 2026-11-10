# UC-002 autonomous UI reconstruction record

- Frozen dataset: `clicon-v1-2026-09-21`
- Manifest: `resource/figma-design-dataset/clicon-v1-2026-09-21/manifest.json`
- Activated node: `429:7940`
- Snapshot directory: `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/429-7940`
- Resolution status: `complete`; integrity validation passed.

## Exact-frame reconstruction

Reconstruct the complete desktop Sign In frame: all three header bands, breadcrumb, centered 424×504 sign-in card, active Sign In and inactive Sign Up tabs, Email Address and Password fields, password eye control, Forget Password, orange SIGN IN action, divider, disabled Google and Apple controls, full footer, store badges, tags, and copyright strip. Figma-only header/footer controls remain visual-only unless another implemented use case already supplies their behavior.

## UC-required visual inferences

The frozen frame does not define loading, validation, service-error, rate-limit, or retained-session states. Add the smallest accessible token-consistent states inside the sign-in card: field messages below their inputs, one form-level status/error region, disabled/busy primary action, and visible retry timing/action. Preserve the card hierarchy and use the frame's Public Sans typography, gray palette, secondary blue, and primary orange.

The account integration shell and temporary forgot-password shell are explicit UC-02 requirements but are absent from node `429:7940`. Reuse the complete Clicon header, breadcrumb, spacing, typography, and footer from this same frozen frame. The account content is a minimal centered surface containing only `My Account`, `Signed in as`, the current full name and email, and `Back to home`; loading and retry states replace that identity content until session resolution. The temporary forgot-password surface contains only the navigation shell, a concise unavailable/recovery-placeholder message, and a return-to-sign-in link. Do not invent dashboard statistics, order data, password-recovery behavior, navigation, or APIs.

## Behavioral mapping

- Sign Up navigates to `/sign-up`.
- Forget Password navigates to `/forgot-password`.
- The eye control changes only password visibility.
- Google and Apple controls remain visible and disabled.
- SIGN IN submits only a valid form and is disabled while busy or throttled.
- Direct `/account/dashboard` navigation resolves the current session before rendering identity.

This is an autonomous reconstruction record, not a researcher approval gate.

## Frozen visible-node checklist

| Visible group | React ownership | Required visible content/assets | Behavior boundary |
| --- | --- | --- | --- |
| Top navigation | Shared `CliconHeader` | Welcome sentence; Follow us; Twitter, Facebook, Pinterest, Reddit, YouTube, Instagram assets; Eng; USD | Visual-only controls |
| Middle navigation | Shared `CliconHeader` | White CLICON logo, search field text, search/cart/heart/user icons | Visual-only in UC-02 |
| Bottom navigation | Shared `CliconHeader` | All Category, Track Order, Compare, Customer Support, Need Help, phone number | Visual-only in UC-02 |
| Breadcrumb | Shared shell | Home, User Account, Sign In with house/caret assets | Current-page semantics only |
| Sign-in card frame | `SignInForm` | 424×504 white card, gray border, 4px radius, captured shadow | Functional container |
| Tabs | `SignInForm` | Sign In active with orange underline; Sign Up inactive | Sign Up routes to `/sign-up` |
| Email field | `SignInForm` | Email Address label and 360×44 input | Controlled `email` field |
| Password heading/field | `SignInForm` | Password, Forget Password, 360×44 input, eye asset | Toggle visibility; recovery link routes only |
| Primary action | `SignInForm` | Orange SIGN IN with arrow asset | Submit only valid, non-busy, non-throttled form |
| Divider | `SignInForm` | Horizontal rules and centered `or` label | Visual-only |
| Provider controls | `SignInForm` | Login with Google and Login with Apple plus captured assets | Visible, disabled, no provider behavior |
| Footer brand/contact | Shared `CliconFooter` | CLICON, support phone, address, email | Visual-only |
| Footer category/links | Shared `CliconFooter` | Exact Top Category and Quick links labels, including captured spelling | Visual-only |
| Footer app badges | Shared `CliconFooter` | Download APp, Google Play, App Store assets/text | Visual-only |
| Footer tags | Shared `CliconFooter` | All captured Popular Tag chips and Graphics Card selected styling | Visual-only |
| Copyright strip | Shared `CliconFooter` | `Kinbo - eCommerce Template © 2021. Design by Templatecookie` | Visual-only |

All checklist rows are required for structural coverage. Local assets come only from `nodes/429-7940/assets/` and its checksum-valid asset map.
