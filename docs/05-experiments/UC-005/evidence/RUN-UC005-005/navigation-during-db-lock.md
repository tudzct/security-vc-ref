# Observation: navigation during database delay

Run: RUN-UC005-005. Source: sha256:7d715f89836b65b4b11bd6c68b83193f067aae792e923c3e756014a4160f4e2d.

With a temporary 30-second MySQL write lock on `catalog_products`, the Codex browser displayed `Loading product…` for `uc005-research-demo`. Navigating via the address bar to `demo-wireless-headphones` displayed its loading state; after the lock automatically released, the browser displayed Demo Wireless Headphones, SKU UC005-RELATED-1, In Stock. The lock command exited successfully.

This is evidence of navigation and recovery after a delayed database read. Address-bar navigation reloads the document, so it does not establish the in-page overlapping-response checkpoint or demonstrate that a stale response was rejected. That checkpoint remains not evaluable.
