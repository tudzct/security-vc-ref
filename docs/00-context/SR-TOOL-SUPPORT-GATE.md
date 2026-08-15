# SR tool-support approval gate

Run this gate after the security resource freezes the selected SR list and before generating the security coding prompt.

Codex proposes mappings and validation evidence. Semgrep/ZAP only execute checks. The researcher is the sole approver of `supported`.

Write `docs/02-construction/implementation/<UC-ID>/sr-tool-support.json` from `templates/sr-tool-support.template.json`. Require:

- exact equality between selected SR IDs and mapping rows;
- `status: Approved`, researcher identity and decision timestamp;
- pinned Semgrep/ZAP image references and policy checksums;
- exact reference and checksum for `security-tools/tool-versions.lock.json`; per-UC image values must equal the central lock;
- `support_status: supported` for every selected SR;
- at least one approved Semgrep rule ID or ZAP alert/check ID per SR;
- explicit required tools and decision policy;
- validation evidence showing the mapped check loads, executes, covers the target and detects the controlled vulnerable condition without flagging the controlled safe condition.

If any selected SR is pending, partial, unsupported or lacks evidence, stop before coding-prompt generation. Never convert absence of a finding into support approval.

Approval may be reused at SEC catalog level only while SR semantics, stack, tool versions, policy checksums and mappings remain unchanged. Otherwise require a new researcher decision.

All UCs in one comparison group must use the same central tool-version lock. Updating Semgrep or ZAP requires a new `lock_id`, new checksum, new researcher approval and a separate comparison group; never edit versions midway through a group.
