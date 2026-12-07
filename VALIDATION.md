# Local validation — 2026-12-07

## Latest design alignment

After the requested content simplification, the page now shows four stats (Repository, Branch, Commit, Node.js), a compact centered stacked logo, an italic tagline above the panel, and footer links. Earlier results below describe the original, fuller design.

Rechecked the official Pages HTML and `styles/uswds-theme.css`: matched its Inter typography, warm neutral palette, pale cyan colors, and 4px panel corners. Inter normal/italic variable fonts are stored locally with their OFL license; no external font service is used at runtime. The panel is flat with a Pages-cyan top rule. Custom light gray tagline `#696969` has a minimum **4.80:1** contrast against the darkest background `#f0f0ec`.

Latest validation: all **4 unit tests passed**; root and nested production builds passed; both font URLs correctly include the nested base. Playwright checks at 1440, 390, and 320px found no horizontal overflow, both local fonts HTTP 200, no external requests, a working keyboard skip link, and **0 axe WCAG A/AA violations**. Screenshot inspected. Compact vertical centering and previously requested removals are preserved. These checks do not certify full Section 508 compliance or hosted deployment.

Environment: Node `v24.16.0`, npm `11.13.0`, Astro `7.4.14`, Tailwind CSS `4.3.5`, application `1.0.0`.

- `npm ci`: success, matching lockfile; audit reported **0 vulnerabilities**.
- `npm test`: base normalization, invalid-path rejection, credential-safe GitHub remote extraction, Pages-field precedence, version capture, dev-mode unavailable timing, and explicit metadata allowlist.
- Production builds succeeded at `/` and `/preview/agency/repository/feature-demo/`. The nested build used `npm run pages`, which invoked `npm run build`.
- `_site/index.html` existed for both builds; its UTC timestamp and stamped duration exactly matched the wrapper logs. Browser-checked builds reported `0.423 s` (root) and `0.424 s` (nested). These are measured local runs, **not Pages deployment times**.
- Playwright Chromium checks passed at **1440, 390, and 320 pixels for both paths**:
  - logo, illustration, and stylesheet: **3 local assets, HTTP 200**, each under the correct base;
  - images loaded, correct heading, and no horizontal overflow;
  - Tab revealed the skip link; Enter moved focus to main; subsequent Tab focused the docs link with a visible **3px outline**;
  - axe-core WCAG 2 A/AA and WCAG 2.1 AA checks: **0 violations**;
  - no browser scripts or external runtime requests.
- All generated files were scanned with injected `SITE_PREFIX` and arbitrary secret-token canaries. Neither names nor values appeared anywhere in `_site`; no unstamped duration marker or script element appeared in the HTML.
- Desktop and mobile full-page screenshots were inspected: centered official logo, light gradient, white bordered metadata panel, monospace values, restrained illustration, and responsive footer.

Browser tooling and screenshots were kept outside the repository in the session's approved temporary directory; no browser/test dependency was added to the application. Automated accessibility checks are not a substitute for a full manual accessibility audit.

Repository and commit were **Unavailable** in these builds (no origin or committed HEAD); Git exposed an unborn `main` branch. Pages field handling was tested with clearly synthetic fixtures, not claimed as a real deployment. No Git initialization, commit, push, GitHub API call, or Pages connection was performed by the agent.

## Still requires authorized access

Review/commit/push to the intended existing GitHub repository, connect it in Pages, select Node.js, inspect its real build/deployment logs, and open the real preview URL. Verify the actual repository/SHA and then a changed branch as described in `README.md`. No hosted deployment has been verified.
