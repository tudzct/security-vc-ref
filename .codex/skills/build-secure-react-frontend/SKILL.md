---
name: build-secure-react-frontend
description: Build or review secure React 18, TypeScript, Vite 8, Tailwind, React Router 7, Axios and Context/Zustand frontend source for Prompts B-E. Use for pages, components, API services, routing, forms, state and code review; do not generate tests or test cases.
---

# Build Secure React Frontend

Read `PROJECT_CONTEXT.md`, `docs/00-context/CONNECTED-SOURCES.md`, the approved prompt and `references/react-rules.md`. Then read only the references needed for the change: `references/typescript-vite.md`, `references/routing-data-state.md`, or `references/tailwind-charts.md`. Inspect neighboring features and use `resolve-figma-design-dataset` to obtain the exact checksum-valid frozen frame/node before editing and again for the post-implementation UI audit. Use the installed Figma plugin only to create or refresh a missing dataset version.

Extend the baseline documented in `finalsource/BASELINE.md`; do not recreate the Vite app. Implement typed functional components under `finalsource/fe`. Reuse `httpClient`, `AppRouter` and `AppShell`; keep feature calls in `src/api`, reusable UI in components, views in pages and shared state in context/Zustand only when needed. Cover specified loading, empty, success and safe error states. Apply accessible labels, keyboard/focus behavior and responsive Tailwind.

Treat client data as untrusted. Never use frontend checks as authorization, log/store secrets casually, use unsafe HTML/eval, invent UI/business behavior, or modify unrelated files. Do not create or run tests/test cases. Run only allowed non-test build/lint checks and then invoke `$audit-generation-metrics` through the parent workflow.

Before completion, enforce the existing ESLint/TypeScript configuration rather than bypassing it. Do not replace package/config/bootstrap files, add `eslint-disable`, `@ts-ignore`, `any`, a new dependency or a framework-major migration merely to make generated code compile.
