# Project 16 quality assurance

## Stage 7 release candidate

The WebSocket follow-up rebuilt v0.2.0 after a clean script-disabled npm
install. The corrected ZIP is
`.local-tools/stage-7-ws-remediation/custom-gutenberg-blocks-0.2.0.zip`.
It contains 37 files and is 49,633 bytes. SHA-256 is
`ade96588d125cdf7c10196672b58f4d5846da6dcc79641eeb4b9a9fd8cfb73ea`.
Every uncompressed member matches the original Stage 7 candidate below.
Lint and 65 JavaScript unit tests passed. A fresh ZIP-only installation on
WordPress 6.8 and PHP 8.3.38 registered all four blocks and matched the
archive inventory and bytes. Both PHP fixtures passed (146 Featured Content
Grid assertions), as did all four installed-package Chromium workflows.
[WebSocket remediation and residual risks](SECURITY_REMEDIATION.md#stage-7-websocket-follow-up)

The local `custom-gutenberg-blocks-0.2.0.zip` contains 37 files and is
49,633 bytes. SHA-256 is
`4ae64d39d0c1f8fad1d975ca7b37d97ff02ea3f7f8d45ff48d65705825000aec`.
The installed files matched the ZIP. Compared with Stage 6C, only the plugin
header, distribution readme, four block metadata files, and generated
manifest changed. The built editor JavaScript, styles, and render code match.

Lint, 65 JavaScript unit tests, 15 PHP syntax checks, and the production
build passed with the prepared tooling. On WordPress 6.8 and PHP 8.3.38
with Twenty Twenty-Five 1.2, both PHP fixtures passed (146 Featured Content
Grid assertions), all four blocks registered, and all four Chromium package
workflows passed. The owner subsequently passed practical frontend, Inspector,
and preview retry checks with Windows Narrator in Edge on the disposable
Stage 7 site. Hosted CI remains pending.
[Practical results](OUTSTANDING_CONDITIONS.md#stage-7-practical-accessibility-results) · [Publication gates](../../RELEASE_CHECKLIST.md#v020-publication-gates)

## Stage 6C local regression

Verification used WordPress 6.8, PHP 8.3.38, Twenty Twenty-Five 1.2, and
Playwright 1.65.2 in separate disposable source and package sites. The
prepared Node 24.18.0, npm 11.16.0, PHP 8.4.10, and Composer 2.11.4
tooling ran JavaScript and stylesheet lint, 65 unit tests, PHP coding
standards, 15 PHP syntax checks, and the production build. Both PHP
integration fixtures passed. Featured Content Grid reported 146 assertions.

- F-001 applies `npm ci --ignore-scripts` to all three hosted jobs. The
  local workflow diff preserves pins, permissions and smoke tests.
  Hosted execution is pending for Stage 7.
- F-002 keeps a stable preview status focus target during keyboard retry
  and preserves deliberate focus movement. The Chromium retry, stale
  response and visual reruns passed after the focus indicator was made
  layout-neutral. The initial source cycle passed the other nine tests.
  The focused Firefox retry workflow passed on the final source.
- F-003 preserves native Quote paragraph and citation order, including
  when a long citation is truncated. The corrected ZIP returned HTTP 200
  with the expected 71-code-point excerpt. Authored precedence and Compact
  omission passed.
- F-004 enforces LF for PHP. The controlled checkout under Windows
  `core.autocrlf=true` produced exact committed LF bytes for the two files
  that previously failed lint, and PHP coding standards passed.
- F-006 verifies the Core view-context rejection and successful edit
  response shapes. The PHP fixture completed with debugging enabled and
  without the previous undefined-key and null-argument warnings.

The local artifact `.local-tools/stage-6c/custom-gutenberg-blocks-0.1.0.zip`
contains 37 files and is 49,184 bytes. SHA-256 is
`d4faf3e7def54c088791622df1e14b869d09f885a164255dcaa80e5872f0f0d4`.
All four blocks registered in a fresh ZIP-only site, and all installed
files matched the archive. All four Chromium checks passed in that site,
covering original block insertion, Featured Content Grid persistence,
keyboard retry, and responsive layout. The six changed members are the Featured
Content Grid editor bundle, dependency manifest and two editor stylesheets,
its PHP helper, and the translation catalog. Both retained Stage 5 archives
preserve their recorded checksums. The original blocks' packaged members
match the Stage 5F.1R ZIP byte for byte.

At the end of Stage 6C, practical screen-reader, Inspector and retry checks
were pending for AC18. Native Safari remained untested. F-005 and security
reassessment were still Stage 7 work, and AC24 was partial pending the gallery.

## Stage 5E quality assurance

The [implementation handover](IMPLEMENTATION_HANDOVER.md#quality-evidence-and-limitations) separates these historical tests from the later Stage 5F.1R regression and Stage 5F.2 integrity checks.

The [Stage 5F.1R remediation record](SECURITY_REMEDIATION.md) records the
post-remediation regression runs and separately retained verification ZIP.

The [Stage 5F.1 outstanding conditions](OUTSTANDING_CONDITIONS.md) record the subsequent native desktop zoom and keyboard checks, dependency review, and remaining assisted verification.

Stage 5E added coverage without changing block source, the accepted supporting-card design, or the plugin version. The [acceptance matrix](ACCEPTANCE_MATRIX.md) maps the 24 approved criteria to test evidence. The [security assessment](SECURITY_ASSESSMENT.md) records dependency exposure and follow-up for release preparation.

## Verification environment and evidence

Windows 11 Home build 26300, Node 24.18.0, npm 11.16.0, Composer 2.8.9, host PHP 8.4.10, Docker 29.10.2, and Compose 5.8.1. Playwright 1.65.2 launched Chromium 159.0.8154.6, Firefox 159.0, and WebKit 27.2. Playwright WebKit is an engine check. Native Safari remains untested.

The operator's ignored evidence directory is `.local-tools/stage-5e/`. It holds the Playwright logs and retained failure traces, audit JSON, webpack module inventory, installed-package checks, demo lifecycle records, and accessibility results. The actual tests live in `tests/unit/`, `tests/integration/`, and `tests/e2e/`. The prior [Stage 5D verification](VERIFICATION.md) records genuine desktop and editor captures. Stage 8 owns final portfolio photography compositions.

## PHP and editor coverage

- 65 unit tests cover scheduling, cancellation, stale-response rejection, category pagination and errors, candidate validation, request host identity, stored manual choices, and text limits. The browser suite covers normal control values in Gutenberg.
- The original PHP smoke and 140 Featured Content Grid assertions passed on the WordPress/PHP floor and installed ZIP. The expanded fixture covers pending, future, trashed and media exclusions, malformed settings, large IDs, deterministic manual promotion at every supported count and sort, one bounded query per instance, and dynamic content changes against a stored page. One `WP_Query` can produce multiple SQL operations for normal metadata and taxonomy caching. A valid empty category queries once and emits no public section. Missing or invalid category selections skip the query.
- Excerpt checks cover authored precedence, empty input, encoded unsupported content, combining code points, emoji, malformed delimiters, different-name nested shortcode syntax, unsupported blocks, the 32,000-code-point source bound, 12-level traversal, and the 220-code-point result bound. Callback and HTTP instrumentation observed no shortcode, dynamic-block, content-filter, or external HTTP calls. Compact mode skips extraction in the renderer and emits no excerpt. Code-point truncation can split a composed grapheme. The fixture does not establish support for arbitrary nested or malformed shortcode syntax.
- The editor test changes category, count, sorting, manual featured article, layout, detail preset, and inline heading. Native Undo and Redo verify the restored attributes and corresponding preview. It duplicates, independently edits, and removes a block, with no captured uncaught editor exceptions. Core can batch consecutive edits to the same control. The test makes one distinct edit per history assertion.
- Authenticated Core preview continues to use the host ID, `context=edit`, and the opt-in marker. Tests cover delayed and stale responses, invalid markup, candidate ordering, retry and loading recovery, and anonymous and subscriber permission checks. The browser test saved and read back a draft while the previous preview was in an error state. A subsequent simulated connection interruption retained the previous preview and the next valid response recovered without a page reload.

## Responsive and accessibility evidence

Visual tests measure 599, 600, 899, 900, 1040, and 1160 CSS pixel containers in a wide viewport and natural reflow at a 320 CSS pixel viewport. They exercise both layouts, partial and empty sets, long titles, missing images, and stored excerpts. Image checks enforce the exact computed 4:3 or 16:9 aspect ratio, `object-fit: cover`, and the horizontal 24px padding, 16px gap, 8px radius, and approximately 35–38% thumbnail share. Rendered dimensions allow 1.5 CSS pixels of rounding across engines.

Scoped axe scans exercise featured and uniform layouts, both presets, mobile reflow, and the editor preview. The public Nexora page also ran axe at 1440, 390, and 320px with zero scoped violations. The 1440px full-page scan reported zero violations. Checks cover semantic headings, visible Featured text, stored alt text, visible focus, and one accessible article link per valid card. Chromium and Firefox verify sequential keyboard focus. Windows Playwright WebKit skips even plain HTML links with both `Tab` and `Alt+Tab` on this host. The test records that limitation and verifies the grid's native link tab indices and programmatic focus in WebKit. `native-link-focus.jsonl` captures the plain-HTML control. The PHP fallback test invokes the full renderer with the title filtered to empty, isolating the plugin's fallback from any theme-provided title.

The browser fixture checks increased root text size, WCAG text-spacing overrides, and emulated reduced motion and forced colors. These are separate from physical assistive-technology testing and actual browser zoom. Those two checks remain outstanding. The 320px test verifies reflow directly at the CSS viewport size. [Text spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) · [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)

## Demo regression and isolation

- Project 15 was reproduced at `http://localhost:8920/our-services/` on a separate WordPress 7.1.5 site. Both saved CTA blocks validated in Gutenberg, with their original labels, `#contact` destinations, alignments, and secondary colors. Public captures were unnecessary for this check. Layout and CTA links passed at 1440, 390, and 320px, with zero scoped axe violations. The original database and all tracked Project 15 files were untouched.
- The live Project 16 page retains seven published articles, the eighth article in draft, and eight featured attachments. Publication promoted the eighth article and restoration reinstated the original three-card selection. Page 31's stored hash `356c1e17d7524132c3956343e88f8a610a03c39c81e1b54c35027fc2e265b29f` and modification time `2026-12-20 13:52:43 UTC` were identical before, during, and after. `demo-editor-readonly.json` verifies the template, all nine attributes, default editor preview, and fictional-consultancy disclosure. All photos appear in [the asset credits](ASSET_CREDITS.md).
- An unmarked source site rejected the installer. On the marked QA site, repeated apply preserved IDs, content and timestamps. Cleanup drafted owned content, and restoration reused page, post and attachment IDs. The unrelated page, post, attachment record, category, option and custom CSS produced the same sentinel hash before and after the lifecycle. Evidence is in `demo-isolation.json`.

## Compatibility, RTL and package integrity

| Configured WordPress/PHP row | Observed runtime and theme | Local result |
| --- | --- | --- |
| 6.8 / 8.3 | 6.8 / 8.3.38, Twenty Twenty-Five 1.2 | Both PHP fixtures, full Chromium suite, representative Firefox and WebKit workflows |
| 6.8.13 / 8.3 | 6.8.13 / 8.3.38, Twenty Twenty-Five 1.3 | Both PHP fixtures |
| 6.8.13 / 8.4 | 6.8.13 / 8.4.29, Twenty Twenty-One 2.9 | Both PHP fixtures and two Chromium workflows |
| 7.1.5 / 8.3 | 7.1.5 / 8.3.37, Twenty Twenty-Five 1.5 | Both PHP fixtures. The isolated Project 15 reproduction used 8.3.38 and the same theme version. |
| 7.1.5 / 8.4 | 7.1.5 / 8.4.28, Twenty Twenty-Five 1.5 | Both PHP fixtures |
| 7.1.5 / 8.5 | 7.1.5 / 8.5.14, Twenty Twenty-Five 1.5 | Both PHP fixtures and two Chromium workflows |
| Installed ZIP | 6.8 / 8.3.38, Twenty Twenty-Five 1.2 | Both PHP fixtures and three Chromium workflows |

This verifies local combinations with the stated suites. The feature branch has no remote Actions result, and the full browser suite was not run on every matrix row.

The isolated site used the official Arabic WordPress locale. It displayed Arabic dates alongside the English article text and preserved the mirrored 16px supporting-thumbnail gap at desktop width. The 1440, 390 and 320px checks passed with zero scoped axe violations. A browser-only long Arabic link label also reflowed at 320px and remained part of the accessible name. The production build includes RTL CSS. The plugin registers the fourth editor entry point under `custom-gutenberg-blocks`. A temporary WP-CLI POT extraction checked metadata and interface coverage. Completed Arabic plugin translations were outside this stage.

The `custom-gutenberg-blocks-0.1.0.zip` verification artifact has **37 files**, **49,073 bytes** and SHA-256 `ed719c100540ce1f76d8a310c64de64006967e13a537a5fea1e4ef998d0cccb4`. The build used the frozen runtime source at `ff2c0ae1267e14559dac94381c5e7b315584f833`. Checks verified the plugin root, four manifest entries, source-matching metadata and render templates, CSS and RTL assets, editor scripts, and translations. The ZIP contains no demo fixtures, development tree, screenshots, environment files, or Featured Content Grid frontend script.

A package rebuilt from Git tag `v0.1.0` saved a three-block fixture on the separate ZIP site. The Stage 5E ZIP reopened its original CTA, Feature Card, and Dynamic Posts Grid serialization without resaving. The three blocks validated and rendered after plugin reactivation. Both verifications preserved content SHA-256 `7d32ee26736f6fd530ccdee343b68e8a7f6bf08a168789376c23284247dec1b2` and GMT modification time `2026-12-20 14:53:50`. This was a build from the published source tag. The original published binary and release were unchanged.

## Command results

The local `--config` paths are generated inside the ignored test snapshot. `WP_BASE_URL` points to the site under test. Browser output and traces use the evidence directory documented above.

| Command | Environment | Exit and result |
| --- | --- | --- |
| `npm.cmd run lint` | Locked Windows toolchain | 0, JavaScript, SCSS and package manifest |
| `composer lint` | Host PHP 8.4.10 | 0, PHP coding standards |
| `php -l` on the entry file and PHP files under `includes`, `src`, `build`, `tests`, and the Project 16 fixture directory | Host PHP | 0, 15 files |
| `npm.cmd run test:unit` | Vitest 5.1.2 | 0, 65 tests |
| `npm.cmd run wp-env -- run cli --config=.wp-env.stage5e-floor.json --env-cwd=wp-content/plugins/custom-gutenberg-blocks wp eval-file tests/integration/grid.php` and the same command with `tests/integration/featured-content-grid.php` | Floor source and compatibility profiles using their local configs | 0, original grid smoke and 140 Featured Content Grid assertions per successful profile |
| `npm.cmd run test:e2e -- --output=<evidence>/chromium-handoff` | Floor Chromium | 0, 9 workflows, including the final network recovery fixture |
| `npm.cmd run test:e2e -- --browser=firefox --grep 'featured grid editor saves\|featured grid visual layout' --output=<evidence>/firefox` | Floor Firefox | 0, 2 workflows, plus the final ratio test rerun |
| `npm.cmd run test:e2e -- --browser=webkit --grep 'featured grid editor saves\|featured grid visual layout' --output=<evidence>/webkit-final-coverage` | Floor Playwright WebKit | 0, 2 workflows with the Windows sequential-focus limitation annotated |
| `npm.cmd run test:e2e -- --grep 'featured grid editor saves\|featured grid visual layout' --output=<evidence>/classic` and `--output=<evidence>/latest` | Classic patch site and PHP 8.5 site | 0, 2 workflows per site |
| `npm.cmd run wp-env -- run cli --config=.wp-env.stage5e-floor.json --env-cwd=wp-content/plugins/custom-gutenberg-blocks wp i18n make-pot . stage-5e-strings.pot --include=includes,src --skip-audit` | Floor, WP-CLI | 0, temporary catalog regenerated |
| `npm.cmd run package` | Frozen sources, locked toolchain | 0, production build with four blocks and 37 allowlisted ZIP files |
| `npm.cmd run wp-env -- run cli --config=.wp-env.package.json wp plugin install /var/www/html/release-artifact/custom-gutenberg-blocks-0.1.0.zip --activate` | Separate ZIP site | 0, installed and activated. Both PHP fixtures ran through `/var/www/html/release-tests/`. |
| `npm.cmd run test:e2e -- --grep 'native blocks insert\|featured grid editor saves\|featured grid visual layout' --output=<evidence>/zip-final` | Installed ZIP, Chromium | 0, 3 workflows |
| `npm audit --json`, `npm audit --omit=dev --json`, `composer audit --format=json` | Locked dependency tree | 1, 0, 0. See the [security assessment](SECURITY_ASSESSMENT.md). |
| `git diff --check ff2c0ae HEAD` | Local feature branch | 0, whitespace and patch check |

## Findings and recovery

No product changes were required for the checks completed. Test setup recovered from an overlapping Compose project name, a Core pattern-inserter dialog that opened after the toolbar became ready, Core coalescing of consecutive category edits, a stale classic-theme setting that misdirected installed-site asset URLs, and WebKit image dimensions that differed from a calculated ratio by 1.125 CSS pixels. The PHP normalization assertion was made independent of associative key order. Dedicated Compose config names, the existing theme activation workflow, and assertions aligned with the actual contracts corrected these verification issues.

## Stage 5F readiness

**READY WITH CONDITIONS.** Local functional and package verification passed. Review the high-severity development and CI findings before release preparation. Remote Actions, actual browser zoom, and assistive-technology checks remain outstanding. Native Safari and Windows Playwright WebKit sequential link focus remain distinct from the covered cross-engine render, editor, and programmatic focus checks.
