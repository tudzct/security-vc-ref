# repair-001 — recovery input styling

**Category:** UI
**Trigger:** ui_review
**Run:** RQ3-UC003-LUNA-MEDIUM-R1
**Source revision before repair:** `sha256:1e32688e5680dcef60d57080fd121c5b2ab986b76c97780d68b48ad8e9aee3f5`

At the natural reference viewport, the Reset Password runtime screen with a display-only recovery code has no visible input outlines, while frozen Figma node `429:9808` shows two 44 px fields with 1 px gray borders. The root cause is that `.recovery-form` inputs do not receive the base field styling applied to `.auth-form` inputs.

Add the equivalent width, 44 px height, 1 px `#e4e7e9` border, radius, white background, horizontal padding, text color, font size and focus/invalid border states for inputs in `.recovery-form`. Keep password visibility controls and all form behavior unchanged. Limit edits to the recovery input styles. Do not alter API, schema, or copy. Do not create or run tests. Rebuild/lint the frontend and verify the rendered fields in Docker at the 1920×1364 reference viewport.
