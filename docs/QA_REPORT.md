# QA report

## Scope and baseline

QA on 2026-12-06 covers Custom Gutenberg Blocks 0.1.0 on
`codex/gutenberg-blocks-implementation`, based on commit `eec0117`.
The original implementation run is recorded separately in the
[implementation handoff](IMPLEMENTATION_PLAN.md#verification-run).
The new matrix covers single-site Core with the standalone Gutenberg
plugin inactive. WordPress.org lists 6.8.13 as the latest 6.8 patch and
7.1.5 as the current stable release on the QA date. The exact declared
floor remains WordPress 6.8 and PHP 8.3.
[WordPress release archive](https://wordpress.org/download/releases/).

## Local checks

The Windows QA host used Node.js 24.18.0, npm 11.16.0, Composer 2.8.9,
host PHP 8.4.10, Docker Engine 29.10.1, and Compose 5.8.1. Playwright
1.65.2 launched Chromium 159.0.8154.6, Firefox 159.0, and WebKit 27.2.
Each runtime row records the patch actually reported by its container.

| Commands | Status | Result |
| --- | --- | --- |
| `npm install --save-dev --save-exact @axe-core/playwright@4.14.1 @wordpress/a11y@5.3.0`, `npm ci --dry-run --prefer-offline --no-fund --no-audit`, `composer install --no-interaction --no-progress` | Passed | Installed the test dependencies and WordPress Coding Standards. The npm dry run checked the lockfile installation plan. |
| `npm run lint`, `composer lint`, `php -l` on bootstrap, includes, source, built PHP, and test fixtures | Passed | JavaScript, SCSS, package metadata, WordPress PHP coding standards, and PHP syntax checks completed. |
| `npm run test:unit` | Passed | All 20 unit tests passed. |
| `npm run build` | Passed | Built the three blocks and generated the metadata collection, RTL CSS, and dependency manifests. The grid editor manifest requests Core's `wp-a11y` script. |

For the runtime checks, wp-env started each disposable instance with its
Core archive and PHP branch. The WordPress CLI checks used
`docker exec <cli> wp core version`, `php -r 'echo PHP_VERSION, PHP_EOL;'`,
and `wp theme list --status=active` and `wp plugin list --status=active` in
each CLI container. PHP assertions ran with
`wp eval-file /var/www/html/wp-content/plugins/custom-gutenberg-blocks/tests/integration/grid.php`.
Browser tests ran with `WP_BASE_URL` set to the target and
`npm run test:e2e -- --browser=<engine> --output=<results-directory>`.

## Compatibility matrix

| WordPress | PHP | Active theme | PHP integration | Browser integration |
| --- | --- | --- | --- | --- |
| 6.8 | 8.3.37 | Twenty Twenty-Five 1.2, block | Passed | Passed, Chromium and WebKit, 3 of 3 each |
| 6.8.13 | 8.3.37 | Twenty Twenty-Five 1.3, block | Passed | Passed, Chromium, 3 of 3 |
| 6.8.13 | 8.4.28 | Twenty Twenty-One 2.9, classic | Passed | Passed, Chromium, 3 of 3 |
| 7.1.5 | 8.3.37 | Twenty Twenty-Five 1.5, block | Passed | Passed, Chromium and Firefox, 3 of 3 each |
| 7.1.5 | 8.4.28 | Twenty Twenty-Five 1.5, block | Passed | Passed, Chromium, 3 of 3 |
| 7.1.5 | 8.5.13 | Twenty Twenty-Five 1.5, block | Passed | Passed, Chromium, 3 of 3 |

WordPress 6.8.x with PHP 8.5 is **Not Run**. Core's compatibility table
lists PHP 8.3 and 8.4 for WordPress 6.8. The WebKit run used Playwright's engine on
Windows. A native Safari browser run is **Not Run**.
[Core PHP compatibility](https://make.wordpress.org/core/handbook/references/php-compatibility-and-wordpress-versions/).

## Findings and refinements

| Finding | Resolution and evidence |
| --- | --- |
| The CTA appeared wider than the other blocks on the Field Guide. | The theme set the same 645 px maximum for all three. The CTA used content-box sizing, adding 120 px of horizontal padding, and the Feature Card added a 2 px border. Border-box sizing now gives all three equal 645 px outer widths at a 1440 px viewport. |
| Desktop grid excerpts inherited the theme's 22 px body type in cards about 202 px wide. | Scoped excerpt typography uses 17 px with a 25.5 px line height on the demo. Colors, card layout, and narrow stacking retain their existing behavior. |
| The demo's feature heading appeared under the CTA in the heading outline, and grid items lacked a section heading. | On the existing demo page, the feature heading is now level 2 and a Core level 2 heading introduces the grid. The CTA points to that section. The previously saved blocks all validated before these demo edits. Static save functions and metadata remain intact. |
| Preview status elements entered the DOM with their text already filled. | The grid sends settled loading, empty, unavailable-source, and error messages to WordPress's polite live region. An integration test controls the renderer response and checks loading, empty, and error messages in the region. |
| WordPress background updates interrupted some browsers with maintenance mode and changed an exact-floor install. | Fresh disposable installations used the requested Core archives and disabled background updates before testing. The repository test config also disables background updates. |
| Core's login autofocus, first-run guide, and inserter announcements sometimes interfered with the browser tests. | The tests wait for Core's login focus and welcome preference. The preview announcement test inserts its fixture without triggering inserter search. |

## Accessibility

| Check | Status | Evidence |
| --- | --- | --- |
| Link editor keyboard focus | Passed | Tab from the link text field reaches the destination control. Enter opens and focuses the search field. Escape and applying a destination return focus to the trigger. |
| Image selection and replacement | Passed | Native Media Library selection, keyboard activation of Replace image, meaningful alt exposed as an image name, decorative `alt=""`, and persistence after reopening. |
| Frontend focus, links, and heading outline | Passed | Chromium Tab reached the named CTA link with a visible 2 px outline. Demo heading order is page H1, three H2 sections, then H3 grid items. |
| Default and predefined palette contrast | Passed | Light CTA text against the lightest gradient stop measured 8.38:1. The mint button measured 12.88:1, or 11.13:1 on hover. Feature and grid body text measured 13.76:1. Both Feature Card tones use the same text and background colors. The grid's date and hover text measured 6.13:1 and 6.67:1. |
| Live-region messages | Passed | The browser suite observed loading, empty, and error messages in the WordPress polite live region with controlled renderer responses. |
| 320 CSS px and 200% zoom | Passed | At 320 CSS px the demo had no horizontal overflow and rendered one grid column. Chromium's tab zoom API set zoom to 2.0. At an effective 720 CSS px, document width equaled viewport width. |
| RTL frontend layout | Passed | With the Arabic locale on WordPress 6.8.13, Core inlined all three generated RTL styles. The Feature Card's start-position image and the first grid item appeared on the right. At 320 CSS px the page had no horizontal overflow and the grid used one column. |
| Automated accessibility | Passed | Axe reported zero violations for the configured WCAG tags on the rendered block subtrees in the passing browser runs. |
| Spoken announcements and complete assistive-technology walkthrough | Requires Manual Verification | Browser assertions verify DOM messages and focus. A screen-reader operator still needs to confirm spoken timing, reading order, and complete keyboard navigation through Core UI. |

The browser suite uses axe-core Playwright 4.14.1 on rendered block
markup. The results apply to the scenarios and rules tested.
[WCAG 2.2](https://www.w3.org/TR/WCAG22/).

The visual checks used `node .local-tools/qa-visual.cjs --screenshots` and
`node .local-tools/qa-rtl.cjs` as workspace-local Chromium probes. The RTL
fixture used `wp language core install ar --activate` in the disposable site.

## Security and regression coverage

The PHP integration suite exercises Core block rendering and the
authenticated Core renderer route. It covers permitted non-REST post
types, hidden and stale types, enum and type handling, caps of 12 posts and
four columns, title/excerpt escaping, and preservation of the global post
and main query. Fixtures for private, draft, pending, future, trashed,
and password-protected posts are excluded from public output and from the
authenticated preview. Anonymous calls to the preview endpoint are denied.
The WordPress 7.1.5 browser spot check confirmed that the editor lists and
previews a public custom post type without a REST route, omits a private
type, and recovers when the stored selection is unavailable.
On WordPress 7.1.5 / PHP 8.3.37, a separate `wp eval-file` role check
confirmed that Core allows an author to preview their own draft (HTTP 200)
and denies access to another user's draft (HTTP 403). A subscriber received
HTTP 403 and an anonymous visitor received HTTP 401.
The [limitations](KNOWN_LIMITATIONS.md#dynamic-content) describe
site-specific access rules and caching.

The JS unit suite adds media URL acceptance and rejection and exercises
static link normalization. The browser suite duplicates the three blocks,
edits copies independently, checks static validity after reopening, and
verifies that both grids pick up a newly published source from an anonymous
session without a host-page save.

## CI

GitHub Actions run 47664346232 completed successfully on the merged
implementation commit `eec0117`. The QA workflow changes have been inspected
locally. They expand the matrix, log exact runtime versions, retain browser
traces and failed WordPress logs, and gate packaging on the quality job and
all matrix rows. The workflow pins Core patch versions and PHP minor
versions. wp-env resolves the PHP patch from the selected branch. Node
installation uses the npm lockfile and PHP tooling uses the Composer lockfile.
Only the diagnostic log step tolerates failure. Inspection found no committed
credentials in the workflow.
**Not Run** applies to the revised workflow on GitHub until the QA changes
are submitted. [Baseline GitHub Actions run](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/runs/47664346232).

## Distribution and screenshots

**Passed**. `npm run package` rebuilt the production ZIP. Its 28 files
passed archive integrity and runtime allowlist checks. The ZIP contains the
plugin and its compiled assets, with WordPress supplying runtime
dependencies. Chromium uploaded it via the WordPress plugin installer and
activated it on a separate WordPress 6.8 / PHP 8.3.37 site using Twenty
Twenty-Five 1.2. All three Chromium tests passed against that installation.
Using `wp plugin deactivate` and `wp plugin activate`, a lifecycle check
confirmed that saved static content remained readable and the grid returned
after reactivation.

The local ZIP is `dist/custom-gutenberg-blocks-0.1.0.zip` (31,376 bytes).
Its SHA-256 is
`62877503c3004690ecac7b66d8707e6282f3939847639656653790c274a61957`.

| Local screenshot | What it shows |
| --- | --- |
| `dist/screenshots/editor.png` | Native Plant Field Guide in the WordPress editor. |
| `dist/screenshots/frontend.png` | Field Guide frontend at a 1440 CSS px viewport. |
| `dist/screenshots/mobile.png` | Field Guide frontend at a 320 CSS px viewport. |
| `dist/screenshots/rtl.png` | Separate Arabic fixture in the WordPress frontend. |

## Review readiness

Ready for independent code review. **Requires Manual Verification** applies to spoken
announcements and a complete assistive-technology walkthrough.
**Not Run** applies to the revised GitHub workflow, a separate ZIP
installation on the current stack, activation below the declared minimums,
and a fresh source checkout with missing build assets. See the [limitations](KNOWN_LIMITATIONS.md)
for theme, locale, and membership-plugin boundaries.

## Release remediation

This follow-up covers the corrected 0.1.0 implementation separately from the
historical QA above. The implementation and per-finding status are described
in the [review follow-up](CODE_REVIEW.md#remediation-follow-up).

### Development dependency advisories

The targeted `npm update @wp-playground/cli --package-lock-only --ignore-scripts`
resolved Playground 3.1.68 and moved its `isomorphic-git` dependency from
1.37.6 to 1.44.19. The reported `isomorphic-git` ranges are excluded. The scan
moved from 22 affected entries to 19 (5 high, 11 moderate and 3 low).
`composer audit --locked --format=summary` reported no locked advisories.

| Affected path | Remaining development exposure |
| --- | --- |
| `@wordpress/env → @wp-playground/cli → @php-wasm/node / @php-wasm/xdebug-bridge → ws@8.21.0` | Both upstream packages pin the affected WebSocket version. Keep Playground and debugger services local. Use the existing Docker workflow to verify releases. |
| `@wordpress/env → @wp-playground/cli / @wp-playground/tools` and their `express`, `qs`, `rimraf`, `glob` and `minimatch` dependencies | Remaining findings affect development server or filesystem tooling. Restrict CI to isolated runners with read-only repository permissions for verification. Run the tooling against trusted sources. |
| `@wordpress/scripts → markdownlint-cli / markdownlint` and tooling paths for `js-yaml`, `minimatch`, `smol-toml`, `katex`, `micromark-extension-math` and `npm-packlist` | These operate during development or CI. Evaluate upstream patch releases as they become available. |

`@wordpress/env` 12.3.0 and `@wordpress/scripts` 37.3.0 remain the newest
available versions in their respective major lines at verification time.
Avoid a forced major downgrade. Retest the Docker workflow and exact WordPress
floor when adopting patches to the affected graph. The packaged plugin does
not include these tools.
