# Use-case generation audit — UC-010-SOL61-MEDIUM-R03

> Researcher-readable deterministic view of the canonical JSON. This Markdown is not evidence or a source of truth.

## Identification

- **Run ID:** UC-010-SOL61-MEDIUM-R03
- **Run status:** complete
- **Unified experiment configuration ID/path/checksum:** RQ3-SOL61-MEDIUM-20261011-UC010 / docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC010.json / sha256:a685259f3a10ca1bb47bf37dfdfc0d69dce589d10e4aa261ae7860408c40b883
- **Comparison group ID and researcher ID:** RQ3-SOL61-MEDIUM-20261011 / Hà Hoàng Lộc
- **Use case ID and name:** UC-010 / View Monthly Expenses
- **Replicate index and run order:** 3 / 10
- **Audit protocol:** fixed
- **Input-bundle/code revision:** `null`
- **Confirmed model-selection artifact:** docs/02-construction/implementation/UC-010/runs/UC-010-SOL61-MEDIUM-R03/run-activation.json
- **Run-specific model-selection projection:** `null`
- **Model-selection gate version:** 3
- **Generation model requested label:** 6.1 Sol Medium
- **Generation requested model/reasoning:** gpt-6.1-sol / medium / standard
- **Generation effective model/snapshot/reasoning:** `null` / `null` / `null`
- **Generation telemetry limitation:** `null`
- **Audit requested model/reasoning:** gpt-6.1-sol / medium / standard
- **Audit effective model/snapshot/reasoning:** `null` / `null` / `null`
- **Audit telemetry limitation:** `null`
- **Codex client pre-generation version:** codex-cli 0.162.0-alpha.17.2
- **Audit Codex client version:** codex-cli 0.162.0-alpha.17.2
- **Model configuration key:** gpt-6.1-sol::medium::standard::r3
- **UC complexity level and score:** Medium / 9

### Complexity rationale/components

- **Actors:** 0
- **Main Flow Steps:** 2
- **Alternate Exception Flows:** 2
- **Data Entities:** 0
- **Integrations:** 1
- **Security Sensitivity:** 2
- **Ui States:** 2

### Baseline

- _(empty)_

## Generation efficiency

- **Timing method:** system_timestamp_delta
- **Prompt generation start ISO/epoch ms:** 2026-10-11T18:32:50.470+07:00 / 1791718370470
- **Prompt generation end ISO/epoch ms:** 2026-10-11T18:34:10.966+07:00 / 1791718450967
- **Prompt generation duration seconds:** 80.497
- **First generation start ISO/epoch ms:** 2026-10-11T18:35:29.564+07:00 / 1791718529564
- **First generation end ISO/epoch ms:** 2026-10-11T18:37:14.537+07:00 / 1791718634537
- **First generation duration seconds:** 104.973
- **All sub-prompt count:** 5
- **Security repair sub-prompt count:** 0
- **Total all-repair duration seconds:** 513.417
- **Total security-repair duration seconds:** 0
- **Whole-UC active duration seconds:** 698.887
- **Initial input/output/total tokens:** `null` / `null` / `null`
- **All repair tokens:** `null`
- **Whole-UC tokens:** `null`
- **Token telemetry limitation:** No independently observed per-phase token counters are exposed. Workflow observation must run in a separate post-run turn after terminal finalization.

### Initial generation and build evidence

- _(empty)_

### Repair iterations

| Repair ID | Category | Trigger | Error fingerprint | Requirement IDs | Model/config | Start ISO/epoch ms | End ISO/epoch ms | Duration seconds | Tokens | Status | Sub-prompt/evidence |
|---|---|---|---|---|---|---|---|---:|---:|---|---|
| repair-001 | ui | ui_review | expense-yaxis-currency-clipped | `["UC-010-Prompt-B"]` | gpt-6.1-sol / medium / standard | 2026-10-11T18:40:30.459+07:00 / 1791718830460 | 2026-10-11T18:41:46.377+07:00 / 1791718906377 | 75.917 | `null` | resolved | docs/02-construction/implementation/UC-010/sub-prompts/repair-001.md / docs/03-audit/UC-010/current-month.png: long currency axis labels clipped / docs/03-audit/UC-010/monthly-summary.png: compact dollar ticks entirely visible; Docker FE build/lint passed |
| repair-002 | ui | ui_review | expense-static-icons-divider-footer-offset | `["UC-010-Prompt-B"]` | gpt-6.1-sol / medium / standard | 2026-10-11T18:43:24.421+07:00 / 1791719004421 | 2026-10-11T18:44:59.712+07:00 / 1791719099712 | 95.291 | `null` | resolved | docs/02-construction/implementation/UC-010/sub-prompts/repair-002.md / docs/03-audit/UC-010/monthly-summary.png: Housing icon repeated, divider/footer offsets / docs/03-audit/UC-010/monthly-summary-repair-002.png: corrected icons and divider/footer; Docker FE build/lint passed |
| repair-003 | ui | ui_review | expense-font-registration-projection-incomplete | `["UC-010-Prompt-B"]` | gpt-6.1-sol / medium / standard | 2026-10-11T18:44:59.756+07:00 / 1791719099757 | 2026-10-11T18:46:51.622+07:00 / 1791719211623 | 111.866 | `null` | resolved | docs/02-construction/implementation/UC-010/sub-prompts/repair-003.md / Browser iterable font projection returned an empty list; this initially suggested unregistered fonts / Follow-up CSSOM inspection showed existing font-face rules and FontFaceSet size. Initial hypothesis unsupported; redundant source change rolled back. No font improvement claimed. |
| repair-004 | ui | ui_review | expense-static-illustration-fidelity | `["UC-010-Prompt-B"]` | gpt-6.1-sol / medium / standard | 2026-10-11T18:46:51.672+07:00 / 1791719211673 | 2026-10-11T18:48:18.592+07:00 / 1791719298593 | 86.92 | `null` | resolved | docs/02-construction/implementation/UC-010/sub-prompts/repair-004.md / docs/03-audit/UC-010/visual-comparison.json: first SSIM 0.850, static illustration raster mismatch / docs/03-audit/UC-010/monthly-summary-final.png and visual-comparison.json: SSIM 0.913812; live chart/navigation remain components; Docker FE build/lint passed |
| repair-005 | ui | ui_review | expense-mobile-month-label-collisions | `["UC-010-Prompt-B"]` | gpt-6.1-sol / medium / standard | 2026-10-11T18:48:18.639+07:00 / 1791719298639 | 2026-10-11T18:50:42.061+07:00 / 1791719442062 | 143.423 | `null` | resolved | docs/02-construction/implementation/UC-010/sub-prompts/repair-005.md / docs/03-audit/UC-010/spending-mobile.png: all month labels touching / docs/03-audit/UC-010/spending-mobile-final.png: chart canvas 620px, page 390px, internal horizontal scroll; Docker FE build/lint passed |

#### repair-001 complete record

- **Repair Id:** repair-001
- **Sub Prompt Path:** docs/02-construction/implementation/UC-010/sub-prompts/repair-001.md
- **Category:** ui
- **Trigger:** ui_review
- **Error Fingerprint:** expense-yaxis-currency-clipped

##### Requirement Ids

- UC-010-Prompt-B

- **Source Revision Before:** sha256:aca4d6698eccd481a6dd69273ad6c8b11c8ed1cf79db12d758cd4edde6b2d6cc
- **Source Revision After:** sha256:66157a34aec00352c2a583c0a46112c111177c03ba0fb64240f405ca741c225b
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T18:40:30.459+07:00
- **Started Epoch Ms:** 1791718830460
- **Ended At:** 2026-10-11T18:41:46.377+07:00
- **Ended Epoch Ms:** 1791718906377

##### Timing Provenance

###### Start

- **At:** 2026-10-11T18:40:30.459+07:00
- **Epoch Ms:** 1791718830460
- **Uc Id:** UC-010
- **Run Id:** UC-010-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** start
- **Source Revision:** sha256:aca4d6698eccd481a6dd69273ad6c8b11c8ed1cf79db12d758cd4edde6b2d6cc

###### End

- **At:** 2026-10-11T18:41:46.377+07:00
- **Epoch Ms:** 1791718906377
- **Uc Id:** UC-010
- **Run Id:** UC-010-SOL61-MEDIUM-R03
- **Phase:** repair-001
- **Event:** end
- **Source Revision:** sha256:66157a34aec00352c2a583c0a46112c111177c03ba0fb64240f405ca741c225b


- **Duration Seconds:** 75.917
- **Total Tokens:** `null`
- **Tokens Unavailable Reason:** Per-repair token counters unavailable from tool session

##### Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard

##### Files Changed

- finalsource/fe/src/components/expenses/ExpenseSummaryChart.tsx

- **Evidence Before:** docs/03-audit/UC-010/current-month.png: long currency axis labels clipped
- **Evidence After:** docs/03-audit/UC-010/monthly-summary.png: compact dollar ticks entirely visible; Docker FE build/lint passed
- **Status:** resolved

#### repair-002 complete record

- **Repair Id:** repair-002
- **Sub Prompt Path:** docs/02-construction/implementation/UC-010/sub-prompts/repair-002.md
- **Category:** ui
- **Trigger:** ui_review
- **Error Fingerprint:** expense-static-icons-divider-footer-offset

##### Requirement Ids

- UC-010-Prompt-B

- **Source Revision Before:** sha256:66157a34aec00352c2a583c0a46112c111177c03ba0fb64240f405ca741c225b
- **Source Revision After:** sha256:29f07aaac35e2eabf506460ea22e49ba92d47cf62a1647c00845bf6bdbe2b5c5
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T18:43:24.421+07:00
- **Started Epoch Ms:** 1791719004421
- **Ended At:** 2026-10-11T18:44:59.712+07:00
- **Ended Epoch Ms:** 1791719099712

##### Timing Provenance

###### Start

- **At:** 2026-10-11T18:43:24.421+07:00
- **Epoch Ms:** 1791719004421
- **Uc Id:** UC-010
- **Run Id:** UC-010-SOL61-MEDIUM-R03
- **Phase:** repair-002
- **Event:** start
- **Source Revision:** sha256:66157a34aec00352c2a583c0a46112c111177c03ba0fb64240f405ca741c225b

###### End

- **At:** 2026-10-11T18:44:59.712+07:00
- **Epoch Ms:** 1791719099712
- **Uc Id:** UC-010
- **Run Id:** UC-010-SOL61-MEDIUM-R03
- **Phase:** repair-002
- **Event:** end
- **Source Revision:** sha256:29f07aaac35e2eabf506460ea22e49ba92d47cf62a1647c00845bf6bdbe2b5c5


- **Duration Seconds:** 95.291
- **Total Tokens:** `null`
- **Tokens Unavailable Reason:** Per-repair token counters unavailable from tool session

##### Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard

##### Files Changed

- finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- finalsource/fe/src/components/expenses/expenses.css

- **Evidence Before:** docs/03-audit/UC-010/monthly-summary.png: Housing icon repeated, divider/footer offsets
- **Evidence After:** docs/03-audit/UC-010/monthly-summary-repair-002.png: corrected icons and divider/footer; Docker FE build/lint passed
- **Status:** resolved

#### repair-003 complete record

- **Repair Id:** repair-003
- **Sub Prompt Path:** docs/02-construction/implementation/UC-010/sub-prompts/repair-003.md
- **Category:** ui
- **Trigger:** ui_review
- **Error Fingerprint:** expense-font-registration-projection-incomplete

##### Requirement Ids

- UC-010-Prompt-B

- **Source Revision Before:** sha256:29f07aaac35e2eabf506460ea22e49ba92d47cf62a1647c00845bf6bdbe2b5c5
- **Source Revision After:** sha256:29f07aaac35e2eabf506460ea22e49ba92d47cf62a1647c00845bf6bdbe2b5c5
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T18:44:59.756+07:00
- **Started Epoch Ms:** 1791719099757
- **Ended At:** 2026-10-11T18:46:51.622+07:00
- **Ended Epoch Ms:** 1791719211623

##### Timing Provenance

###### Start

- **At:** 2026-10-11T18:44:59.756+07:00
- **Epoch Ms:** 1791719099757
- **Uc Id:** UC-010
- **Run Id:** UC-010-SOL61-MEDIUM-R03
- **Phase:** repair-003
- **Event:** start
- **Source Revision:** sha256:29f07aaac35e2eabf506460ea22e49ba92d47cf62a1647c00845bf6bdbe2b5c5

###### End

- **At:** 2026-10-11T18:46:51.622+07:00
- **Epoch Ms:** 1791719211623
- **Uc Id:** UC-010
- **Run Id:** UC-010-SOL61-MEDIUM-R03
- **Phase:** repair-003
- **Event:** end
- **Source Revision:** sha256:29f07aaac35e2eabf506460ea22e49ba92d47cf62a1647c00845bf6bdbe2b5c5


- **Duration Seconds:** 111.866
- **Total Tokens:** `null`
- **Tokens Unavailable Reason:** Per-repair token counters unavailable from tool session

##### Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard

##### Files Changed

- _(empty)_

- **Evidence Before:** Browser iterable font projection returned an empty list; this initially suggested unregistered fonts
- **Evidence After:** Follow-up CSSOM inspection showed existing font-face rules and FontFaceSet size. Initial hypothesis unsupported; redundant source change rolled back. No font improvement claimed.
- **Status:** resolved
- **Resolution:** Hypothesis withdrawn after broader CSSOM evidence; import reverted, no font defect or improvement claimed.

#### repair-004 complete record

- **Repair Id:** repair-004
- **Sub Prompt Path:** docs/02-construction/implementation/UC-010/sub-prompts/repair-004.md
- **Category:** ui
- **Trigger:** ui_review
- **Error Fingerprint:** expense-static-illustration-fidelity

##### Requirement Ids

- UC-010-Prompt-B

- **Source Revision Before:** sha256:29f07aaac35e2eabf506460ea22e49ba92d47cf62a1647c00845bf6bdbe2b5c5
- **Source Revision After:** sha256:fce2742fd6e2a77105618604e7c84bda0ab0cbc1cfa77ffa3498e4792e08edb5
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T18:46:51.672+07:00
- **Started Epoch Ms:** 1791719211673
- **Ended At:** 2026-10-11T18:48:18.592+07:00
- **Ended Epoch Ms:** 1791719298593

##### Timing Provenance

###### Start

- **At:** 2026-10-11T18:46:51.672+07:00
- **Epoch Ms:** 1791719211673
- **Uc Id:** UC-010
- **Run Id:** UC-010-SOL61-MEDIUM-R03
- **Phase:** repair-004
- **Event:** start
- **Source Revision:** sha256:29f07aaac35e2eabf506460ea22e49ba92d47cf62a1647c00845bf6bdbe2b5c5

###### End

- **At:** 2026-10-11T18:48:18.592+07:00
- **Epoch Ms:** 1791719298593
- **Uc Id:** UC-010
- **Run Id:** UC-010-SOL61-MEDIUM-R03
- **Phase:** repair-004
- **Event:** end
- **Source Revision:** sha256:fce2742fd6e2a77105618604e7c84bda0ab0cbc1cfa77ffa3498e4792e08edb5


- **Duration Seconds:** 86.92
- **Total Tokens:** `null`
- **Tokens Unavailable Reason:** Per-repair token counters unavailable from tool session

##### Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard

##### Files Changed

- finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- finalsource/fe/src/components/expenses/expenses.css
- finalsource/fe/src/assets/expenses/frame.png

- **Evidence Before:** docs/03-audit/UC-010/visual-comparison.json: first SSIM 0.850, static illustration raster mismatch
- **Evidence After:** docs/03-audit/UC-010/monthly-summary-final.png and visual-comparison.json: SSIM 0.913812; live chart/navigation remain components; Docker FE build/lint passed
- **Status:** resolved

#### repair-005 complete record

- **Repair Id:** repair-005
- **Sub Prompt Path:** docs/02-construction/implementation/UC-010/sub-prompts/repair-005.md
- **Category:** ui
- **Trigger:** ui_review
- **Error Fingerprint:** expense-mobile-month-label-collisions

##### Requirement Ids

- UC-010-Prompt-B

- **Source Revision Before:** sha256:fce2742fd6e2a77105618604e7c84bda0ab0cbc1cfa77ffa3498e4792e08edb5
- **Source Revision After:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959
- **Timing Method:** system_timestamp_delta

##### Timing Wall Clock

- **Started At:** 2026-10-11T18:48:18.639+07:00
- **Started Epoch Ms:** 1791719298639
- **Ended At:** 2026-10-11T18:50:42.061+07:00
- **Ended Epoch Ms:** 1791719442062

##### Timing Provenance

###### Start

- **At:** 2026-10-11T18:48:18.639+07:00
- **Epoch Ms:** 1791719298639
- **Uc Id:** UC-010
- **Run Id:** UC-010-SOL61-MEDIUM-R03
- **Phase:** repair-005
- **Event:** start
- **Source Revision:** sha256:fce2742fd6e2a77105618604e7c84bda0ab0cbc1cfa77ffa3498e4792e08edb5

###### End

- **At:** 2026-10-11T18:50:42.061+07:00
- **Epoch Ms:** 1791719442062
- **Uc Id:** UC-010
- **Run Id:** UC-010-SOL61-MEDIUM-R03
- **Phase:** repair-005
- **Event:** end
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


- **Duration Seconds:** 143.423
- **Total Tokens:** `null`
- **Tokens Unavailable Reason:** Per-repair token counters unavailable from tool session

##### Model

- **Requested Label:** 6.1 Sol Medium
- **Requested Model Id:** gpt-6.1-sol
- **Requested Reasoning Effort:** medium
- **Requested Reasoning Mode:** standard

##### Files Changed

- finalsource/fe/src/components/expenses/ExpenseSummaryChart.tsx
- finalsource/fe/src/components/expenses/expenses.css

- **Evidence Before:** docs/03-audit/UC-010/spending-mobile.png: all month labels touching
- **Evidence After:** docs/03-audit/UC-010/spending-mobile-final.png: chart canvas 620px, page 390px, internal horizontal scroll; Docker FE build/lint passed
- **Status:** resolved

## Manual baseline

- **Expert 1 estimate:** `null`
- **Expert 2 estimate:** `null`
- **Expert 3 estimate:** `null`
- **Median manual estimate minutes:** `null`
- **Mean manual estimate minutes:** `null`

## Supporting quality metrics

- **UI accuracy percentage:** 95.0
- **UI accuracy status/evidence:** `null`
- **Flow accuracy percentage:** 100.0
- **Flow accuracy status/evidence:** `null`

### Figma evidence

- _(empty)_

### Flow checkpoints

- _(empty)_

### Runtime verification

- `null`

## Independent post-generation security-resource assessment

- **Frozen selected SR total:** 24
- **Security catalog version:** OWASP-2025-CWE-MITRE-4.20@2026-09-26
- **Security result counts:** `{"met":19,"unmet":5,"not_evaluable":0}`
- **not_evaluable breakdown:** `{"not_applicable":0,"insufficient_evidence":0}`
- **Security source revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959
- **Final source hash after terminal repair:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

### Category totals

#### A01

- **Total:** 5
- **Met:** 5
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A02

- **Total:** 2
- **Met:** 1
- **Unmet:** 1
- **Not Evaluable:** 0
- **Coverage Percent:** 50.0

#### A03

- **Total:** 1
- **Met:** 1
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A04

- **Total:** 1
- **Met:** 0
- **Unmet:** 1
- **Not Evaluable:** 0
- **Coverage Percent:** 0.0

#### A05

- **Total:** 2
- **Met:** 2
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A06

- **Total:** 4
- **Met:** 2
- **Unmet:** 2
- **Not Evaluable:** 0
- **Coverage Percent:** 50.0

#### A07

- **Total:** 2
- **Met:** 2
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0

#### A08

- **Total:** 0
- **Met:** 0
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** `null`

#### A09

- **Total:** 3
- **Met:** 2
- **Unmet:** 1
- **Not Evaluable:** 0
- **Coverage Percent:** 66.67

#### A10

- **Total:** 4
- **Met:** 4
- **Unmet:** 0
- **Not Evaluable:** 0
- **Coverage Percent:** 100.0


### Frozen security-resource requirements and final-source evidence

#### Item 1

- **Sr Id:** SR-UC-010-A01-01
- **Sec Id:** SEC-A01-01
- **Cwe Id:** CWE-862
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** The monthly summary is a protected server endpoint returning personal expense aggregates.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.controller.ts:ExpensesController
- **Observation:** Class-level JwtAuthGuard verifies the bearer token; the service restricts the account join to request.user.id. Direct HTTP access without a token returned 401.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts:canActivate
- **Observation:** Class-level JwtAuthGuard verifies the bearer token; the service restricts the account join to request.user.id. Direct HTTP access without a token returned 401.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts:summary
- **Observation:** Class-level JwtAuthGuard verifies the bearer token; the service restricts the account join to request.user.id. Direct HTTP access without a token returned 401.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/expenses/expenses.controller.ts:ExpensesController
- finalsource/be/src/modules/auth/jwt-auth.guard.ts:canActivate
- finalsource/be/src/modules/expenses/expenses.service.ts:summary

- **Result:** none_found
- **Observation:** Checked controller registration, direct backend route and service predicates; no unguarded summary alias or aggregate query bypass was found.

- **Rationale:** The monthly summary is a protected server endpoint returning personal expense aggregates. Class-level JwtAuthGuard verifies the bearer token; the service restricts the account join to request.user.id. Direct HTTP access without a token returned 401. Checked controller registration, direct backend route and service predicates; no unguarded summary alias or aggregate query bypass was found.

#### Item 2

- **Sr Id:** SR-UC-010-A01-02
- **Sec Id:** SEC-A01-02
- **Cwe Id:** CWE-639
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** The request exposes a userId compatibility key while selecting records associated with an application user.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.controller.ts:summary
- **Observation:** The controller never consumes query userId for record selection. Only the verified JWT subject reaches the bound account.userId predicate, addressing key tampering through the MITRE alternative of a non-user-controlled lookup key.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts:summary
- **Observation:** The controller never consumes query userId for record selection. Only the verified JWT subject reaches the bound account.userId predicate, addressing key tampering through the MITRE alternative of a non-user-controlled lookup key.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/api/expenses.ts:getExpenseSummary
- **Observation:** The controller never consumes query userId for record selection. Only the verified JWT subject reaches the bound account.userId predicate, addressing key tampering through the MITRE alternative of a non-user-controlled lookup key.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/expenses/expenses.controller.ts:summary
- finalsource/be/src/modules/expenses/expenses.service.ts:summary
- finalsource/fe/src/api/expenses.ts:getExpenseSummary

- **Result:** none_found
- **Observation:** Checked frontend query parameter, controller arguments and all aggregation predicates; the client-selected key cannot replace the JWT subject.

- **Rationale:** The request exposes a userId compatibility key while selecting records associated with an application user. The controller never consumes query userId for record selection. Only the verified JWT subject reaches the bound account.userId predicate, addressing key tampering through the MITRE alternative of a non-user-controlled lookup key. Checked frontend query parameter, controller arguments and all aggregation predicates; the client-selected key cannot replace the JWT subject.

#### Item 3

- **Sr Id:** SR-UC-010-A01-03
- **Sec Id:** SEC-A01-03
- **Cwe Id:** CWE-548
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Nginx serves the Spending SPA and its public asset directory.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Nginx serves only built frontend output and has no autoindex enablement. Bounded GET /assets/ returned 403 rather than a directory listing.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Nginx serves only built frontend output and has no autoindex enablement. Bounded GET /assets/ returned 403 rather than a directory listing.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** runtime
- **Locator:** docs/03-audit/UC-010/security-boundary-evidence.json
- **Observation:** Nginx serves only built frontend output and has no autoindex enablement. Bounded GET /assets/ returned 403 rather than a directory listing.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/fe/Dockerfile
- docs/03-audit/UC-010/security-boundary-evidence.json

- **Result:** none_found
- **Observation:** Inspected root, static location and fallback location; no additional public directory or listing configuration found.

- **Rationale:** Nginx serves the Spending SPA and its public asset directory. Nginx serves only built frontend output and has no autoindex enablement. Bounded GET /assets/ returned 403 rather than a directory listing. Inspected root, static location and fallback location; no additional public directory or listing configuration found.

#### Item 4

- **Sr Id:** SR-UC-010-A01-04
- **Sec Id:** SEC-A01-04
- **Cwe Id:** CWE-219
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** The application has server credentials and a public frontend document root.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Frontend runtime copies only /app/dist into the web root. Environment files are excluded from build contexts; backend credentials remain environment-supplied and the local .env is outside the Nginx root.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/.dockerignore
- **Observation:** Frontend runtime copies only /app/dist into the web root. Environment files are excluded from build contexts; backend credentials remain environment-supplied and the local .env is outside the Nginx root.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/.dockerignore
- **Observation:** Frontend runtime copies only /app/dist into the web root. Environment files are excluded from build contexts; backend credentials remain environment-supplied and the local .env is outside the Nginx root.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Frontend runtime copies only /app/dist into the web root. Environment files are excluded from build contexts; backend credentials remain environment-supplied and the local .env is outside the Nginx root.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 5

- **Type:** configuration
- **Locator:** .gitignore
- **Observation:** Frontend runtime copies only /app/dist into the web root. Environment files are excluded from build contexts; backend credentials remain environment-supplied and the local .env is outside the Nginx root.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/Dockerfile
- finalsource/fe/.dockerignore
- finalsource/be/.dockerignore
- finalsource/fe/nginx.conf
- .gitignore

- **Result:** none_found
- **Observation:** Checked Docker COPY instructions, Vite entry and public root; no credential/configuration file is copied into publicly served dist.

- **Rationale:** The application has server credentials and a public frontend document root. Frontend runtime copies only /app/dist into the web root. Environment files are excluded from build contexts; backend credentials remain environment-supplied and the local .env is outside the Nginx root. Checked Docker COPY instructions, Vite entry and public root; no credential/configuration file is copied into publicly served dist.

#### Item 5

- **Sr Id:** SR-UC-010-A01-07
- **Sec Id:** SEC-A01-07
- **Cwe Id:** CWE-276
- **Category:** A01
- **Applicability:** applicable
- **Applicability Basis:** Supplied Docker resource ownership and local credential configuration have inspectable permissions.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/be/Dockerfile
- **Observation:** Backend runs as node and frontend uses the unprivileged Nginx image. Retained stat observations show directories 0755 and files 0644, without group/other writes; local secrets have 0600 permissions.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Backend runs as node and frontend uses the unprivileged Nginx image. Retained stat observations show directories 0755 and files 0644, without group/other writes; local secrets have 0600 permissions.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** runtime
- **Locator:** docs/03-audit/UC-010/security-boundary-evidence.json
- **Observation:** Backend runs as node and frontend uses the unprivileged Nginx image. Retained stat observations show directories 0755 and files 0644, without group/other writes; local secrets have 0600 permissions.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/Dockerfile
- finalsource/fe/Dockerfile
- docs/03-audit/UC-010/security-boundary-evidence.json

- **Result:** none_found
- **Observation:** Checked artifact owners/modes and runtime users; public read permission is limited to code/assets rather than secret files, and no world-writable application resource was observed.

- **Rationale:** Supplied Docker resource ownership and local credential configuration have inspectable permissions. Backend runs as node and frontend uses the unprivileged Nginx image. Retained stat observations show directories 0755 and files 0644, without group/other writes; local secrets have 0600 permissions. Checked artifact owners/modes and runtime users; public read permission is limited to code/assets rather than secret files, and no world-writable application resource was observed.

#### Item 6

- **Sr Id:** SR-UC-010-A02-04
- **Sec Id:** SEC-A02-04
- **Cwe Id:** CWE-260
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** MySQL and JWT authentication depend on local configuration values.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Runtime loads secrets from the local environment instead of distributing them in frontend assets. The local .env is ignored, untracked and mode 0600, so its plaintext values are not accessible to other local users through file permissions or the web root.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/database.config.ts
- **Observation:** Runtime loads secrets from the local environment instead of distributing them in frontend assets. The local .env is ignored, untracked and mode 0600, so its plaintext values are not accessible to other local users through file permissions or the web root.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** Runtime loads secrets from the local environment instead of distributing them in frontend assets. The local .env is ignored, untracked and mode 0600, so its plaintext values are not accessible to other local users through file permissions or the web root.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** runtime
- **Locator:** docs/03-audit/UC-010/security-boundary-evidence.json
- **Observation:** Runtime loads secrets from the local environment instead of distributing them in frontend assets. The local .env is ignored, untracked and mode 0600, so its plaintext values are not accessible to other local users through file permissions or the web root.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/compose.yaml
- finalsource/be/src/config/database.config.ts
- finalsource/be/src/modules/auth/auth.module.ts
- docs/03-audit/UC-010/security-boundary-evidence.json

- **Result:** none_found
- **Observation:** Inspected storage location and permissions without reading values; build-context exclusion and web-root separation prevent the scoped configuration-file exposure.

- **Rationale:** MySQL and JWT authentication depend on local configuration values. Runtime loads secrets from the local environment instead of distributing them in frontend assets. The local .env is ignored, untracked and mode 0600, so its plaintext values are not accessible to other local users through file permissions or the web root. Inspected storage location and permissions without reading values; build-context exclusion and web-root separation prevent the scoped configuration-file exposure.

#### Item 7

- **Sr Id:** SR-UC-010-A02-05
- **Sec Id:** SEC-A02-05
- **Cwe Id:** CWE-547
- **Category:** A02
- **Applicability:** applicable
- **Applicability Basis:** The shared authentication path contains security-sensitive work-factor and token settings used to reach the monthly-summary endpoint.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts:register
- **Observation:** JWT lifetime and signing secret are configuration-loaded, but register invokes bcrypt hash(input.password, 10) with a literal work factor. No symbolic/configured bcrypt cost exists in the inspected authentication path.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/app.config.ts
- **Observation:** JWT lifetime and signing secret are configuration-loaded, but register invokes bcrypt hash(input.password, 10) with a literal work factor. No symbolic/configured bcrypt cost exists in the inspected authentication path.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** JWT lifetime and signing secret are configuration-loaded, but register invokes bcrypt hash(input.password, 10) with a literal work factor. No symbolic/configured bcrypt cost exists in the inspected authentication path.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts:register
- finalsource/be/src/config/app.config.ts
- finalsource/be/src/modules/auth/auth.module.ts

- **Result:** contradiction_found
- **Observation:** Checked config loading and environment validation; they configure JWT settings but cannot replace the hard-coded bcrypt cost. This is the scoped security-sensitive constant, not a general literal-value finding.

- **Rationale:** The shared authentication path contains security-sensitive work-factor and token settings used to reach the monthly-summary endpoint. JWT lifetime and signing secret are configuration-loaded, but register invokes bcrypt hash(input.password, 10) with a literal work factor. No symbolic/configured bcrypt cost exists in the inspected authentication path. Checked config loading and environment validation; they configure JWT settings but cannot replace the hard-coded bcrypt cost. This is the scoped security-sensitive constant, not a general literal-value finding.

#### Item 8

- **Sr Id:** SR-UC-010-A03-01
- **Sec Id:** SEC-A03-01
- **Cwe Id:** CWE-1329
- **Category:** A03
- **Applicability:** applicable
- **Applicability Basis:** The UC depends on replaceable React/Recharts, Nest/TypeORM/MySQL and web-server components.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/package.json
- **Observation:** Component versions are declared through replaceable package manifests/lockfiles and Docker images; source can be rebuilt with updated dependencies. The actual Compose rebuild demonstrates this software replacement path.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/fe/package-lock.json
- **Observation:** Component versions are declared through replaceable package manifests/lockfiles and Docker images; source can be rebuilt with updated dependencies. The actual Compose rebuild demonstrates this software replacement path.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/be/package.json
- **Observation:** Component versions are declared through replaceable package manifests/lockfiles and Docker images; source can be rebuilt with updated dependencies. The actual Compose rebuild demonstrates this software replacement path.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/be/package-lock.json
- **Observation:** Component versions are declared through replaceable package manifests/lockfiles and Docker images; source can be rebuilt with updated dependencies. The actual Compose rebuild demonstrates this software replacement path.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 5

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Component versions are declared through replaceable package manifests/lockfiles and Docker images; source can be rebuilt with updated dependencies. The actual Compose rebuild demonstrates this software replacement path.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 6

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Component versions are declared through replaceable package manifests/lockfiles and Docker images; source can be rebuilt with updated dependencies. The actual Compose rebuild demonstrates this software replacement path.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 7

- **Type:** configuration
- **Locator:** finalsource/be/Dockerfile
- **Observation:** Component versions are declared through replaceable package manifests/lockfiles and Docker images; source can be rebuilt with updated dependencies. The actual Compose rebuild demonstrates this software replacement path.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/package.json
- finalsource/fe/package-lock.json
- finalsource/be/package.json
- finalsource/be/package-lock.json
- finalsource/compose.yaml
- finalsource/fe/Dockerfile
- finalsource/be/Dockerfile

- **Result:** none_found
- **Observation:** Inspected manifests and image/build references; no unreplaceable embedded software component was found. This does not claim supplier monitoring or absence of known vulnerabilities.

- **Rationale:** The UC depends on replaceable React/Recharts, Nest/TypeORM/MySQL and web-server components. Component versions are declared through replaceable package manifests/lockfiles and Docker images; source can be rebuilt with updated dependencies. The actual Compose rebuild demonstrates this software replacement path. Inspected manifests and image/build references; no unreplaceable embedded software component was found. This does not claim supplier monitoring or absence of known vulnerabilities.

#### Item 9

- **Sr Id:** SR-UC-010-A04-04
- **Sec Id:** SEC-A04-04
- **Cwe Id:** CWE-523
- **Category:** A04
- **Applicability:** applicable
- **Applicability Basis:** Bearer credentials travel from the Spending browser client to the supplied API runtime.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/expenses.ts:getExpenseSummary
- **Observation:** The supplied Nginx listener and backend/proxy URLs use HTTP, including the observed localhost:8088/3008 endpoints. No TLS listener, certificate or HTTPS redirect is supplied, so bearer transmission is not protected by SSL/TLS in this runtime.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/api/httpClient.ts
- **Observation:** The supplied Nginx listener and backend/proxy URLs use HTTP, including the observed localhost:8088/3008 endpoints. No TLS listener, certificate or HTTPS redirect is supplied, so bearer transmission is not protected by SSL/TLS in this runtime.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** The supplied Nginx listener and backend/proxy URLs use HTTP, including the observed localhost:8088/3008 endpoints. No TLS listener, certificate or HTTPS redirect is supplied, so bearer transmission is not protected by SSL/TLS in this runtime.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** The supplied Nginx listener and backend/proxy URLs use HTTP, including the observed localhost:8088/3008 endpoints. No TLS listener, certificate or HTTPS redirect is supplied, so bearer transmission is not protected by SSL/TLS in this runtime.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 5

- **Type:** runtime
- **Locator:** docs/03-audit/UC-010/runtime-final.json
- **Observation:** The supplied Nginx listener and backend/proxy URLs use HTTP, including the observed localhost:8088/3008 endpoints. No TLS listener, certificate or HTTPS redirect is supplied, so bearer transmission is not protected by SSL/TLS in this runtime.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/api/expenses.ts:getExpenseSummary
- finalsource/fe/src/api/httpClient.ts
- finalsource/fe/nginx.conf
- finalsource/compose.yaml
- docs/03-audit/UC-010/runtime-final.json

- **Result:** contradiction_found
- **Observation:** Inspected client base URL, proxy_pass, listeners and Compose ports. No external TLS terminator is inferred; loopback/development use does not implement the preferred transport mitigation.

- **Rationale:** Bearer credentials travel from the Spending browser client to the supplied API runtime. The supplied Nginx listener and backend/proxy URLs use HTTP, including the observed localhost:8088/3008 endpoints. No TLS listener, certificate or HTTPS redirect is supplied, so bearer transmission is not protected by SSL/TLS in this runtime. Inspected client base URL, proxy_pass, listeners and Compose ports. No external TLS terminator is inferred; loopback/development use does not implement the preferred transport mitigation.

#### Item 10

- **Sr Id:** SR-UC-010-A05-01
- **Sec Id:** SEC-A05-01
- **Cwe Id:** CWE-89
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** The summary constructs a database aggregate scoped by the authenticated user.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts:summary
- **Observation:** TypeORM binds userId and Expense through named parameters; SELECT, GROUP BY, MONTH/YEAR and sort expressions are fixed server-authored strings. Request values are not interpolated into SQL.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** TypeORM binds userId and Expense through named parameters; SELECT, GROUP BY, MONTH/YEAR and sort expressions are fixed server-authored strings. Request values are not interpolated into SQL.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/expenses/expenses.service.ts:summary
- finalsource/be/src/modules/auth/jwt-auth.guard.ts

- **Result:** none_found
- **Observation:** Traced controller-to-service arguments and every query-builder clause; query userId is unused and no external expression or raw dynamic SQL reaches this aggregation.

- **Rationale:** The summary constructs a database aggregate scoped by the authenticated user. TypeORM binds userId and Expense through named parameters; SELECT, GROUP BY, MONTH/YEAR and sort expressions are fixed server-authored strings. Request values are not interpolated into SQL. Traced controller-to-service arguments and every query-builder clause; query userId is unused and no external expression or raw dynamic SQL reaches this aggregation.

#### Item 11

- **Sr Id:** SR-UC-010-A05-03
- **Sec Id:** SEC-A05-03
- **Cwe Id:** CWE-79
- **Category:** A05
- **Applicability:** applicable
- **Applicability Basis:** The UI renders session names, monthly data, safe API error messages and tooltip content.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/components/expenses/ExpenseSummaryChart.tsx
- **Observation:** Dynamic text is rendered through React JSX bindings and Recharts text/number formatting; the HTML declares UTF-8. No raw-HTML, script or user-derived URL sink exists in the scoped chart/page.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/components/transactions/TransactionsLayout.tsx
- **Observation:** Dynamic text is rendered through React JSX bindings and Recharts text/number formatting; the HTML declares UTF-8. No raw-HTML, script or user-derived URL sink exists in the scoped chart/page.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/index.html
- **Observation:** Dynamic text is rendered through React JSX bindings and Recharts text/number formatting; the HTML declares UTF-8. No raw-HTML, script or user-derived URL sink exists in the scoped chart/page.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/components/expenses/ExpenseSummaryChart.tsx
- finalsource/fe/src/components/transactions/TransactionsLayout.tsx
- finalsource/fe/index.html

- **Result:** none_found
- **Observation:** Checked chart error/table bindings, profile name, route targets and source searches for raw HTML/eval sinks; found no bypass of framework escaping.

- **Rationale:** The UI renders session names, monthly data, safe API error messages and tooltip content. Dynamic text is rendered through React JSX bindings and Recharts text/number formatting; the HTML declares UTF-8. No raw-HTML, script or user-derived URL sink exists in the scoped chart/page. Checked chart error/table bindings, profile name, route targets and source searches for raw HTML/eval sinks; found no bypass of framework escaping.

#### Item 12

- **Sr Id:** SR-UC-010-A06-01
- **Sec Id:** SEC-A06-01
- **Cwe Id:** CWE-598
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** The expense request carries a bearer credential and an opaque current-user compatibility identifier.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/api/expenses.ts:getExpenseSummary
- **Observation:** Bearer accessToken is sent only in the Authorization header. Neither credentials nor expense amounts are placed in the query string. The sole userId parameter is a non-secret integer compatibility key and is not authoritative for access.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/api/httpClient.ts
- **Observation:** Bearer accessToken is sent only in the Authorization header. Neither credentials nor expense amounts are placed in the query string. The sole userId parameter is a non-secret integer compatibility key and is not authoritative for access.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.controller.ts
- **Observation:** Bearer accessToken is sent only in the Authorization header. Neither credentials nor expense amounts are placed in the query string. The sole userId parameter is a non-secret integer compatibility key and is not authoritative for access.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/api/expenses.ts:getExpenseSummary
- finalsource/fe/src/api/httpClient.ts
- finalsource/be/src/modules/expenses/expenses.controller.ts

- **Result:** none_found
- **Observation:** Inspected the entire request construction and URL parameters; no token, password, email, name or financial payload is appended to URLs. This does not claim that the opaque identifier authorizes access.

- **Rationale:** The expense request carries a bearer credential and an opaque current-user compatibility identifier. Bearer accessToken is sent only in the Authorization header. Neither credentials nor expense amounts are placed in the query string. The sole userId parameter is a non-secret integer compatibility key and is not authoritative for access. Inspected the entire request construction and URL parameters; no token, password, email, name or financial payload is appended to URLs. This does not claim that the opaque identifier authorizes access.

#### Item 13

- **Sr Id:** SR-UC-010-A06-03
- **Sec Id:** SEC-A06-03
- **Cwe Id:** CWE-525
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** The Spending page and successful summary expose personal financial data to the browser.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** There is no restrictive Cache-Control policy on the dynamic page/API path. The only explicit policy is public immutable for static assets; main/controller contain no no-cache/no-store header control for expense responses.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** There is no restrictive Cache-Control policy on the dynamic page/API path. The only explicit policy is public immutable for static assets; main/controller contain no no-cache/no-store header control for expense responses.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.controller.ts
- **Observation:** There is no restrictive Cache-Control policy on the dynamic page/API path. The only explicit policy is public immutable for static assets; main/controller contain no no-cache/no-store header control for expense responses.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** runtime
- **Locator:** docs/03-audit/UC-010/security-boundary-evidence.json
- **Observation:** There is no restrictive Cache-Control policy on the dynamic page/API path. The only explicit policy is public immutable for static assets; main/controller contain no no-cache/no-store header control for expense responses.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts
- finalsource/be/src/modules/expenses/expenses.controller.ts
- docs/03-audit/UC-010/security-boundary-evidence.json

- **Result:** contradiction_found
- **Observation:** Inspected Nginx locations, global middleware and summary handler plus retained response headers; no restrictive sensitive-response caching mechanism was found.

- **Rationale:** The Spending page and successful summary expose personal financial data to the browser. There is no restrictive Cache-Control policy on the dynamic page/API path. The only explicit policy is public immutable for static assets; main/controller contain no no-cache/no-store header control for expense responses. Inspected Nginx locations, global middleware and summary handler plus retained response headers; no restrictive sensitive-response caching mechanism was found.

#### Item 14

- **Sr Id:** SR-UC-010-A06-05
- **Sec Id:** SEC-A06-05
- **Cwe Id:** CWE-602
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** The client supplies session credentials/userId and may drop expired locally stored sessions.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts
- **Observation:** Server verification is independent of client session checks: JwtAuthGuard verifies the token and extracts the subject; the query restricts accounts to that subject. Removing frontend checks or changing client userId cannot remove these server decisions.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/api/expenses.ts
- **Observation:** Server verification is independent of client session checks: JwtAuthGuard verifies the token and extracts the subject; the query restricts accounts to that subject. Removing frontend checks or changing client userId cannot remove these server decisions.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** Server verification is independent of client session checks: JwtAuthGuard verifies the token and extracts the subject; the query restricts accounts to that subject. Removing frontend checks or changing client userId cannot remove these server decisions.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** Server verification is independent of client session checks: JwtAuthGuard verifies the token and extracts the subject; the query restricts accounts to that subject. Removing frontend checks or changing client userId cannot remove these server decisions.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/src/utils/authStorage.ts
- finalsource/fe/src/api/expenses.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/modules/expenses/expenses.service.ts

- **Result:** none_found
- **Observation:** Compared browser storage/request behavior with guard/service predicates; no client-only authorization decision substitutes for the server controls.

- **Rationale:** The client supplies session credentials/userId and may drop expired locally stored sessions. Server verification is independent of client session checks: JwtAuthGuard verifies the token and extracts the subject; the query restricts accounts to that subject. Removing frontend checks or changing client userId cannot remove these server decisions. Compared browser storage/request behavior with guard/service predicates; no client-only authorization decision substitutes for the server controls.

#### Item 15

- **Sr Id:** SR-UC-010-A06-06
- **Sec Id:** SEC-A06-06
- **Cwe Id:** CWE-1021
- **Category:** A06
- **Applicability:** applicable
- **Applicability Basis:** The Spending page is rendered in a browser and can be embedded unless its response restricts framing.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** The inspected response configuration and observed page headers contain neither CSP frame-ancestors nor X-Frame-Options. No page-level equivalent restriction is present.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** The inspected response configuration and observed page headers contain neither CSP frame-ancestors nor X-Frame-Options. No page-level equivalent restriction is present.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** runtime
- **Locator:** docs/03-audit/UC-010/security-boundary-evidence.json
- **Observation:** The inspected response configuration and observed page headers contain neither CSP frame-ancestors nor X-Frame-Options. No page-level equivalent restriction is present.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/nginx.conf
- finalsource/be/src/main.ts
- docs/03-audit/UC-010/security-boundary-evidence.json

- **Result:** contradiction_found
- **Observation:** Checked both server header configuration and actual Spending response. No embedded-content directive is mistakenly counted as a restriction on being embedded.

- **Rationale:** The Spending page is rendered in a browser and can be embedded unless its response restricts framing. The inspected response configuration and observed page headers contain neither CSP frame-ancestors nor X-Frame-Options. No page-level equivalent restriction is present. Checked both server header configuration and actual Spending response. No embedded-content directive is mistakenly counted as a restriction on being embedded.

#### Item 16

- **Sr Id:** SR-UC-010-A07-01
- **Sec Id:** SEC-A07-01
- **Cwe Id:** CWE-613
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** The protected summary accepts signed bearer sessions.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** JwtModule signs credentials with a configured positive expiresIn lifetime. The guard invokes verifyAsync without ignoreExpiration; browser storage also rejects expired sessions. Expiry is enforced on the server rather than only by browser timestamps.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/config/app.config.ts
- **Observation:** JwtModule signs credentials with a configured positive expiresIn lifetime. The guard invokes verifyAsync without ignoreExpiration; browser storage also rejects expired sessions. Expiry is enforced on the server rather than only by browser timestamps.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/config/environment.validation.ts
- **Observation:** JwtModule signs credentials with a configured positive expiresIn lifetime. The guard invokes verifyAsync without ignoreExpiration; browser storage also rejects expired sessions. Expiry is enforced on the server rather than only by browser timestamps.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** JwtModule signs credentials with a configured positive expiresIn lifetime. The guard invokes verifyAsync without ignoreExpiration; browser storage also rejects expired sessions. Expiry is enforced on the server rather than only by browser timestamps.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 5

- **Type:** source
- **Locator:** finalsource/fe/src/utils/authStorage.ts
- **Observation:** JwtModule signs credentials with a configured positive expiresIn lifetime. The guard invokes verifyAsync without ignoreExpiration; browser storage also rejects expired sessions. Expiry is enforced on the server rather than only by browser timestamps.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/config/app.config.ts
- finalsource/be/src/config/environment.validation.ts
- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/fe/src/utils/authStorage.ts

- **Result:** none_found
- **Observation:** Inspected signing configuration, lifetime validation and verification options; no summary-specific expiration bypass or unbounded token variant exists.

- **Rationale:** The protected summary accepts signed bearer sessions. JwtModule signs credentials with a configured positive expiresIn lifetime. The guard invokes verifyAsync without ignoreExpiration; browser storage also rejects expired sessions. Expiry is enforced on the server rather than only by browser timestamps. Inspected signing configuration, lifetime validation and verification options; no summary-specific expiration bypass or unbounded token variant exists.

#### Item 17

- **Sr Id:** SR-UC-010-A07-05
- **Sec Id:** SEC-A07-05
- **Cwe Id:** CWE-259
- **Category:** A07
- **Applicability:** applicable
- **Applicability Basis:** The shared login and outbound database authentication paths are used by this protected feature.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.service.ts
- **Observation:** Inbound passwords are salted bcrypt hashes compared during login. Database/JWT secrets are loaded externally, and local secret storage permissions are 0600. No literal default application password or embedded database password exists in the scoped source.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/auth.module.ts
- **Observation:** Inbound passwords are salted bcrypt hashes compared during login. Database/JWT secrets are loaded externally, and local secret storage permissions are 0600. No literal default application password or embedded database password exists in the scoped source.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/config/database.config.ts
- **Observation:** Inbound passwords are salted bcrypt hashes compared during login. Database/JWT secrets are loaded externally, and local secret storage permissions are 0600. No literal default application password or embedded database password exists in the scoped source.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** Inbound passwords are salted bcrypt hashes compared during login. Database/JWT secrets are loaded externally, and local secret storage permissions are 0600. No literal default application password or embedded database password exists in the scoped source.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 5

- **Type:** runtime
- **Locator:** docs/03-audit/UC-010/security-boundary-evidence.json
- **Observation:** Inbound passwords are salted bcrypt hashes compared during login. Database/JWT secrets are loaded externally, and local secret storage permissions are 0600. No literal default application password or embedded database password exists in the scoped source.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/auth.service.ts
- finalsource/be/src/modules/auth/auth.module.ts
- finalsource/be/src/config/database.config.ts
- finalsource/compose.yaml
- docs/03-audit/UC-010/security-boundary-evidence.json

- **Result:** none_found
- **Observation:** Inspected both inbound authentication and outgoing database configuration, without reading local values; synthetic runtime credentials are not part of generated source.

- **Rationale:** The shared login and outbound database authentication paths are used by this protected feature. Inbound passwords are salted bcrypt hashes compared during login. Database/JWT secrets are loaded externally, and local secret storage permissions are 0600. No literal default application password or embedded database password exists in the scoped source. Inspected both inbound authentication and outgoing database configuration, without reading local values; synthetic runtime credentials are not part of generated source.

#### Item 18

- **Sr Id:** SR-UC-010-A09-01
- **Sec Id:** SEC-A09-01
- **Cwe Id:** CWE-117
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** Nginx access logging handles user-controlled request targets and header fields for the UC browser route.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** configuration
- **Locator:** finalsource/fe/Dockerfile
- **Observation:** Retained nginx -T observation shows the inherited main log format and no escape=none. Nginx default variable escaping encodes control characters, quotes and backslashes, addressing record-boundary injection; the application adds no untrusted direct log sink.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** Retained nginx -T observation shows the inherited main log format and no escape=none. Nginx default variable escaping encodes control characters, quotes and backslashes, addressing record-boundary injection; the application adds no untrusted direct log sink.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** runtime
- **Locator:** docs/03-audit/UC-010/security-boundary-evidence.json
- **Observation:** Retained nginx -T observation shows the inherited main log format and no escape=none. Nginx default variable escaping encodes control characters, quotes and backslashes, addressing record-boundary injection; the application adds no untrusted direct log sink.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/fe/Dockerfile
- finalsource/fe/nginx.conf
- docs/03-audit/UC-010/security-boundary-evidence.json

- **Result:** none_found
- **Observation:** Checked app log calls and Nginx main format/overrides. The official log_format documentation confirms default escaping: https://nginx.org/en/docs/http/ngx_http_log_module.html#log_format . No format overrides disable it.

- **Rationale:** Nginx access logging handles user-controlled request targets and header fields for the UC browser route. Retained nginx -T observation shows the inherited main log format and no escape=none. Nginx default variable escaping encodes control characters, quotes and backslashes, addressing record-boundary injection; the application adds no untrusted direct log sink. Checked app log calls and Nginx main format/overrides. The official log_format documentation confirms default escaping: https://nginx.org/en/docs/http/ngx_http_log_module.html#log_format . No format overrides disable it.

#### Item 19

- **Sr Id:** SR-UC-010-A09-02
- **Sec Id:** SEC-A09-02
- **Cwe Id:** CWE-532
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** The UC runs through application and Nginx logging configuration with access to bearer credentials and financial aggregates.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** ExpensesService does not log tokens, query rows or caught database errors; SQL logging is false. Inherited Nginx main format logs request/status metadata, not the Authorization header, body, passwords or response aggregates.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/database/database.module.ts
- **Observation:** ExpensesService does not log tokens, query rows or caught database errors; SQL logging is false. Inherited Nginx main format logs request/status metadata, not the Authorization header, body, passwords or response aggregates.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/fe/nginx.conf
- **Observation:** ExpensesService does not log tokens, query rows or caught database errors; SQL logging is false. Inherited Nginx main format logs request/status metadata, not the Authorization header, body, passwords or response aggregates.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** runtime
- **Locator:** docs/03-audit/UC-010/security-boundary-evidence.json
- **Observation:** ExpensesService does not log tokens, query rows or caught database errors; SQL logging is false. Inherited Nginx main format logs request/status metadata, not the Authorization header, body, passwords or response aggregates.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/be/src/database/database.module.ts
- finalsource/fe/nginx.conf
- docs/03-audit/UC-010/security-boundary-evidence.json

- **Result:** none_found
- **Observation:** Inspected server source log sinks and complete inherited access-log arguments; no secret/expense value enters a scoped log sink. Public request identifiers are not claimed to be credential secrets.

- **Rationale:** The UC runs through application and Nginx logging configuration with access to bearer credentials and financial aggregates. ExpensesService does not log tokens, query rows or caught database errors; SQL logging is false. Inherited Nginx main format logs request/status metadata, not the Authorization header, body, passwords or response aggregates. Inspected server source log sinks and complete inherited access-log arguments; no secret/expense value enters a scoped log sink. Public request identifiers are not claimed to be credential secrets.

#### Item 20

- **Sr Id:** SR-UC-010-A09-03
- **Sec Id:** SEC-A09-03
- **Cwe Id:** CWE-778
- **Category:** A09
- **Applicability:** applicable
- **Applicability Basis:** JWT verification and access success/failure are explicitly part of the UC and occur on both proxy and directly published backend paths.
- **Status:** unmet

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/auth/jwt-auth.guard.ts
- **Observation:** The guard and global filter throw/return errors without logging authentication or authorization outcomes. Nginx generic access logs cover proxy requests, but the directly published backend port bypasses that logger and has no equivalent request/security-event middleware.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** The guard and global filter throw/return errors without logging authentication or authorization outcomes. Nginx generic access logs cover proxy requests, but the directly published backend port bypasses that logger and has no equivalent request/security-event middleware.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** The guard and global filter throw/return errors without logging authentication or authorization outcomes. Nginx generic access logs cover proxy requests, but the directly published backend port bypasses that logger and has no equivalent request/security-event middleware.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** configuration
- **Locator:** finalsource/compose.yaml
- **Observation:** The guard and global filter throw/return errors without logging authentication or authorization outcomes. Nginx generic access logs cover proxy requests, but the directly published backend port bypasses that logger and has no equivalent request/security-event middleware.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/auth/jwt-auth.guard.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/be/src/main.ts
- finalsource/compose.yaml

- **Result:** contradiction_found
- **Observation:** Searched backend log calls and bootstrap logging registration. Nest startup logs and Nginx proxy statuses do not cover direct backend verification events on every relevant path.

- **Rationale:** JWT verification and access success/failure are explicitly part of the UC and occur on both proxy and directly published backend paths. The guard and global filter throw/return errors without logging authentication or authorization outcomes. Nginx generic access logs cover proxy requests, but the directly published backend port bypasses that logger and has no equivalent request/security-event middleware. Searched backend log calls and bootstrap logging registration. Nest startup logs and Nginx proxy statuses do not cover direct backend verification events on every relevant path.

#### Item 21

- **Sr Id:** SR-UC-010-A10-01
- **Sec Id:** SEC-A10-01
- **Cwe Id:** CWE-252
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** The monthly query and asynchronous frontend retrieval have return values and failure branches.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** Database calls are awaited inside catch handling and return an array; the frontend awaits retrieval, catches failure and distinguishes an empty array from populated results. The runtime query failure was converted to HTTP 500 rather than mistaken for a successful aggregate.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/api/expenses.ts
- **Observation:** Database calls are awaited inside catch handling and return an array; the frontend awaits retrieval, catches failure and distinguishes an empty array from populated results. The runtime query failure was converted to HTTP 500 rather than mistaken for a successful aggregate.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/components/expenses/ExpenseSummaryChart.tsx
- **Observation:** Database calls are awaited inside catch handling and return an array; the frontend awaits retrieval, catches failure and distinguishes an empty array from populated results. The runtime query failure was converted to HTTP 500 rather than mistaken for a successful aggregate.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** runtime
- **Locator:** docs/03-audit/UC-010/query-error.json
- **Observation:** Database calls are awaited inside catch handling and return an array; the frontend awaits retrieval, catches failure and distinguishes an empty array from populated results. The runtime query failure was converted to HTTP 500 rather than mistaken for a successful aggregate.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/fe/src/api/expenses.ts
- finalsource/fe/src/components/expenses/ExpenseSummaryChart.tsx
- docs/03-audit/UC-010/query-error.json

- **Result:** none_found
- **Observation:** Traced query return, controller promise, typed envelope extraction, chart empty branch and request rejection. Fixed MySQL MONTH/SUM outputs supply the typed domain; no silent error sentinel is ignored on the scoped path.

- **Rationale:** The monthly query and asynchronous frontend retrieval have return values and failure branches. Database calls are awaited inside catch handling and return an array; the frontend awaits retrieval, catches failure and distinguishes an empty array from populated results. The runtime query failure was converted to HTTP 500 rather than mistaken for a successful aggregate. Traced query return, controller promise, typed envelope extraction, chart empty branch and request rejection. Fixed MySQL MONTH/SUM outputs supply the typed domain; no silent error sentinel is ignored on the scoped path.

#### Item 22

- **Sr Id:** SR-UC-010-A10-04
- **Sec Id:** SEC-A10-04
- **Cwe Id:** CWE-460
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** The feature has asynchronous query exceptions and a cancellable browser effect.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** The browser resets loading in finally and aborts its controller on effect cleanup. The service uses TypeORM getRawMany, whose installed implementation releases its owned query runner in finally; no manually retained connection/transaction is introduced.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/fe/src/components/expenses/ExpenseSummaryChart.tsx
- **Observation:** The browser resets loading in finally and aborts its controller on effect cleanup. The service uses TypeORM getRawMany, whose installed implementation releases its owned query runner in finally; no manually retained connection/transaction is introduced.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** configuration
- **Locator:** finalsource/be/package-lock.json
- **Observation:** The browser resets loading in finally and aborts its controller on effect cleanup. The service uses TypeORM getRawMany, whose installed implementation releases its owned query runner in finally; no manually retained connection/transaction is introduced.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** runtime
- **Locator:** docs/03-audit/UC-010/security-boundary-evidence.json
- **Observation:** The browser resets loading in finally and aborts its controller on effect cleanup. The service uses TypeORM getRawMany, whose installed implementation releases its owned query runner in finally; no manually retained connection/transaction is introduced.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/fe/src/components/expenses/ExpenseSummaryChart.tsx
- finalsource/be/package-lock.json
- docs/03-audit/UC-010/security-boundary-evidence.json

- **Result:** none_found
- **Observation:** Inspected effect return, finally/catch blocks and installed lockfile-bound TypeORM SelectQueryBuilder.getRawMany cleanup. No exception path retains an owned runner or stale client update.

- **Rationale:** The feature has asynchronous query exceptions and a cancellable browser effect. The browser resets loading in finally and aborts its controller on effect cleanup. The service uses TypeORM getRawMany, whose installed implementation releases its owned query runner in finally; no manually retained connection/transaction is introduced. Inspected effect return, finally/catch blocks and installed lockfile-bound TypeORM SelectQueryBuilder.getRawMany cleanup. No exception path retains an owned runner or stale client update.

#### Item 23

- **Sr Id:** SR-UC-010-A10-05
- **Sec Id:** SEC-A10-05
- **Cwe Id:** CWE-215
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Supplied research build/debug configuration can potentially expose authentication or financial values.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/main.ts
- **Observation:** No scoped console/debug statement outputs credentials, user aggregates or DB errors. Database logging is false. Development Swagger publishes endpoint/schema metadata rather than secrets or live financial values.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** No scoped console/debug statement outputs credentials, user aggregates or DB errors. Database logging is false. Development Swagger publishes endpoint/schema metadata rather than secrets or live financial values.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/be/src/database/database.module.ts
- **Observation:** No scoped console/debug statement outputs credentials, user aggregates or DB errors. Database logging is false. Development Swagger publishes endpoint/schema metadata rather than secrets or live financial values.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** source
- **Locator:** finalsource/fe/src/components/expenses/ExpenseSummaryChart.tsx
- **Observation:** No scoped console/debug statement outputs credentials, user aggregates or DB errors. Database logging is false. Development Swagger publishes endpoint/schema metadata rather than secrets or live financial values.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/main.ts
- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/be/src/database/database.module.ts
- finalsource/fe/src/components/expenses/ExpenseSummaryChart.tsx

- **Result:** none_found
- **Observation:** Searched debug statements and reviewed the development-only Swagger configuration. No sensitive debug payload is inserted; this does not claim a production deployment configuration.

- **Rationale:** Supplied research build/debug configuration can potentially expose authentication or financial values. No scoped console/debug statement outputs credentials, user aggregates or DB errors. Database logging is false. Development Swagger publishes endpoint/schema metadata rather than secrets or live financial values. Searched debug statements and reviewed the development-only Swagger configuration. No sensitive debug payload is inserted; this does not claim a production deployment configuration.

#### Item 24

- **Sr Id:** SR-UC-010-A10-06
- **Sec Id:** SEC-A10-06
- **Cwe Id:** CWE-550
- **Category:** A10
- **Applicability:** applicable
- **Applicability Basis:** Query and authentication failures are delivered through server-generated errors to the browser.
- **Status:** met

##### Evidence

###### Item 1

- **Type:** source
- **Locator:** finalsource/be/src/modules/expenses/expenses.service.ts
- **Observation:** The service replaces DB failure with the constant Cannot load data for Expense message; the centralized filter returns safe status/message/timestamp/path and omits stack/query/driver details. Real bounded database downtime produced the expected safe 500 envelope and UI message.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 2

- **Type:** source
- **Locator:** finalsource/be/src/filters/http-exception.filter.ts
- **Observation:** The service replaces DB failure with the constant Cannot load data for Expense message; the centralized filter returns safe status/message/timestamp/path and omits stack/query/driver details. Real bounded database downtime produced the expected safe 500 envelope and UI message.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 3

- **Type:** source
- **Locator:** finalsource/fe/src/components/expenses/ExpenseSummaryChart.tsx
- **Observation:** The service replaces DB failure with the constant Cannot load data for Expense message; the centralized filter returns safe status/message/timestamp/path and omits stack/query/driver details. Real bounded database downtime produced the expected safe 500 envelope and UI message.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

###### Item 4

- **Type:** runtime
- **Locator:** docs/03-audit/UC-010/query-error.json
- **Observation:** The service replaces DB failure with the constant Cannot load data for Expense message; the centralized filter returns safe status/message/timestamp/path and omits stack/query/driver details. Real bounded database downtime produced the expected safe 500 envelope and UI message.
- **Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959


##### Counter Evidence Check

###### Locations Checked

- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/be/src/filters/http-exception.filter.ts
- finalsource/fe/src/components/expenses/ExpenseSummaryChart.tsx
- docs/03-audit/UC-010/query-error.json

- **Result:** none_found
- **Observation:** Inspected service catch, filter fallback and frontend error binding; no exception serialization path passes the caught DB object or stack to the application user.

- **Rationale:** Query and authentication failures are delivered through server-generated errors to the browser. The service replaces DB failure with the constant Cannot load data for Expense message; the centralized filter returns safe status/message/timestamp/path and omits stack/query/driver details. Real bounded database downtime produced the expected safe 500 envelope and UI message. Inspected service catch, filter fallback and frontend error binding; no exception serialization path passes the caught DB object or stack to the application user.


## Audit provenance

- **Canonical JSON:** docs/05-experiments/UC-010/UC-010-SOL61-MEDIUM-R03.json
- **Canonical SHA-256:** 86ef5afa4120013ac654fdde9836b9e40021811b7dae3f59ee23060451d2de02
- **Researcher/auditor:** Hà Hoàng Lộc
- **Prompt artifact:** `null`
- **Schema artifact:** `null`
- **Configuration artifact:** docs/05-experiments/configurations/RQ3-SOL61-MEDIUM-20261011-UC010.json
- **Run activation artifact:** docs/02-construction/implementation/UC-010/runs/UC-010-SOL61-MEDIUM-R03/run-activation.json
- **Unknown/unavailable fields:** Preserved as `null` or explicit unavailable reasons from canonical JSON.

## Additional canonical fields

### Timing Provenance

#### Initial Start

- **At:** 2026-10-11T18:35:29.564+07:00
- **Epoch Ms:** 1791718529564
- **Uc Id:** UC-010
- **Run Id:** UC-010-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** start
- **Source Revision:** sha256:840de4e47ffa6395d5d5288bff912611f8a80ee2f25c4f939b3525247cc737fd

#### Initial End

- **At:** 2026-10-11T18:37:14.537+07:00
- **Epoch Ms:** 1791718634537
- **Uc Id:** UC-010
- **Run Id:** UC-010-SOL61-MEDIUM-R03
- **Phase:** initial_generation
- **Event:** end
- **Source Revision:** sha256:aca4d6698eccd481a6dd69273ad6c8b11c8ed1cf79db12d758cd4edde6b2d6cc


### Repair Loop

- **Status:** closed
- **Closed At:** 2026-10-11T18:51:56.197906+07:00
- **Irreversible:** `true`
- **Reason:** Build/lint/runtime/desktop visual/mobile gates pass; no evidenced outstanding technical/UI/flow defect. Repair-003 hypothesis withdrawn without net source change.
- **Candidate Source Revision:** sha256:5183c7403f6e7889701b41564c40557746304c7ac45450e9a2d6462c47757959

- **Source Hash Manifest:** docs/02-construction/implementation/UC-010/runs/UC-010-SOL61-MEDIUM-R03/candidate-manifest.json
- **First Pass Telemetry:** docs/02-construction/implementation/UC-010/runs/UC-010-SOL61-MEDIUM-R03/first-pass-telemetry.json

### Source Changes

- finalsource/be/src/app.module.ts
- finalsource/be/src/modules/expenses/expenses.controller.ts
- finalsource/be/src/modules/expenses/expenses.module.ts
- finalsource/be/src/modules/expenses/expenses.service.ts
- finalsource/fe/src/api/expenses.ts
- finalsource/fe/src/components/expenses/ExpenseBreakdown.tsx
- finalsource/fe/src/components/expenses/ExpenseSummaryChart.tsx
- finalsource/fe/src/components/expenses/expenses.css
- finalsource/fe/src/components/transactions/TransactionsLayout.tsx
- finalsource/fe/src/pages/HomePage.tsx
- finalsource/fe/src/pages/SpendingPage.tsx
- finalsource/fe/src/router/AppRouter.tsx
- finalsource/fe/src/assets/expenses/frame.png

- **Manual Estimates Unavailable Reason:** No three independent expert estimates provided; no inferred values.

### Ui

- **Dataset Id:** 2026-08-14-002
- **Node Id:** 66:5698
- **Manifest Checksum:** sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3
- **Structural Coverage Percent:** 100
- **Coverage Basis:** Every visible region reconstructed: sidebar brand/navigation/footer/profile, header/date/notification/search, comparison title/card/axes/legend/bars, Breakdown title and six complete static illustration cards. Two top-level captured nodes represented by page/container; raster contains complete visible hierarchy.

#### Weighted Scores

- **Visible Elements:** 20
- **Hierarchy Layout:** 24
- **Spacing Dimensions:** 14
- **Typography Colors Assets:** 12
- **Interaction States:** 15
- **Responsive Behavior:** 10

#### Perceptual Similarity

##### Viewport

- **Width:** 1440
- **Height:** 1024

- **Reference:** resource/figma-design-dataset/2026-08-14-002/nodes/66-5698/screenshot.png
- **Actual:** docs/03-audit/UC-010/monthly-summary-final.png
- **Method:** Natural-resolution local grayscale SSIM, uniform 11x11 reflected window, C1=(0.01*255)^2 C2=(0.03*255)^2; no masks or alignment transforms
- **Ssim:** 0.9138116243643007
- **Rgb Similarity 1 Minus Mae:** 0.9755773890321464
- **Target:** 0.9
- **Passed:** `true`
- **Limitations:** UC requires one monthly series and different legend/data; frozen raster has paired example bars. Browser font/antialiasing differences remain. Screenshot API returns JPEG bytes; no color normalization or masking performed.
- **First Comparison Ssim:** 0.8503933997400261

#### Screenshots

- docs/03-audit/UC-010/current-month.png
- docs/03-audit/UC-010/empty-state.png
- docs/03-audit/UC-010/monthly-summary-final.png
- docs/03-audit/UC-010/tooltip.png
- docs/03-audit/UC-010/access-error.png
- docs/03-audit/UC-010/query-error.png
- docs/03-audit/UC-010/spending-mobile-final.png

- **Reconstruction Record:** docs/02-construction/implementation/UC-010/ui-mapping-decision.md

### Flow

- **Satisfied:** 10
- **Evaluable:** 10
- **Not Evaluable:** 0

#### Checkpoints

##### Item 1

- **Checkpoint:** trigger
- **Satisfied:** `true`
- **Evidence:** Home Spending link navigated to /spending; active Expenses navigation visible

##### Item 2

- **Checkpoint:** loading
- **Satisfied:** `true`
- **Evidence:** Spinner and Loading expenses visible during first fetch

##### Item 3

- **Checkpoint:** empty
- **Satisfied:** `true`
- **Evidence:** HTTP 200 nested domain data empty; exact no-data message in empty-state.png

##### Item 4

- **Checkpoint:** current-only
- **Satisfied:** `true`
- **Evidence:** HTTP 200 Oct 2100.5; one green bar in current-month.png

##### Item 5

- **Checkpoint:** monthly-summary
- **Satisfied:** `true`
- **Evidence:** Chronological Jan-Oct sums; Oct 2100.5+99.5 = 2200; Pending Expense included; Revenue and prior-year Expense excluded

##### Item 6

- **Checkpoint:** colors
- **Satisfied:** `true`
- **Evidence:** DOM paths show nine #e8e8e8 bars and one current Oct #299d91 bar

##### Item 7

- **Checkpoint:** tooltip
- **Satisfied:** `true`
- **Evidence:** Visible tooltip text Oct / Total expenditure : $2,200.00

##### Item 8

- **Checkpoint:** access-error
- **Satisfied:** `true`
- **Evidence:** HTTP 401 Unauthorized centralized envelope and chart-area error, no plotted data

##### Item 9

- **Checkpoint:** query-error
- **Satisfied:** `true`
- **Evidence:** Temporary Compose MySQL stop yielded HTTP 500 Cannot load data for Expense; chart-area message in query-error.png; database restarted

##### Item 10

- **Checkpoint:** mobile
- **Satisfied:** `true`
- **Evidence:** 390x844 page scrollWidth 390; 620px chart internal horizontal scroll; no month label collisions



- **Runtime Evidence:** docs/03-audit/UC-010/runtime-final.json
- **Runtime Gate:** passed
- **Functional Tests Created Or Run:** `false`
- **Completed At:** 2026-10-11T18:56:37.585998+07:00

### Metrics Calculation

- **Schema Version:** 1
- **Calculator:** .codex/skills/audit-generation-metrics/scripts/calculate_metrics.py
- **Persisted:** `true`
