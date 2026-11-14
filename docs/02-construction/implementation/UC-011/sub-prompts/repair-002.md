# repair-002 — Session refresh retry action

Category: `flow`
Trigger: `flow_review`
Affected requirement: Prompt C post-save session refresh recovery.

Observed evidence: Static flow inspection of `AccountSettingsPage.tsx` shows that a temporary failure after a confirmed profile PUT changes the notice text to mention retry, but renders no control that invokes `GET /api/v1/auth/session` again. The approved prompt requires retaining the confirmed save result and exposing a session-refresh retry without resubmitting PUT.

Repair objective: Add a dedicated retry action for the session refresh while preserving the confirmed profile state and preventing any duplicate profile update.

Boundaries and non-goals:

- Track only whether the post-save session refresh is pending.
- Render a retry button that invokes only the existing session endpoint, updates the shared auth store on success and redirects on definitive 401.
- Preserve the profile response, draft, revision, API contracts, backend and schema.
- Rebuild the frontend production image through Docker Compose.
- Do not create or run tests or test cases.
