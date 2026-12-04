# Repair 002 — Sign-in frame visual alignment

## Objective
Resolve the visual mismatches observed against the frozen UC-002 Figma frame at node `429:7940`.

## Evidence
The rendered Sign In page at a 1920×1440 viewport uses the orange logo mark in the blue header, while the frozen design specifies the white logo variant there and the orange mark in the footer. The rendered sign-in card also has an extra social-scope note absent from the frame, and the first social button sits too low because both the divider and the button contribute top spacing.

## Change
Use the frozen white logo asset for the shared header while retaining the orange asset in the footer. Remove the extra note from the sign-in card and reduce spacing before the first social button to match the frozen 44-pixel control rhythm. Keep both social buttons disabled.

## Boundaries
Limit changes to the affected UI source/styles under `finalsource/fe`. Preserve all UC behavior, accessibility labels and disabled social-control state. Do not create or run tests or use security-resource/assessment information.

## Verification
Rebuild the FE Docker image, confirm runtime health, and visually compare the rendered sign-in frame at 1920×1440 with the frozen snapshot.
