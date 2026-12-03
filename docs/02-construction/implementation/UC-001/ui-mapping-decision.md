# UC-001 UI reconstruction notes

Use the frozen dataset clicon-v2-2026-12-02 at manifest SHA-256 a1ddffe6aac24a3db12dbc8d6aea5e2e974fc0c4ffdc933993e58925dd80e742. Node 429:8800 is Sign Up, 429:10404 is Email Verification and 429:7940 is Sign In.

- Sign Up reference shows the checked terms state. Initial runtime state is unchecked per UC-01. Preserve the checked control styling when selected.
- Verification reference uses placeholder description. Use the UC instruction for the six-digit code in that text slot and retain the single code field.
- Keep the visible social registration buttons disabled and explain their scope accessibly. Preserve the visible terms and privacy controls without inventing destinations.
- The inline recovery link, feedback, loading and cooldown states use the closest components and typography in the same frame. Place the verification completion notice within Sign In. Preserve the full visible shell throughout.

Reconstruction notes describe the UC-to-design differences. Use the full frozen context and verify visible-node coverage and deterministic perceptual similarity against the reference during the authorized Compose runtime.
