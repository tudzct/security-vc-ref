# SR tool-support approval gate

Run this gate after the security resource freezes the selected SR list and before generating the security coding prompt.

Codex/AI proposes the Semgrep/ZAP mappings and creates or collects sanitized validation evidence. Semgrep/ZAP only execute checks. The researcher analyzes the proposed mappings and evidence and is the sole approver of `supported` and overall `Approved` status. Codex must never approve its own proposal or infer researcher approval from silence.

Create both artifacts for every UC:

- `docs/02-construction/implementation/<UC-ID>/sr-tool-support.json` from `templates/sr-tool-support.template.json`; this is the machine-readable, gate-authoritative artifact.
- `docs/02-construction/implementation/<UC-ID>/sr-tool-support-approval.md` from `templates/sr-tool-support-approval.template.md`; this is the human-readable review and sign-off record.

The two artifacts must have exact agreement for UC ID, status, researcher, decision timestamp, selected SR rows, mapping IDs, evidence paths, tool lock and policy checksums. Require:

- exact equality between selected SR IDs and mapping rows;
- `status: Approved`, researcher identity and decision timestamp;
- pinned Semgrep/ZAP image references and policy checksums;
- exact reference and checksum for `security-tools/tool-versions.lock.json`; per-UC image values must equal the central lock;
- immutable Semgrep/ZAP RepoDigests in the central lock, verified after optional batch preload and again when effective scan images are recorded;
- `support_status: supported` for every selected SR;
- at least one approved Semgrep rule ID or ZAP alert/check ID per SR;
- explicit required tools and decision policy;
- validation evidence showing the mapped check loads, executes, covers the target and detects the controlled vulnerable condition without flagging the controlled safe condition.

If any selected SR is pending, partial, unsupported or lacks evidence, stop before coding-prompt generation. Never convert absence of a finding into support approval.

The approval Markdown must explain every missing mapping/evidence item while Draft. It may show `Approved` and contain the researcher sign-off only after the JSON validator succeeds. A chat approval alone must not turn unverified evidence flags into `true`.

Approval may be reused at SEC catalog level only while SR semantics, stack, tool versions, policy checksums and mappings remain unchanged. Otherwise require a new researcher decision.

All UCs in one comparison group must use the same central tool-version lock. Updating Semgrep or ZAP requires a new `lock_id`, new checksum, new researcher approval and a separate comparison group; never edit versions midway through a group.

Preloading the already locked images does not execute an evaluation and does not change a run. Treat pull time as environment preparation, retain verified images in Docker cache between UCs, and exclude pull time from generation/repair metrics. A digest mismatch is a hard stop, not permission to accept a moved tag.
