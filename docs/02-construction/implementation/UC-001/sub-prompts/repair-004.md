# repair-004

Repair the evidenced Docker runtime defect `Bind for 127.0.0.1:8025 failed: port is already allocated` when starting the UC-001 Mailpit service.

Keep loopback-only publication and preserve `8025` as the documented default, but make the host-side Mailpit UI port configurable with a narrowly scoped Compose variable so this run can use an available port. Do not change container SMTP port `1025`, backend SMTP routing, public application API, approved schema, or Mailpit behavior. Document the variable in `finalsource/.env.example`. Do not create or run tests. Re-run the Compose startup with an alternate port and verify all services can start.
