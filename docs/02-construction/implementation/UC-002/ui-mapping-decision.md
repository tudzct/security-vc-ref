# UC-002 autonomous UI reconstruction record

- Frozen dataset: `2026-08-14-002`
- Frame/node: `102. Signup` / `137:8071`
- Manifest checksum: `sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3`
- Source behavior: UC-02 requires `confirmPassword` and a visible field-level mismatch error.
- Visual evidence: the frozen frame contains Name, Email Address and Password, but no Confirm Password field.
- Reconstruction: place Confirm Password immediately below Password, using the same 400×48 input, 8px radius, border, label typography, visibility icon pattern, and nearest vertical spacing. Shift the terms text and remaining controls downward without changing their hierarchy or visual-only behavior.
- Boundary: this inference adds only the UC-required control. It does not add navigation, API endpoints, authentication mechanisms or other business behavior.
