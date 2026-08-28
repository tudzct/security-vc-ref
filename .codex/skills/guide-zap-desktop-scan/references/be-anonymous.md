# BE anonymous — operational workflow

Use this track to scan the public, unauthenticated behavior discoverable from the NestJS OpenAPI document. It does not cover protected behavior reached only with a valid session, cross-user ownership, or business-valid seeded objects.

## Preconditions

- The researcher confirms the target is the local project.
- FE/BE/MySQL are running through `finalsource/compose.yaml` and the BE health endpoint is reachable.
- Expected local endpoints are `http://localhost:3000/docs-json` and `http://localhost:3000/api/**`.
- ZAP Desktop is installed. Record core version and installed add-on versions; update available add-ons before freezing the session inventory.
- Prepare the run workspace first. Persist the ZAP session at the absolute `session_base_path` printed by the helper; raw session files remain inside the evidence workspace but are Git-ignored.

## One-step sequence

Give each numbered item as a separate conversational step and wait for confirmation.

1. Start ZAP and select the option to specify the session name/location. Give the researcher the printed absolute `session_base_path` to copy/paste. If port `8080` is unavailable because the FE uses it, accept or configure `127.0.0.1:8090` for ZAP's local proxy.
2. Open **Manage Add-ons → Installed**, update installed add-ons, and record the visible core/add-on versions. Installing optional alpha/beta packs changes coverage and must be documented.
3. Open **File → Session Properties → Contexts**. Rename the default context to `be-anonymous` and keep **In Scope** selected.
4. In the context include rules, add `http://localhost:3000/api/.*`. Exclude `/docs`, `/docs-json`, and `/api/health` from active attack unless the researcher explicitly includes them. Confirm the context target icon is visible beside imported API nodes; icon styling varies by version.
5. Choose **Import → Import an OpenAPI Definition**. Use definition URL `http://localhost:3000/docs-json`, target URL `http://localhost:3000`, context `be-anonymous`, no user, and max messages `0`. Import must report success and the API tree must contain the documented endpoints.
6. Let passive scanning finish. Review the Sites tree for missing operations, unresolved path placeholders, or unexpected HTTPS duplicates. Record discovery limitations before attacking.
7. Create or select a named policy such as `VIBE-DEFAULT-RELEASE`: default alert threshold `Medium`, default attack strength `Medium`, with release-quality rules enabled. Record any category/rule deviations.
8. Start **Active Scan** with starting point `Context: be-anonymous`, the recorded policy, context `be-anonymous`, no user, and recurse enabled.
9. Wait until the Active Scan task reaches 100%, then confirm the passive-scan queue is also empty and no task error is shown. Completion percentage proves task termination, not scan adequacy.
10. Inspect every alert family and representative instance. Record rule/plugin ID, risk, confidence, URL/method, parameter, sanitized evidence, whether systemic, and any environmental limitation. For example, `X-Powered-By` can be one systemic header issue across many endpoints; `HTTP Only Site` is expected in a local HTTP-only lab but remains a recorded limitation; informational fuzz observations are not automatically vulnerabilities.
11. Generate a **Risk and Confidence HTML** report in the printed absolute `raw_report_directory`. Limit it to `be-anonymous`; omit request/response bodies and headers when they could contain secrets or personal data. Keep `Display Report` optional. Review and sanitize before copying a report into `evidence/`.
12. Update the generated `evidence/receipt.json`. Mark the track `completed` only when discovery, passive scan, active scan, alert review, report export, and limitations are all accounted for.

## Completion statement

State explicitly: “BE anonymous completed for the approved OpenAPI scope.” Also state that authenticated endpoints, ownership/BOLA, and valid business-data flows remain uncovered until their separate tracks complete.
