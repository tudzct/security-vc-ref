# repair-008: prevent narrow-screen header clipping

UC-008 / RUN-UC008-001; category ui, trigger ui_review; requested model gpt-6.1-terra high standard. Before: sha256:44b7bc645c8c5c469219759ebad51d0986ce89660ea47151b07695a375a8268b.

Evidence: the 520 by 700 CSS-pixel screenshots in the run show the shared header and navigation cut off at the right edge. Adjust only the existing shell's narrow-screen flex layout to wrap; preserve desktop design, links, behavior and security. No new features, endpoints, schema changes or tests.
