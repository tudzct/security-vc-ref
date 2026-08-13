# Implementation loop

`context -> freeze Prompt E SRs/baseline revision -> start telemetry -> scope -> code -> permitted build/runtime evidence -> persist immutable first-pass audit -> invoke one bug-fixing sub-prompt -> repair -> evidence -> append repair audit -> repeat or stop`

Record timestamp, model/config when known, prompt revision, changed files, token/time telemetry and findings. Categorize repairs as security, UI, flow or technical; business repair metrics are outside this study. Every invocation counts as one total sub-prompt, while only a direct frozen-SR repair counts as a security sub-prompt. Do not create/run tests or weaken validation, behavior or security requirements to hide a finding.
