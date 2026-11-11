# Repair 003 — Coherent catalog image associations

The Docker runtime and visual review of `/shop` show that catalog product names and relationships do not describe the supplied Figma images. For example, the first card is named “TOZO T6 True Wireless Earbuds” while its image is a MacBook Air; the following cards similarly pair a webcam, headphones, air conditioner, washing machine, printer, TV, and monitor with unrelated names.

Correct only the catalog seed data needed to make every supplied product image coherent with its product name, brand, category, and tag relationships. Preserve the approved schema, API contracts, pagination/filter semantics, prices, ratings, badges, publication state, and frontend layout. Add a non-destructive TypeORM data migration so an already-initialized Docker database is corrected as well as a clean database. Do not reset or delete the Docker volume. Do not create or run tests.
