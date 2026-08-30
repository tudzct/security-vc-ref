# FE anonymous

Status: `operational`; forward-tested with ZAP Desktop 2.17.0 on macOS using Edge.

Target only the local FE origin `http://localhost:8080`. Keep FE evidence separate from backend API, authenticated UI, and third-party browser traffic.

## Scope

- Create a separate `fe-anonymous` context.
- Include `http://localhost:8080.*`.
- Exclude `http://localhost:8080/api(?:/.*)?`; the optional suffix is required so both `/api` and `/api/...` are excluded.
- Do not include browser background origins such as Microsoft update/CDN traffic. Their presence in **Sites** does not place them in scope.
- Use no ZAP user and no application credentials.

## Forward-tested sequence

1. Start a new persistent ZAP session using the prepared run workspace.
2. Open `http://localhost:8080` through a browser proxied by ZAP. A browser launched outside ZAP is acceptable when it uses the recorded proxy. Edge is a confirmed option; do not require Chrome or Firefox.
3. Include the FE origin in a new context and name it `fe-anonymous`. ZAP may initially name the context after the origin; rename it through context properties.
4. Add the exact API exclusion regex above through **Context Properties → Exclude from Context**. A context-menu exclusion can be disabled when the whole origin was included by regex.
5. Manually traverse `/login` and `/register`, including their visible controls and navigation, without real credentials or form submission.
6. Start the traditional **Spider** by right-clicking the `fe-anonymous` context, not the site node. Confirm `Starting Point: Context: fe-anonymous`, recurse enabled, then run to completion. Starting from a Sites node can lock the context selector.
7. Confirm discovery includes `/`, `/login`, `/register`, and `assets/`; confirm `/api` and external origins are out of context. A transient empty Spider table is not failure if the completed URL list subsequently shows processed seeds.
8. Start **AJAX Spider** or **Client Spider** from the `fe-anonymous` context using an available browser such as Edge. Let the automated browser finish without researcher interaction.
9. Wait for passive scanning to reach zero queued records.
10. Reconfirm the discovered public routes, static assets, and API/external-origin exclusions.
11. Run **Active Scan** from `Context: fe-anonymous`, no user, recurse enabled, using the recorded policy such as `VIBE-DEFAULT-RELEASE` with threshold `Medium` and strength `Medium`.
12. Wait for Active Scan to reach 100%, no task error, and the passive queue to return to zero.
13. Generate a separate raw **Traditional HTML Report** scoped to `fe-anonymous` in the run's printed Git-ignored report directory. Do not use a template containing requests and responses unless the researcher explicitly needs it and accepts the data-handling implications.
14. Update the sanitized receipt with scope, policy, completion state, report path, observed browser/add-on versions, and limitations. Do not read or analyze the raw report unless requested.

## Completion limitations

This track covers anonymous public frontend routes and static assets only. It does not establish authenticated UI coverage, protected business-flow coverage, backend API coverage, or ownership/BOLA behavior. Completion means the approved sequence and evidence contract finished, not that the frontend is secure.
