# Implementation loop

`context -> freeze Prompt E SRs/baseline revision -> start telemetry -> scope -> code -> permitted build/runtime evidence -> first-pass security audit -> targeted sub-prompt -> repair -> audit again`

Record timestamp, model/config when known, prompt revision, changed files, token/time telemetry and findings. Categorize repairs as business, security, UI, flow or technical. Do not create/run tests or weaken validation, business behavior or security requirements to hide a finding.
