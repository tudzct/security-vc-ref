---
name: guide-zap-desktop-scan
description: Guide a researcher interactively through authorized OWASP ZAP Desktop security scans of this repository's FE and BE, including anonymous API scanning and staged authenticated or ownership/BOLA workflows. Use for step-by-step ZAP Desktop setup, execution, evidence capture, and result interpretation; do not use to run Dockerized scanners.
---

# Guide ZAP Desktop Scan

Guide the researcher through one authorized scan track at a time. ZAP runs in the Desktop application; Docker Compose remains the mandatory FE/BE/MySQL runtime.

## Interaction contract

1. Establish the selected track, target URLs, authorization, application runtime state, ZAP core version, and whether the track is implemented below.
2. Before the first track on an environment, read and provide [handbooks/environment-setup.md](handbooks/environment-setup.md). Require the researcher to confirm its readiness checks, including the named scan policy, or identify the exact incomplete step. A prior confirmation may be reused only while the same ZAP installation, add-on inventory, proxy configuration, browser capability, and policy remain unchanged.
3. After the environment baseline is ready, prioritize **self-guided handbook**: read the matching track handbook, summarize the approval boundary, provide its path, and ask the researcher to return when blocked or finished. Also state that **AI-guided** mode is available on request. Do not begin step-by-step UI guidance unless the researcher explicitly asks for it, reports a problem, or reports a result that differs from the handbook. When that happens, continue from the reported handbook step and give exactly one corrective or next action at a time. Do not restart a completed sequence or interpret choosing a handbook as approval for targets, credentials, mutation, destructive actions, or expanded scope.
4. Before opening or configuring a track session, propose a unique `ZAP-DESKTOP-YYYY-MM-DD-NNN` run ID. After researcher confirmation, run `scripts/prepare_evidence_workspace.py <RUN-ID> <TRACK>` and show its absolute `session_base_path` and `raw_report_directory` values in copyable code blocks.
5. In AI-guided or handbook-troubleshooting mode, give exactly one actionable UI step at a time. State the expected visible result and wait for the researcher's confirmation before continuing.
6. Do not require screenshots for routine progress or result verification. When the researcher reports confusion, a mismatch, an error, or asks for help with a configuration step, suggest a screenshot of the relevant non-sensitive UI area and use it to troubleshoot. Never ask for screenshots containing credentials, tokens, session identifiers, or sensitive request/response data.
7. Never ask the researcher to paste passwords, JWTs, cookies, session identifiers, full account numbers, or sensitive response bodies into chat or tracked evidence.
8. Treat alerts as scanner observations requiring researcher triage. Do not change source, create repair prompts, or convert alerts into post-generation security-resource metrics.
9. At completion, instruct the researcher to generate the track's required raw report in the printed Git-ignored `raw_report_directory`, then update the sanitized receipt. Do not read, analyze, sanitize, copy, or render the report unless the researcher asks for reporting assistance.
10. After the raw report exists and the receipt is updated, ask whether the researcher wants a report or analysis and which available template/format to use. Do not choose a reporting template or produce findings commentary by default.

## Track routing

- For `be-anonymous`, read [references/be-anonymous.md](references/be-anonymous.md) completely. For self-guided mode, also read and provide [handbooks/be-anonymous.md](handbooks/be-anonymous.md).
- For `fe-anonymous`, read [references/fe-anonymous.md](references/fe-anonymous.md) completely. It is an operationalized track forward-tested with ZAP Desktop 2.17.0. For self-guided mode, also read and provide [handbooks/fe-anonymous.md](handbooks/fe-anonymous.md).
- For `be-authenticated`, read [references/authenticated.md](references/authenticated.md) completely. For self-guided mode, also read and provide [handbooks/be-authenticated.md](handbooks/be-authenticated.md).
- For `fe-authenticated`, read [references/authenticated.md](references/authenticated.md) completely. For self-guided mode, also read and provide [handbooks/fe-authenticated.md](handbooks/fe-authenticated.md).
- For object ownership/BOLA assessment, read [references/ownership-bola.md](references/ownership-bola.md). It is operationalized for two approved application-user identities, seeded owned objects, bounded manual replay, and state verification. For self-guided mode, also read and provide [handbooks/ownership-bola.md](handbooks/ownership-bola.md).
- For valid-data request coverage and evidence handling, also read [references/evidence-and-reporting.md](references/evidence-and-reporting.md).
- For UI/version differences, read [references/ui-troubleshooting.md](references/ui-troubleshooting.md) only when needed.

## Status model

Report each track as one of `ready`, `in_progress`, `blocked`, `completed`, or `not_implemented`. `completed` means the approved discovery/passive/active sequence finished and sanitized evidence plus limitations were recorded; it does not mean the application is secure.

## Boundaries

- Do not start or control ZAP Desktop on the researcher's behalf unless explicitly asked and a suitable UI-control capability is available.
- Do not run ZAP or Semgrep in Docker and do not reintroduce their Docker images, Compose services, or runners.
- Do not scan third-party or production targets. Restrict scope to researcher-authorized local targets.
- MySQL is not a direct ZAP target; ZAP observes only authorized HTTP/WebSocket behavior exposed by FE/BE.
- Do not generate functional tests or test cases.
