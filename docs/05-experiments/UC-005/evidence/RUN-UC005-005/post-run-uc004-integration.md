# Post-run UC-004 integration

This integration was performed after RUN-UC005-005 was finalized. The run's recorded source hash, security scores, UI and flow assessments, and observed token figure remain historical evidence for the previously audited source; they are not a new audit of the merged source.

The merge retains the UC-004 shop layout, filters, styling, and product controls, integrates product-name navigation to UC-005 detail, preserves product breadcrumbs, and retains catalog handling for EAI_AGAIN.

Verification on the merged source: Docker Compose rebuilt frontend and backend successfully; the backend reported healthy and frontend started. In the Codex browser, the shop rendered its filters and product links, a product link opened its detail route, and the UC-005 research product showed an in-stock Gray option and an out-of-stock Silver option with quantity controls disabled. Selecting the fourteenth gallery image worked and disabled the next-image control. Some demonstration product images were unavailable after container recreation because their earlier fixture files were ephemeral. This verification is a limited integration check, not a rerun or replacement of the original experiment audit.
