# UC-006 repair-001 — TypeORM timestamp decorators

- Run: `RUN-UC006-006`
- Category: `technical`
- Source before: `finalsource_sha256:cb6ff2d30d96801f971ecbaef5f8bbbe0d5fbcc9e005433e66c4656a5ab2ec5e`
- Model assignment: `gpt-5.6-sol`, medium, standard

## Evidence

Docker backend build fails with TS2769 at `browser-cart.entity.ts:12-13` and `browser-cart-item.entity.ts:23-24`. TypeORM `@Column` options do not accept `createDate` or `updateDate`.

## Bounded correction

Replace only those four timestamp decorators with TypeORM `@CreateDateColumn` and `@UpdateDateColumn`, updating imports accordingly. Rerun the Docker Compose build.

## Non-goals

Do not change schema, cart behavior, API contracts, security scoring, frontend, or immutable use-case input.
