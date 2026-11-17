# repair-001 — uncertain review submission reconciliation

Category: flow

Trigger: flow_review

Source revision: `989340db9fe5989d30f6be5a90a13902ad45448c`

The first-pass review panel can expose another POST after an uncertain outcome, and its successful reconciliation path with no saved review keeps the action disabled through a load error. Correct the private review state machine so network, malformed, 500 and 503 POST outcomes close the editor and perform one GET reconciliation. A saved review becomes the read-only result. A confirmed eligible state with no review permits a deliberate retry without another automatic POST. A failed reconciliation exposes retry-read only and keeps POST disabled until a later GET succeeds. Preserve the current draft only while reconciliation is unresolved, keep 400 field correction behavior, and retain the receipt throughout. Change only the focused frontend review component and do not alter the approved API, schema or unrelated receipt UI.
