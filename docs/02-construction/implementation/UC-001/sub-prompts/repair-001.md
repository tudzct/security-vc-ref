# Repair 001 — add the missing bcrypt type declaration

**Category:** technical  
**Trigger:** compile

The first Docker backend build failed during TypeScript compilation with TS7016 because the already-declared `bcrypt` runtime dependency does not provide a declaration file. Add the smallest local ambient declaration under `finalsource/be/src/types/` for the exact `bcrypt.hash(data: string, saltOrRounds: string | number): Promise<string>` API used by `AuthService`. Do not add or change dependencies, alter password hashing behavior, change API/schema behavior, read security resources, or create/run tests. Rebuild the backend image to verify that this type error is resolved, then record the post-repair source revision and build result.
