Category: technical
Trigger: runtime

Evidence: The current Docker runtime returns HTTP 401 for unauthenticated GET `/api/v1/account/addresses` with an extra `code` field. The prior two repair invocations were blocked before source mutation; the source remains at the same revision.

Objective: Make the smallest change to `HttpExceptionFilter` so error responses contain exactly `success`, `statusCode`, `message`, `timestamp`, and `path`, preserving status and safe message selection.

Boundaries: The required project context and repair skill have already been read in the controlling task. Read only `finalsource/be/src/filters/http-exception.filter.ts`; apply the minimal patch in that one file. Do not use shell, `rg`, `find`, `ls`, Git status/diff, or inspect any other path. Do not inspect configuration, suggestions, workflow state, security scope/resources, or security assessment. Do not run tests. The controller will perform the authorized Docker rebuild and the exact runtime checks after this edit.
