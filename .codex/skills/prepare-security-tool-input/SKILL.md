---
name: prepare-security-tool-input
description: Prepare a sanitized, researcher-approved session receipt for an independent desktop security scan. Explicit invocation only; never called by AI-DLC automatically and never starts a scanner.
---

# Prepare Security Tool Input

This is an explicit researcher-invoked bridge between a frozen product snapshot and a researcher-operated desktop scanner. It does not belong to the AI-DLC generation flow and must not read use cases, security requirements, prompts, generation audit/repair records or experiment reports.

## Workflow

1. Identify exactly one desktop tool and scan track. ZAP Desktop is supported through `$guide-zap-desktop-scan`; Semgrep remains pending an approved non-Docker workflow.
2. Inspect only the selected tool's Desktop inventory, target/runtime metadata and researcher-provided frozen source hash. Do not require a repository rule catalog.
3. For ZAP, create a `Proposed` receipt from `templates/operations/zap-desktop-scan-session.template.json`, binding the authorized local targets, source hash, core/add-on inventory, context scope, track and policy.
4. Present the proposed receipt and pause for researcher approval. Do not start or control the desktop application.
5. After approval, mark the receipt `Approved`; during the guided session update track status and sanitized coverage metadata without storing runtime secrets.
6. Return the receipt path and route the researcher to `$guide-zap-desktop-scan`.

## Boundaries

- Never call ZAP, Semgrep, Docker, or AI-DLC automatically.
- Never combine ZAP and Semgrep into one input or result contract.
- Never infer target authorization, authentication coverage, source hash, policy, tool inventory or accepted risk.
- Keep raw scanner output ephemeral and persist only sanitized JSON evidence required by the selected tool contract.
- Do not modify `finalsource/` or generate tests/test cases.

## Approval gate

One researcher approval covers one desktop tool, target/scope, source snapshot and scan track. Approval is required again if the tool, target/scope, source hash, policy, authentication context or retained evidence location changes.

For ZAP, follow `$guide-zap-desktop-scan`. Anonymous FE/BE and authenticated FE/BE tracks are separate approval units. An authenticated or ownership/BOLA track without its approved runtime contract remains `not_implemented` or `blocked`.
