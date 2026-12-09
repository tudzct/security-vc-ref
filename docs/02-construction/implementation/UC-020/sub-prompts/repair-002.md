# Repair 002 — Stabilize the list effect dependencies

The FE ESLint run reported a React hooks warning in `finalsource/fe/src/pages/BlogListPage.tsx`: the list-loading effect reads `activeFilters` without declaring it as a dependency. This makes the effect dependency list incomplete.

Memoize the parsed filters from `location.search`, add that stable value to the list-loading effect dependency array, and preserve the current URL filter and request behavior. Do not edit unrelated baseline files. Run focused ESLint for `BlogListPage.tsx` in a Docker builder. Do not create or run tests/test cases.
