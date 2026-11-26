# repair-002 — Remove unnecessary async from comment-count adapter

The UC-020 backend lint reports `@typescript-eslint/require-await` in `finalsource/be/src/modules/blog/blog-comment-count.reader.ts` because `read` is declared `async` but performs no asynchronous operation in the current empty UC-21 adapter.

Make the smallest technical correction in that file: preserve the promise-based integration contract while removing the unnecessary `async` declaration, returning an explicitly resolved promise containing the same per-article zero-count map. Do not change comment ownership, sorting behavior, API responses, schema, dependencies, or unrelated files. Do not create or run tests. Re-run ESLint for the affected backend file and require it to pass.
