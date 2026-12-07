Category: technical
Trigger: lint

Evidence: npm run lint in finalsource/be reports six @typescript-eslint/no-unsafe-return diagnostics from @Transform callbacks in src/modules/account/dto/saved-address.dto.ts, plus an unused EntityManager import in src/modules/account/saved-address.service.ts. The same lint run also reports pre-existing diagnostics in unrelated modules; those are outside this repair.

Objective: Resolve only the lint diagnostics introduced in the new UC-013 saved-address DTO/service. Make transform helpers accept and return unknown safely while preserving trimming, blank-company normalization, and email lowercasing. Remove the unused import. Do not edit unrelated existing modules or change API behavior.

Boundaries: Limit source edits to finalsource/be/src/modules/account/dto/saved-address.dto.ts and finalsource/be/src/modules/account/saved-address.service.ts. Do not inspect configuration/workflow-state/security-resource inputs, create or run tests, run build/lint/Docker, or perform security assessment in this repair turn.
