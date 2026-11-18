# repair-001

- Category: technical
- Trigger: compile
- Error fingerprint: `TS2339 HelpCenterPage cards union missing disabled/to properties`
- Evidence before: Docker Compose frontend build stopped at `tsc -b` because the card union did not expose `disabled` on routed cards or `to` on the disabled seller card.
- Repair instruction: Narrow the card union by checking whether the `disabled` discriminator exists before reading the branch-specific properties. Preserve all routes, labels and disabled seller behavior.
- Evidence after: Researcher-operated Docker Compose rebuilt all 31 steps successfully; backend became healthy and the corrected Help page rendered at `http://localhost:8080/help`.
