# repair-003 — Product-detail demonstration data

Evidence: the healthy runtime and browser inspection show the catalog's Apple MacBook detail page with only one generic image, one optionless variant, and no recommendation groups. The UC-005 migration contains the intended gallery/configuration/association seed, but guards it with the nonexistent slug `apple-macbook-pro-14`; the actual published catalog slug is `apple-macbook-air-rose-gold`.

Objective: make the intended UC-005 product-detail data reachable on both existing upgraded databases and clean deployments, so the approved variant, gallery, information, and recommendation flows can be inspected.

Correct the source migration's target to the existing published MacBook record and add one forward-only corrective data migration for environments where the original migration has already run. Keep the public endpoint, response contract, schema, publication/ownership rules, and other products unchanged. Use coherent MacBook Air labels and only same-brand records in the brand group. Do not delete/reset the database, add tests, change dependencies, read security resources, or alter unrelated application behavior. Verify with the backend production build, migration startup, API response, and browser-visible page.
