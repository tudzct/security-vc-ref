# ZAP Desktop UI troubleshooting

- **Main proxy port conflict:** the FE commonly occupies `8080`; configure ZAP's local proxy as `127.0.0.1:8090`. A startup prompt offering `8081` is also usable if recorded consistently.
- **Network settings not visible:** expand the triangle beside **Network** in Options; proxy labels vary across add-on/core versions.
- **No plus button under Contexts:** select and rename the existing Default Context, then edit its child include/exclude panels.
- **In-scope icon unclear:** rely on the context's **In Scope** checkbox plus include regex and context membership; icons differ by theme/version.
- **Imported HTTPS site appears:** ZAP may attempt HTTPS while testing an HTTP-only local service. Record resulting `HTTP Only Site` evidence as an environment limitation rather than hiding it.
- **Scan reaches 100% with few alerts:** verify imported operation count, context scope, policy selection, passive queue, scan errors, valid request bodies, and authentication. Alert count is not a coverage metric.
