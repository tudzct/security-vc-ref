# FE anonymous — draft workflow

Status: `draft-not-forward-tested`.

Target the local FE origin, normally `http://localhost:8080`, in a separate `fe-anonymous` context. Exclude `http://localhost:3000/api/.*` so FE discovery evidence is not mixed with the BE track.

Proposed sequence: launch a browser from ZAP; manually traverse every public page and form; run the traditional Spider; run Client Spider or AJAX Spider for client-rendered routes; wait for passive scanning; verify discovered routes and static assets; then run an authorized Medium/Medium active policy against the FE context. Export a separate sanitized report and receipt.

Before use, verify the add-on names and menu locations against the installed ZAP version. Do not report this track as `completed` until the workflow has been forward-tested by the researcher.
