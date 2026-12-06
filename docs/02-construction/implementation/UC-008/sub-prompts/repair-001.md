# Repair 001 — TypeScript compile

UC-008 / RUN-UC008-001. Parent: docs/02-construction/coding-prompts/UC-008-security-coding-prompt.md. Category technical; trigger compile. Model gpt-6.1-terra high standard.

Evidence: Docker frontend build reports src/api/tracking.ts(14,211) TS2322: Type number is not assignable to type 4. The tuple length infers literal type for nextStage. Before revision: sha256:6e0bd70937b2906a11e79399f745fc1d073f240c16eaea6173c5b31353845c5a. Start: 2026-12-06T00:05:32.573+07:00.

Change only the inferred variable type to number. Preserve validation and behavior; no tests, schema, API, authorization or unrelated changes. Rebuild frontend and capture outcome.
