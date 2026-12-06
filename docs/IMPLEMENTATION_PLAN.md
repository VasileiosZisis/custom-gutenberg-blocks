# Implementation plan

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

This phase verified tooling presence, repository state, and Docker connectivity.
The WordPress site, package installs, plugin build, and plugin checks are future
work.

## Implementation phases

| Phase | Deliverable | Exit check |
| --- | --- | --- |
| 1. Foundation | Plugin header, GPL license, contributor readme, local build and lint configuration, two lockfiles, wp-env setup, and metadata collection registration. Use `@wordpress/create-block` as a reference or scaffold in a temporary location. | A clean build produces one manifest, metadata, assets, and the first block registers on a local core-only install. A missing build is handled gracefully. |
| 2. Call to Action | Inline text, link controls, static serialization, and shared/editor styling. | Publish and reopen with no validation errors. The accessible frontend link appears only for complete data. |
| 3. Feature Card | Media controls, saved image data, heading level, image placement, tone, and optional link. | Image and inspector controls survive save/reopen, responsive and RTL layouts work, and representative static markup fixtures are recorded. |
| 4. Dynamic Posts Grid | Shared post-type eligibility, bounded query, PHP template, editor settings and preview. | Verify eligible sources, output and ordering, visibility boundaries, normalized attributes, and editor/frontend parity. |
| 5. Release readiness | Complete automation and manual checks, translation template, readme and release metadata, and the installable ZIP. | Target matrix and [release checks](TEST_PLAN.md#release-smoke-test) pass. Install the exact ZIP on a fresh instance, then publish the archive and matching source tag. |

Select exact tooling versions during phase 1. Verify the pinned packages'
Node engines and runtime WordPress exports, commit `package-lock.json` and
`composer.lock`, and use `npm ci` in CI. Use Node.js 24 for development and
CI. Standardize on the default webpack config. [WordPress scaffolding](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-create-block/),
[WordPress scripts](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-scripts/).

## Local WordPress workflow

Use the project-local `@wordpress/env` package with its Docker runtime and
Compose. The planned `.wp-env.json` maps the repository with
`"plugins": ["."]`, initially pins `core` to the 7.1.5 ZIP, sets
`phpVersion` to `"8.4"`, and uses port 8888. Enable `WP_DEBUG`,
`WP_DEBUG_LOG`, and `SCRIPT_DEBUG` for dev.
Use core with the Gutenberg plugin inactive. Keep machine-specific overrides
out of Git. Configure `.wp-env.test.json` at the root on port 8889 with a
separate database and test-only fixtures. Set explicit core and PHP values
per CI job. The current wp-env guide uses a separate config with `--config`
and the `cli` container for isolation and diagnostics.
[wp-env handbook](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-env/),
[WordPress release archive](https://wordpress.org/download/releases/).

Once phase 1 creates the npm scripts and config, run from the repository root.
Use `npm.cmd` in PowerShell if its execution policy blocks the npm script shim.

```sh
docker info
docker compose version
npm ci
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

## Proposed scripts and automation

| Command | Purpose |
| --- | --- |
| `npm run build` | `wp-scripts build --blocks-manifest` for release assets. |
| `npm start` | `wp-scripts start --blocks-manifest` for watched local assets. |
| `npm run wp-env -- <args>` | Invoke the pinned `wp-env` binary. |
| `npm run lint` | Run `wp-scripts lint-js` on authored JS, `lint-style` on SCSS, and `lint-pkg-json` on the npm manifest. |
| `composer lint` | Run PHP_CodeSniffer with WordPress Coding Standards and the project text domain. PHP syntax-check authored PHP and the production templates in CI. |
| `npm run test:unit` | `wp-scripts test-unit-js` with its project-installed Vitest runner for focused pure-JS URL and value-boundary checks. |
| `npm run test:integration` | Run the Composer-locked PHPUnit suite in the isolated Docker environment. Use the WordPress test library and pin PHPUnit/Polyfills versions that fit the core and PHP matrix. |
| `npm run test:e2e` | `wp-scripts test-e2e` with Playwright configured for `tests/e2e/`, the test site's base URL, and an isolated WordPress instance. |
| `npm run package` | Build production assets, stage the allowlisted plugin files, create the ZIP, and verify its contents. |

The current WordPress scripts handbook documents Vitest for
`test-unit-js` and Playwright for `test-e2e`. Lock the test runners and
verify exact requirements when implementing. For PHP tests, load the plugin
with WordPress's test bootstrap and install the locked Composer dev
dependencies for the container's PHP version. Run the integration and browser
suites against separate disposable instances or in sequence with clean data.
On a Linux CI runner, run lint, JS unit tests, and a production build on PRs.
Run PHP integration across the supported matrix, with browser smoke on the
minimum and current stack. Gate release packaging on those jobs and package
installation on a fresh site. Keep browser failure traces and logs as CI
artifacts. [WordPress scripts testing](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-scripts/),
[WordPress Coding Standards](https://github.com/WordPress/WordPress-Coding-Standards),
[Core PHPUnit compatibility](https://make.wordpress.org/core/handbook/references/phpunit-compatibility-and-wordpress-versions/).

## Installable ZIP

1. Build from the release commit with the pinned toolchain and a clean output
   directory. Verify the tag version matches the plugin header and readme
   stable tag. Create a fresh staging directory with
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
4. Archive the staging directory as
   `custom-gutenberg-blocks-<version>.zip`, keeping the slug folder inside
   the ZIP. A release job can use the runner's `zip` CLI to archive from
   the staging parent. Locally, PowerShell's `Compress-Archive -Path
   .\custom-gutenberg-blocks -DestinationPath <zip-path>` works from the
   staging parent. Archive destination belongs outside the staged plugin
   folder. Inspect the archive listing and run the [ZIP smoke test](TEST_PLAN.md#release-smoke-test).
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
