# Repair 003 — Remove unnecessary async from the count adapter

Backend ESLint reported `@typescript-eslint/require-await` in `finalsource/be/src/modules/blog/blog-comment-count.provider.ts`: `countsFor` is declared async but contains no await.

Keep its `Promise<ReadonlyMap<string, number>>` contract, remove the unnecessary async declaration, and return the current map through `Promise.resolve`. Do not change count semantics or unrelated files. Run focused ESLint for this provider in a Docker builder. Do not create or run tests/test cases.
