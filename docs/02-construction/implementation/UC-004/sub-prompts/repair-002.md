# UC-004 repair-002

## Evidence

Docker Compose built the UC-004 images, but the backend entered a restart loop. Runtime logs reported `ReferenceError: Cannot access 'create_transaction_response_dto_1' before initialization` while evaluating `TransactionsController` Swagger decorators.

## Bounded correction

Move the existing `CreateTransactionDto` and `CreateTransactionResponseDto` imports before the controller declaration. Do not change behavior, API contracts, schema, security scope, or unrelated source.

## Permitted verification

Run backend lint and build, rebuild/restart the backend with the approved Docker Compose project, and inspect health/log evidence. Do not create or run functional tests or test cases.
