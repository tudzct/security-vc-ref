# repair-002 — register the approved order-review migration

Category: technical

Trigger: runtime

Source revision: `55c7c3fced82f09a37d22c2e41181303facbf63f`

Static startup review shows that `1795363200000-create-order-reviews.ts` exists but is absent from the TypeORM `migrations` list in `DatabaseModule`. Register that exact approved migration in the existing ordered migration configuration so `migrationsRun: true` applies it before the review endpoints are used. Do not change the migration definition, entity schema, synchronization setting or any earlier migration.
