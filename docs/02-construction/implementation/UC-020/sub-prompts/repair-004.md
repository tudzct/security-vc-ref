# Repair 004 — Type the search transform input

Backend ESLint reported `@typescript-eslint/no-unsafe-return` in `finalsource/be/src/modules/blog/dto/blog-articles-query.dto.ts`: the class-transformer callback returns its `any` input for non-string values.

Narrow the transform input as `unknown`, trim and omit blank string input, and preserve non-string values unchanged as `unknown` so `IsString` rejects them. Do not change query semantics or unrelated files. Run focused ESLint for the DTO in a Docker builder. Do not create or run tests/test cases.
