# Cloud.gov Pages × Astro

A minimal, single-page engineering demo: connect an existing GitHub repository, inspect the Pages build logs, open the preview, and compare its actual build metadata. Static HTML and Tailwind CSS; no browser JavaScript, client framework, GitHub API, or runtime service.

## Local setup

Use Node 24 LTS. The [Pages Node documentation](https://docs.cloud.gov/pages/developers/node-on-pages/) currently specifies active/maintenance LTS support and Node 24 as its default. `.nvmrc` selects the latest available Node 24 patch rather than pinning an obsolete patch.

```sh
nvm install
nvm use
npm ci
npm run dev
```

Open the URL printed by Astro. Dev mode reports installed versions and available repository metadata, but build timestamp and site-generation duration are **Unavailable** because no production artifact has been generated.

```sh
npm test
npm run build
npm run preview
```

Astro writes directly to `_site`, as required by the [Pages site-engine documentation](https://docs.cloud.gov/pages/developers/supported-site-engines/#requirements). Open the preview URL printed by Astro. `npm run pages` invokes exactly the same production build as `npm run build`; it never installs dependencies. Pages runs `npm ci` using the committed, matching `package-lock.json`.

### Nested preview paths

```sh
BASEURL=/preview/agency/repository/feature-demo/ npm run build
BASEURL=/preview/agency/repository/feature-demo/ npm run preview
```

Open `http://localhost:4321/preview/agency/repository/feature-demo/` (or the port printed by Astro). Use the **same BASEURL for build and preview**. The base defaults to `/`, adds leading/trailing slashes, collapses repeated slashes, and rejects origins, traversal, queries, and fragments. Logo, illustration, and generated CSS URLs include the normalized base.

## Connect the existing repository to Pages

These are authorized-account steps; this scaffold does not initialize Git, create a remote, push, or connect a site automatically.

1. Review these files and commit them, including `package-lock.json` and `.nvmrc`, to your **existing** GitHub repository using your normal review process. Do not commit `_site`, `.astro`, `node_modules`, or environment files.
2. Sign in to Cloud.gov Pages with an account that has access to that repository and the appropriate Pages organization. Follow [Getting started](https://docs.cloud.gov/pages/using-pages/getting-started/) to add/connect the existing GitHub repository. Grant only the required repository access.
3. Select **Node.js** as the **Site Engine** in the site's Advanced Settings. Select the intended live/default branch, then trigger a build. Do not choose Static or Jekyll for this demo.
4. Open the build entry and its logs in Pages. Confirm dependency installation via `npm ci`, the `pages` script, and the `[demo]` lines for repository, branch, commit, installed versions, UTC timestamp, base, `_site`, and completion. A failed build must be resolved before treating any preview as current.
5. After Pages reports the build/deployment ready, open the **actual preview URL from Pages**. Do not construct it from a local build. Verify the repository link, branch, GitHub-linked short SHA, UTC timestamp, versions, base path, and site-generation duration against those logs. Confirm the logo, illustration, and styling load under the preview path.
6. Using your usual GitHub workflow, create/change a branch (for example, update the application version in `package.json`, updating the lockfile with `npm install --package-lock-only`). Commit and push that change, then build/select its branch preview in Pages. Compare the preview's branch, SHA, application version, and new timestamp with the new commit and logs. Return to the previous preview to demonstrate that each artifact records its own build.

Connecting, committing, pushing, and verifying a real hosted preview require your authorization and GitHub/Pages access. A successful local build proves only that static files were generated; it does **not** establish Pages deployment success.

## Metadata and measurement

The page displays only **Repository, Branch, Commit, and Node.js**. Build time, site generation, Astro/Tailwind/application versions, base path, and output are retained in build logs but no longer displayed on the page.

`scripts/build.mjs` captures an explicit metadata object, invokes Astro, and measures the invocation with a monotonic clock. It can stamp a duration marker if present in the template; the current simplified page omits it. The UTC timestamp is captured at wrapper start. The logged duration includes Astro startup, configuration, CSS compilation, and HTML generation, but **excludes dependency installation, Pages queuing, deployment/upload, and the final stamp write**. Compare total Pages build/deployment time separately in its UI/logs.

Only these fields are published:

| Field | Source |
| --- | --- |
| Repository | Pages `OWNER` + `REPOSITORY`; GitHub `origin` owner/name fallback |
| Branch | Pages `BRANCH`; Git branch fallback |
| Commit | Actual checked-out `git rev-parse HEAD`; first seven characters displayed, full SHA in GitHub link |
| Build time | Actual build-start UTC ISO timestamp |
| Site generation | Measured successful Astro production invocation |
| Astro / Tailwind | Installed package versions, not manifest ranges |
| Node.js | Build process `process.version` |
| Application | `package.json` version |
| Base path | Normalized Pages `BASEURL`; `/` locally |
| Output | Configured `_site`, static HTML + CSS |

Missing values display **Unavailable**. The source-repository footer link is present when the repository can be identified; otherwise it is explicitly unavailable, not linked to a guessed repository. GitHub remote credentials are stripped by extracting only the owner/repository. No environment dump is made, and `SITE_PREFIX`, tokens, credentials, raw remotes, and arbitrary custom variables are not published. Do not put sensitive values in the allowlisted public fields. The production child receives the normal build environment, but the page reads only the captured public metadata object. The dev page uses the same allowlisted capture helper.

## Validation

```sh
npm ci
npm test
npm run build
test -f _site/index.html
BASEURL=/preview/agency/repository/feature-demo/ npm run pages
test -f _site/index.html
```

For both builds, use `npm run preview` with the matching base. Check desktop and mobile widths, no horizontal overflow, the skip link and visible Tab focus, readable metadata, and successful image/CSS requests. Check generated HTML contains no `<script>` and no un-replaced duration marker. It should contain only allowlisted metadata; unknown repository/commit values must not be fabricated. Tests cover base normalization/rejection and safe remote extraction.

Recorded local results are in [VALIDATION.md](VALIDATION.md). Official logo and illustration are stored locally in `public/brand`; see its [asset provenance](public/brand/README.md). All links are ordinary accessible anchors. The page is marked `noindex, nofollow` because it is a technical demo.
