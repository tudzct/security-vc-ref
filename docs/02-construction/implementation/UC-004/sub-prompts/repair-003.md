# UC-004 repair-003

## Evidence

After repair-002, the backend reached TypeORM migration execution. MySQL committed the first DDL statement (`accounts.balance`) before TypeORM's unsupported check-constraint helper failed; retries then reported `Duplicate column name 'balance'`. Schema inspection confirmed only `accounts.balance` was applied and the migration row was absent.

## Bounded correction

Make the UC-004 migration safely resumable across MySQL DDL auto-commit boundaries. Guard each schema object before creation and use parameterized `information_schema` checks plus MySQL 8 `ALTER TABLE ... CHECK` statements for the named balance constraint. Preserve the approved schema exactly.

## Permitted verification

Run backend lint/build, rebuild the approved UC-004 Docker Compose services, and inspect migration/health evidence. Do not create or run functional tests or test cases.
