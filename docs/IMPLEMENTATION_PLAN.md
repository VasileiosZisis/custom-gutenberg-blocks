# Implementation plan and progress

## Repository and environment inspection

On 2026-12-06 the repository was on an unborn `main` branch with an `origin`
remote configured. Its only entry was `.git/`. Project triage found zero plugin
headers and block metadata files, with no WordPress checkout, build configuration,
or tests.

| Component | Observed |
| --- | --- |
| Host | Windows, PowerShell 7.7.0, Git 2.47.1.windows.1 |
| JavaScript | Node.js 24.15.0, npm and npx 12.0.1 |
| PHP | PHP CLI 8.4.10, Composer 2.8.9 |
| Containers | Docker CLI 29.10.1 and Compose v5.8.1. After Docker Desktop started, an approved read-only check reached the 29.10.1 Linux x86_64 engine. The default sandbox returned a named-pipe permission error. |
| Local WordPress | WP-CLI and wp-env were unavailable on PATH. The initial `wsl --status` check returned access denied in the sandbox. |

Implementation is on `codex/gutenberg-blocks-implementation`. The plugin
declares WordPress 6.8 and PHP 8.3. The 6.8 Core distribution exports the
default `ServerSideRender` component, the link picker, and the alignment
toolbar. Its Group block uses Core's border radius support. The named
preview hook is absent from 6.8. The implementation uses one documented
default renderer import across the target versions.
[WordPress 6.8 preview source](https://core.svn.wordpress.org/tags/6.8/wp-includes/js/dist/server-side-render.js),
[WordPress 6.8 Group metadata](https://core.svn.wordpress.org/tags/6.8/wp-includes/blocks/group/block.json).

## Implementation phases

| Phase | Deliverable | Exit check |
| --- | --- | --- |
| 1. Foundation | Implemented plugin header, license, readme, build and lint configuration, lockfiles, wp-env setup, and metadata registration. | A clean build produces one manifest, metadata, and assets. Check registration on the floor and current Core. |
| 2. Call to Action | Implemented static serialization, native colors and toolbar alignment, inline text, and link controls. | Publish and reopen without a validation error. Check complete and partial link behavior. |
| 3. Feature Card | Implemented Media Library controls, image alt text, layout and accent, optional link, and native colors and radius. | Check all settings after reopening, keyboard behavior, and responsive and RTL layouts. |
| 4. Dynamic Posts Grid | Implemented shared type eligibility, bounded public query, PHP template, and Core renderer preview. | Verify available and unavailable sources, visibility, ordering, and editor/frontend parity. |
| 5. Release preparation | Added the ZIP build and CI verification workflow. | Run [release checks](TEST_PLAN.md#release-smoke-test) on the generated archive. Review the intended release matrix before tagging or publishing. |

Use Node.js 24.18.0 or a later Node 24 patch. The lockfiles pin
`@wordpress/scripts` 37.3.0, `@wordpress/env` 12.3.0, Playwright 1.65.2,
Vitest 5.1.2, Vite 8.4.1, and WPCS 3.4.1. Use `npm ci --ignore-scripts` and
`composer install` for repeatable installs. The plugin uses the default
webpack configuration. [WordPress scaffolding](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-create-block/),
[WordPress scripts](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-scripts/).

## Local WordPress workflow

Use the project-local `@wordpress/env` package with its Docker runtime and
Compose. The planned `.wp-env.json` maps the repository with
`"plugins": ["."]`, initially pins `core` to the 7.1.5 ZIP, sets
`phpVersion` to `"8.3"`, and uses port 8888. Dev configuration enables `WP_DEBUG`,
`WP_DEBUG_LOG`, and `SCRIPT_DEBUG` for dev.
Use core with the Gutenberg plugin inactive. Keep machine-specific overrides
out of Git. The root `.wp-env.test.json` pins WordPress 6.8 and PHP 8.3
on port 8889 with a separate database. CI sets explicit core and PHP values
per job. The current wp-env guide uses a separate config with `--config`
and the `cli` container for isolation and diagnostics.
[wp-env handbook](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-env/),
[WordPress release archive](https://wordpress.org/download/releases/).

Run from the repository root.
Use `npm.cmd` in PowerShell if its execution policy blocks the npm script shim.

```sh
docker info
docker compose version
npm ci --ignore-scripts
composer install
npm run build
npm run wp-env -- start
npm run wp-env -- status
npm run wp-env -- run cli wp core version
npm run wp-env -- run cli wp plugin list
```

Open [local WordPress](http://localhost:8888/wp-admin/) with wp-env's
local-only default credentials, `admin` and `password`. Use a second terminal
for `npm start` in development. Insert, publish, and inspect blocks in both
the editor and frontend. Use `npm run wp-env -- logs` for PHP or container
errors and `npm run wp-env -- stop` after the session. Use `start --update`
after intentional environment or dependency changes. If port 8888 is busy,
set a local override and use the actual URL reported by `status`.

On Windows, start Docker Desktop with the Linux engine and verify `docker
info` from the shell that will run wp-env. If container access is unavailable,
use a shell or CI environment that has Docker access for integration tests.
`npm run wp-env -- start --runtime=playground` is a Docker-free option for
editor and frontend spot checks once a build exists. Playground uses a
different runtime and lacks Docker's `wp-env run` workflow. Keep the
release matrix on the Docker environment. [wp-env runtimes and commands](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-env/#experimental-runtimes).

## Scripts and automation

| Command | Purpose |
| --- | --- |
| `npm run build` | `wp-scripts build --blocks-manifest` for release assets. |
| `npm start` | `wp-scripts start --blocks-manifest` for watched local assets. |
| `npm run wp-env -- <args>` | Invoke the pinned `wp-env` binary. |
| `npm run lint` | Run `wp-scripts lint-js` on authored JS, `lint-style` on SCSS, and `lint-pkg-json` on the npm manifest. |
| `composer lint` | Run PHP_CodeSniffer with WordPress Coding Standards and the project text domain. PHP syntax-check authored PHP and the production templates in CI. |
| `npm run test:unit` | `wp-scripts test-unit-js` with its project-installed Vitest runner for focused pure-JS URL and value-boundary checks. |
| `npm run test:integration` | Run targeted PHP fixture assertions via WP-CLI against the isolated Docker test site. |
| `npm run test:e2e` | `wp-scripts test-e2e` with Playwright configured for `tests/e2e/`, the test site's base URL, and an isolated WordPress instance. |
| `npm run package` | Build production assets, stage the allowlisted plugin files, create the ZIP, and verify its contents. |

The verification workflow runs lint, JS unit tests, and a production build
with PHP syntax checks. The WordPress matrix runs PHP and Chromium integration
tests on the exact floor, the latest 6.8 patch, and the current stable branch.
One row activates the pinned Twenty Twenty-One classic theme. Packaging runs
after the quality job and all WordPress rows pass. CI retains the ZIP,
browser screenshots, failure traces, and WordPress failure logs when
available. Run broader release checks against the
[test plan](TEST_PLAN.md). [WordPress scripts testing](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-scripts/),
[WordPress Coding Standards](https://github.com/WordPress/WordPress-Coding-Standards).

## Verification run

The table below records the original implementation run. For results from the
subsequent QA pass, see the [QA report](QA_REPORT.md).

| Check | Observed result |
| --- | --- |
| Local tools | Node.js 24.18.0, npm 12.0.1, Composer 2.8.9, host PHP 8.4.10, Docker Engine 29.10.1, and Compose 5.8.1. |
| Dependency installation | npm installed the development toolchain and Composer resolved, installed, and locked WPCS 3.4.1 and PHP_CodeSniffer 3.13.6. npm reported 22 advisories in the development dependency tree during the initial install. |
| Static checks | `npm run lint`, `composer lint`, `php -l` on authored and built PHP, and `git diff --check` passed. |
| Build and translation | `npm run build` compiled three blocks and generated the metadata manifest. WP-CLI 3.0.1 generated the POT. |
| JS unit | `npm run test:unit` passed 14 URL cases with Vitest 5.1.2. |
| WordPress runtime | wp-env started WordPress 6.8 and 7.1.5 with PHP 8.3.37. The PHP integration script passed on both versions, covering registration, non-REST CPT rendering, visibility, ordering, query limits, stale sources, and the global post. |
| Browser | Chromium 159.0.8154.6 passed block insertion, saved-content validation, reopening, server preview, and frontend rendering on WordPress 6.8 and 7.1.5. The native link picker and Media Library selection, including edited alt text, passed on 6.8. Firefox 159.0 passed both workflows on 7.1.5 and Playwright WebKit 27.2 passed both on 6.8. A 6.8 browser fixture confirmed that the editor lists and renders a public non-REST CPT, omits a private CPT, and can recover from an unavailable selection. |
| Distribution | `npm run package` produced a 28-file ZIP. The final archive passed upload, activation, and both browser tests on a separate WordPress 6.8/PHP 8.3.37 site with the Twenty Twenty-One 2.9 classic theme. |
| Visual example | Screenshots under `dist/screenshots/` show the actual local WordPress demo in the editor and at desktop and mobile widths. The sample uses the CC0 imagery bundled with Twenty Twenty-Five. The grid was verified to stack to one column at 390 CSS pixels. |

This Windows host's direct DNS probe for WordPress.org returned
`ECONNREFUSED`, while the Windows resolver and HTTPS succeeded. The approved
wp-env runs used a local resolver fallback for that one probe and a separate
`WP_ENV_HOME` under `.local-tools/`. Standard wp-env commands above work when
the host's DNS probe is available. The project includes no resolver override.
Earlier WebKit runs flagged Core requests canceled while navigating away
from the editor. The final tests reopen and view the content in separate
tabs and continue to assert browser errors for each tab.

## QA follow-up

The QA pass keeps the original block architecture and serialization contracts.
It adds a version-pinned runtime matrix, regression coverage for keyboard
interactions, block duplication, preview announcements, and anonymous query
results, plus a separate install of the rebuilt ZIP. The [test plan](TEST_PLAN.md)
defines release coverage and the [known limitations](KNOWN_LIMITATIONS.md)
record remaining manual and site-specific checks.

Disable automatic updates in disposable pinned environments so that runs use
the requested WordPress patch version. Record the observed Core, PHP, theme,
and browser versions in the QA handoff.

## Installable ZIP

1. Build from the release commit with the pinned toolchain and a clean output
   directory. Verify the tag version matches the plugin header and readme
   stable tag. The packaging script writes a fresh ZIP with
   `custom-gutenberg-blocks/` as its sole top-level folder.
2. Stage `custom-gutenberg-blocks.php`, runtime validators in `includes/`,
   `readme.txt`, `LICENSE`, and `languages/` if populated. Stage
   `build/blocks-manifest.php` plus each registered block directory's
   metadata, compiled JS and CSS, generated asset PHP, and the grid's
   compiled-output copy of `render.php`. Include any other files referenced
   by metadata or compiled assets, such as RTL CSS generated by the build.
3. Use an explicit allowlist to keep source, source maps, tests, CI files,
   npm and Composer manifests and lockfiles, `node_modules/`, `vendor/`,
   Docker config, and repository metadata outside the install archive.
   The build's WordPress dependencies resolve from Core. PHP loads only the
   shipped plugin files and core APIs.
4. `npm run package` writes `dist/custom-gutenberg-blocks-<version>.zip`
   and checks its contents using the pinned development ZIP library.
   Inspect the archive and run the [ZIP smoke test](TEST_PLAN.md#release-smoke-test).
5. Link the matching tagged source and build instructions from the plugin
   readme and the release page. Keep the matching source publicly available
   with the GPL notice and license text.
   [WordPress licensing and source guidance](https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/).

## Technical risks and controls

| Risk | Control and verification |
| --- | --- |
| Static markup changes invalidate saved blocks | Preserve serialization contracts and test historical fixtures. Add deprecations before changing structure, attributes, or markup in ways that affect validation. |
| Theme CSS, iframe boundaries, RTL, or small parent containers alter layout | Use metadata-declared shared styles and scoped selectors. Verify classic and block themes, narrow nested content, keyboard focus, and RTL. |
| Latest npm package expects an export missing in supported WordPress | Keep the lockfile, inspect the external asset handles, and run browser smoke on the declared floor before taking updates. |
| Custom post type disappears or its access policy changes | Revalidate on every render and show recovery UI for unavailable selections. The eligibility rule covers core type visibility, publication status, and password protection. Membership or visibility plugins need site-specific validation before opting a type into use. |
| REST restrictions or slow responses affect preview | Preserve editing and saving on failure. Verify permission behavior, visible errors, and rapid setting changes. |
| Many grids add database or rendering work | Bound each query, skip pagination counts, and measure repeated grids before adding caching. Site-wide page caches can delay content refresh. |
| Static image URL becomes stale after media edits | Preserve the saved image data and support easy replacement. Document the expected update workflow. |
| Release omits runtime files or advertises unsupported versions | Validate archive contents and install the actual ZIP. Record the measured WordPress/PHP matrix in release notes. |

## Release remediation

The Core `ServerSideRender` component passes a private editor opt-in through
`urlQueryArgs`. The plugin checks the exact Core block-renderer route, edit
context and opt-in during `rest_dispatch_request`, after Core's normal
permission check. It calls the matched handler with a temporary
`render_block_context` filter for this block, then removes the filter even if
rendering throws. The PHP template uses that block context for noninteractive
title markup with the same list, heading and styling. REST post content and
unmarked Core renderer calls use the public markup. The opt-in is transient
and never becomes a stored block attribute.

The shared picker now imports Core's stable `LinkControl`. Native border
radius support and the static serializers are retained. The package job
mounts the ZIP and integration fixtures into a clean WordPress environment,
installs the ZIP, and runs its focused browser and PHP checks before artifact
upload. Final local and remote results belong in the
[QA report](QA_REPORT.md).

The verified release candidate is the inner ZIP from GitHub Actions run
`47907378506`, artifact `16101040098`, for implementation commit
`85129118857f65ffa8599ed03a117bf870443c94`. Its checksum, tested environments
and activation results are in the [exact artifact record](QA_REPORT.md#exact-ci-artifact-verification).
