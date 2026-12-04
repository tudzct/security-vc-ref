# repair-003 — recovery breadcrumbs

**Category:** UI
**Trigger:** ui_review
**Run:** RQ3-UC003-LUNA-MEDIUM-R1
**Source revision before repair:** `sha256:1135536fc6d2a7fb2edba6eb713754f5486dd1d0fff1471226bd98d7ab5cecdc`

At the natural reference viewports, both recovery runtime pages show abbreviated breadcrumbs. Frozen Figma nodes `429:9318` and `429:9808` show `Home > User Account > Sign In > Forget Password` and `Home > User Account > Sign In > Forget Password > Reset Password`, respectively. The approved prompt requires recovery breadcrumbs and limits their navigation to named routes; `/account/dashboard` and `/sign-in` already exist.

Extend the shared breadcrumb component to render the missing ancestor steps, mapping User Account to `/account/dashboard` and Sign In to `/sign-in`; preserve the existing current page and previous-page links. Apply the full chains to Forgot Password and Reset Password only. Do not change authentication logic or create routes. Do not create or run tests. Run frontend lint/build, rebuild Docker Compose, and inspect both breadcrumbs at their frozen desktop viewports.
