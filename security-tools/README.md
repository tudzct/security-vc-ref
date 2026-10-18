# Desktop security-tool evidence workspace

Security scanners are operated by the researcher outside Docker. This directory stores local scanner artifacts and sanitized evidence; it contains no scanner runtime, image, rule catalog or executable policy.

- ZAP Desktop workspace: `security-tools/zap-desktop/`
- Semgrep Desktop/manual workflow: not implemented yet; create a separate evidence layout only after its guide is approved.

Raw scanner artifacts may contain credentials, cookies, authorization headers, personal data and response bodies. They are Git-ignored. Only sanitized evidence may be committed.
