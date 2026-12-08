# Repair 002 — FAQ visual state

Category: ui  
Trigger: ui_review  
Run: UC019-LUNA-MEDIUM-REP01  
Source before: `sha256:7c08fc2f86c836057957ce07e4d905c0c51f6be8b2a74a82bfc350d1e66a035c`

At the frozen natural Figma viewport (1920×1636), compare `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/436-8148/screenshot.png` with the runtime FAQ screenshot. The runtime currently renders every FAQ accordion closed and the `Need Help` navigation item lacks the orange active treatment shown in the frozen frame.

Make the smallest UI-only correction in `finalsource/fe`: make one existing FAQ answer visible on the initial `/faqs` view when no `question` query is selected, while retaining all API-provided FAQ items and current accordion behavior; apply the existing active-navigation styling to `Need Help` on `/faqs`. Keep the approved support panel copy, fields, confirmation/error behavior, routes, API behavior and all backend/schema code unchanged. Do not remove or reorder FAQ content, add fake contact information or Figma filler copy, add new navigation/API behavior, inspect security resources, or create/run tests.

After the correction, run only the existing frontend build and the authorized Docker Compose rebuild/runtime verification needed to capture the same viewport again. Report changed files, build result, runtime screenshot comparison and exact source hashes/timestamps.
