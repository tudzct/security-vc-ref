# Security evaluation templates

These templates define one product-level, read-only evaluation of the current frozen `finalsource/` snapshot.

The evaluator is SR-blind. Evaluator artifacts must not contain SR IDs or direct references to security resources, Prompt E/coding prompts, generation audit/repair records or experiment-run reports. `contributing_uc_range` is source-lineage provenance only. Any comparison with finalized SR/generation evidence is a separate researcher-owned post-hoc analysis after both sides are frozen.

## Canonical lifecycle

1. Create and approve `security-tool-evaluation-policy.template.json` as a product-level A01/A02 policy.
2. Instantiate `final-source-security-evaluation-input.template.json`; bind the exact current source hash, policy checksum, both tools and immutable evaluation ID.
3. The runner derives the Semgrep and ZAP invocations from the approved input and policy. Their adapter contracts are documented by the corresponding `*-evaluation-input.template.json` files.
4. Native raw reports are normalized against the corresponding `*-evaluation-output.template.json` contracts and remain ephemeral.
5. Persist only `security-tool-evaluation-summary.template.json`, validated by `security-tool-evaluation-summary.schema.json`, under `docs/03-audit/security-tools/finalsource/<EVALUATION-ID>/evaluation-summary.json`.

The evaluator does not require or assign a UC ID. `contributing_uc_range` is source-lineage provenance only.
