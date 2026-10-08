---
name: build-react-frontend
description: Build or review React 18, TypeScript, Vite 8, Tailwind, React Router 7, Axios and Context/Zustand frontend source from approved Prompts A-D. Use for pages, components, API services, routing, forms and state; do not generate tests.
---

# Build React Frontend

Implement only the approved functional, UI and flow behavior in the A-D coding prompt.

1. Resolve any Figma-backed UI through `$resolve-figma-design-dataset` and use its frozen local evidence.
2. Read only the references relevant to the requested change: `react-rules.md`, `typescript-vite.md`, `routing-data-state.md`, or `tailwind-charts.md`.
3. Preserve the established architecture and API contracts. Ask the researcher before a material behavior, public API, schema or destructive change.
4. Implement under `finalsource/fe`, then run permitted type-check, lint and build checks. Do not create or run tests/test cases.
5. Return changed files, checks and any unresolved functional/UI decision.
