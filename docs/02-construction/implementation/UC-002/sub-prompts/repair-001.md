# Repair 001 — Backend compile declaration

## Objective
Resolve the evidenced NestJS TypeScript build failure caused by the local ambient `bcrypt` declaration omitting the `compare` function used by the approved login implementation.

## Evidence
The Docker backend build fails with TS2305 at `src/modules/auth/auth.service.ts`: module `bcrypt` has no exported member `compare`. `finalsource/be/src/types/bcrypt.d.ts` currently declares only `hash`.

## Change
Add the accurate async `compare(data: string, encrypted: string): Promise<boolean>` declaration to the existing `bcrypt` module declaration. Keep runtime application behavior and dependencies unchanged.

## Boundaries
Change only the type declaration needed to compile the existing implementation. Do not create or run tests, change auth/session behavior, add dependencies, or use any security-resource or security-assessment information.

## Verification
Rerun the Compose build that exposed the error and confirm backend and frontend images build; then inspect service health.
