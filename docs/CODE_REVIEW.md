# Independent code review

| Review detail | Value |
| --- | --- |
| Date | 2026-12-06 |
| Repository | [VasileiosZisis/custom-gutenberg-blocks](https://github.com/VasileiosZisis/custom-gutenberg-blocks) |
| Reviewed branch | `codex/gutenberg-blocks-implementation` |
| Reviewed commit | `50b8ae703676cb2ccfb9dbe350a778aa4d43fec2` |
| Plugin version | `0.1.0` |
| Declared minimums | WordPress 6.8 and PHP 8.3 |

## Release assessment

This assessment applies to the reviewed baseline. The
[remediation follow-up](#remediation-follow-up) records subsequent fixes.

**Ready after minor corrections.** Make the Dynamic Posts Grid editor preview
noninteractive and cover its keyboard and pointer behavior before release. The
review found one Medium issue and no Critical or High plugin runtime findings.
The exact CI ZIP installs and runs on the current stack. Repeat exact-artifact
smoke checks on the final candidate after the preview correction.

## Scope and method

I confirmed the clean checkout, reviewed all three blocks from registration
through editing, persistence and public rendering, and traced the build and
install paths. I compared the implementation with the project documents, the
bundled WordPress 6.8 APIs, the committed tests, and the GitHub job and artifact
records for the exact commit. I reran targeted checks and identify historical
QA and pending work separately below.

| Area | Files inspected |
| --- | --- |
| Project requirements and release history | `AGENTS.md`, `readme.txt`, `LICENSE`, `docs/PROJECT_SPEC.md`, `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/TEST_PLAN.md`, `docs/QA_REPORT.md`, `docs/KNOWN_LIMITATIONS.md` |
| PHP runtime | `custom-gutenberg-blocks.php`, `includes/posts-grid.php`, `src/dynamic-posts-grid/render.php` |
| Editor, serialization and CSS | All tracked files under `src/call-to-action/`, `src/feature-card/`, `src/dynamic-posts-grid/` and `src/shared/` |
| Toolchain and distribution | `package.json`, `package-lock.json`, `composer.json`, `composer.lock`, `phpcs.xml.dist`, `.gitignore`, `.wp-env.json`, `.wp-env.test.json`, `playwright.config.js`, `.github/workflows/verify.yml`, `scripts/package.mjs`, `languages/custom-gutenberg-blocks.pot`, generated manifests, assets and both review ZIPs |
| Tests and supporting evidence | `tests/unit/link-url.test.js`, `tests/integration/grid.php`, `tests/e2e/blocks.spec.js`, local `qa-visual.cjs` and `qa-rtl.cjs` probes. Inspected Core's block editor and server-side renderer bundles, border support, plugin activation requirements and REST block-renderer controller. |

## Confirmed findings

### Medium · Grid preview exposes active link affordances

- **Location.** [edit.js:273–291](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/50b8ae703676cb2ccfb9dbe350a778aa4d43fec2/src/dynamic-posts-grid/edit.js#L273-L291)
  and [render.php:61–66](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/50b8ae703676cb2ccfb9dbe350a778aa4d43fec2/src/dynamic-posts-grid/render.php#L61-L66).
- **Evidence.** The server emits anchors with real permalinks. The editor
  wrapper cancels captured `click` events. Chromium exposed three link roles,
  allowed a preview link to receive focus, and opened its permalink in a new
  tab on middle-click. Enter left the editor in place. The anchor had a native
  `tabIndex` of 0, although Core moved focus out of the preview on the tested
  Tab press. The captured-click handler does not cover the native context
  menu.
- **Consequence.** Keyboard and assistive-technology users encounter links
  whose normal activation does nothing. Pointer users can still open preview
  destinations through the browser's link actions.
- **Required correction.** Render plain titles in the editor preview while
  retaining link styling, list and heading semantics, and frontend anchors.
  Remove the capture handler once the preview HTML has no link targets.
- **Regression verification.** In a populated preview, assert that the titles
  remain readable, the preview exposes no link roles or `href`s, and Tab leaves
  the block without entering individual cards. Verify middle-click leaves the
  editor as the only tab. On the public page, assert the same titles are
  named, focusable links to the expected posts.

### Low · Shared link picker calls a deprecated Core alias

- **Location.** [action-link-controls.js:1–3](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/50b8ae703676cb2ccfb9dbe350a778aa4d43fec2/src/shared/action-link-controls.js#L1-L3).
- **Evidence.** The bundled 6.8 `wp-includes/js/dist/block-editor.js` exports
  both names. `DeprecatedExperimentalLinkControl` reports a deprecation since
  6.8, points to `wp.blockEditor.LinkControl`, and delegates to that component.
  The current handbook documents the stable export.
  [Core LinkControl reference](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-block-editor/#linkcontrol).
- **Consequence.** Opening the picker uses a compatibility alias that emits
  a development warning and could be removed in a future Core release.
- **Recommended correction.** Use the stable named export and remove the lint
  suppression. The control and its properties can stay the same. This is a
  small compatibility cleanup for the same patch.
- **Regression verification.** Run the existing keyboard link-picker flow on
  exact 6.8 and current Core. Verify focus return, destination persistence and
  the absence of the alias warning. Exercise the shared picker from both blocks
  when changing its integration.

### Low · CI uploads a ZIP after testing the mounted checkout

- **Location.** [.wp-env.test.json:2–6](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/50b8ae703676cb2ccfb9dbe350a778aa4d43fec2/.wp-env.test.json#L2-L6),
  [verify.yml:62–73](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/50b8ae703676cb2ccfb9dbe350a778aa4d43fec2/.github/workflows/verify.yml#L62-L73) and
  [verify.yml:88–103](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/50b8ae703676cb2ccfb9dbe350a778aa4d43fec2/.github/workflows/verify.yml#L88-L103).
- **Evidence.** The compatibility jobs load the repository as a plugin.
  Packaging rebuilds in a separate job, then uploads the ZIP. Archive checks
  validate file names, metadata and presence of required assets. The workflow
  has no step that installs its output.
- **Consequence.** A passing compatibility matrix and a valid ZIP listing
  cannot catch an install-time failure or a runtime asset omitted by a
  future packaging change.
- **Recommended correction.** Keep an exact-artifact smoke test as a release
  gate. Automation is optional for 0.1.0 if the maintainer records a manual
  smoke test for the final candidate. A short job on one fresh Core-only site
  is sufficient for continuous coverage.
- **Regression verification.** Install the exact `npm run package` artifact in
  a fresh site with no checkout mounted as a plugin. Check activation and
  registration of all three blocks. Load one fixture post and check both static
  blocks, a seeded dynamic result, and shared assets. Publish the tested bytes.

### Informational · RTL coverage depends on a local fixture

- **Location.** [QA_REPORT.md:75–85](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/50b8ae703676cb2ccfb9dbe350a778aa4d43fec2/docs/QA_REPORT.md#L75-L85) and
  [blocks.spec.js:279–303](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/50b8ae703676cb2ccfb9dbe350a778aa4d43fec2/tests/e2e/blocks.spec.js#L279-L303).
- **Evidence.** The committed browser test asserts one grid column at its
  narrow viewport. The 320px document-width check, Arabic frontend direction,
  order of the start-position image and grid items, and RTL stylesheet loading
  use workspace-local probes and a preconfigured site. The production build
  does generate RTL CSS for all three blocks.
- **Consequence.** Future changes may reverse physical positioning or
  introduce horizontal overflow while committed tests still pass. The QA
  entries describe a historical run that a fresh clone cannot repeat verbatim.
- **Optional improvement.** Put a 320px width and overflow assertion in the
  existing browser test. Keep an RTL fixture or a short documented recipe
  verifying start-side order and stylesheet loading. Screenshot capture and
  browser-zoom scripts can stay local.
- **Regression verification.** From a clean checkout, run the focused width
  assertion and execute the RTL fixture or recipe on a disposable Arabic site.

### Informational · Advisory scan flags development dependencies

- **Location.** [package.json:24–38](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/50b8ae703676cb2ccfb9dbe350a778aa4d43fec2/package.json#L24-L38),
  [package-lock.json:16200](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/50b8ae703676cb2ccfb9dbe350a778aa4d43fec2/package-lock.json#L16200),
  [package-lock.json:25793](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/50b8ae703676cb2ccfb9dbe350a778aa4d43fec2/package-lock.json#L25793), and
  [package.mjs:24–32](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/50b8ae703676cb2ccfb9dbe350a778aa4d43fec2/scripts/package.mjs#L24-L32).
- **Evidence.** npm reported 22 affected development dependency entries
  (6 high, 13 moderate, 3 low). The high entries are transitive through
  `@wordpress/env` and include `ws` and `isomorphic-git`. npm's suggested
  automatic resolution changes the pinned wp-env major version. Composer
  reported no locked advisories.
- **Consequence.** The advisories concern the development and CI toolchain.
  The archive audit confirmed the shipped plugin has no npm or Composer
  dependency directories. Practical exposure depends on the way the affected
  development tools are used.
- **Recommended maintenance.** Review compatible upstream updates and continue
  to run the affected tooling in disposable development and CI environments.
- **Regression verification.** Run the advisory scans after lockfile changes
  and check the floor and current WordPress jobs before taking a wp-env update.

## Implementation and security conclusions

- **Registration and assets.** All three versioned metadata files use API v3.
  Registration is centralized on `init` and uses the collection API introduced
  in 6.8. The asset manifests externalize React and WordPress packages.
  The grid uses the 6.8 default server-side renderer and `wp-a11y`. No
  frontend JS is declared. The shared block styles and editor styles have
  separate metadata fields. [Core collection registration](https://developer.wordpress.org/reference/functions/wp_register_block_types_from_metadata_collection/).
- **Static persistence.** The static blocks use stable HTML selectors for
  headings and body text and delimiter attributes for links and media. Both
  saves are deterministic and use WordPress wrapper helpers. The link helpers
  enforce the allowlist on input and again before serialization, with a stricter
  no-fragment rule for images. JSX escapes plain-text labels and attributes.
  RichText uses limited editor formats and normal WordPress content permissions.
  Asset removal can leave a stale static media URL as documented.
- **Grid query and visibility.** Type discovery and rendering share one
  eligibility function. A stale type stays visible in editor settings as
  unavailable and returns empty frontend output. The renderer rechecks type
  eligibility, validates enums and booleans, clamps counts and columns, and
  uses explicit query arguments for published, password-free records. It
  rechecks post type, status and password after query filters, caps output,
  and leaves the main query and global post intact. No plugin-owned write or
  REST endpoint is present. The Core preview checks edit permissions for a
  supplied host post and the edit-posts capability otherwise.
  [Core renderer permissions](https://developer.wordpress.org/reference/classes/wp_rest_block_renderer_controller/get_item_permissions_check/).
- **PHP output.** Rendered text and dates are escaped, heading names come from
  an allowlist, permalink output is URL-escaped, and filtered featured-image
  HTML passes through an image-only KSES allowlist. Plain-text excerpts come
  from the stored authored excerpt and avoid automatic content execution.
  Core post rules do not model per-viewer membership entitlements.
- **Editor behavior and layout.** Hooks run unconditionally and both timers
  clear on state change or unmount. The settled preview key remounts Core's
  renderer when query settings change. CSS is scoped and uses logical
  properties and container widths. Feature Card preserves image-first DOM
  order; the grid uses a semantic list and explicit frontend focus styles.
  Theme-specific and physical screen-reader coverage is limited as documented.
- **Test effectiveness.** The URL table tests exercise the real normalizers.
  PHP assertions cover result identity, order, counts, visibility, stale types,
  authentication and global state. Browser assertions cover save and reopen,
  anonymous public rendering, native picker and media behavior, live-region status,
  axe, and frontend refresh. The E2E test sets some native style attributes
  through the editor store and verifies the saved and rendered results. The
  Inspector's radius control is a remaining UI coverage gap.

## Preliminary concerns and remaining verification

| Concern | Disposition |
| --- | --- |
| Experimental Core APIs prevent release | The concern does not apply to `__experimentalBorder`. WordPress 6.8 Core recognizes the radius support and its bundled Group block uses it. Keep native support and the radius round-trip. The documented risk for the link picker is the specific deprecated alias described above. |
| The QA workflow has yet to run | Superseded by GitHub Actions run [47692548585](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/runs/47692548585) on this exact branch and commit. GitHub reports success for quality, all six matrix rows and package. |
| Install the ZIP on the current stack | Completed for artifact [16005732761](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/runs/47692548585/artifacts/16005732761). The inner ZIP passed admin upload, activation, PHP integration, browser E2E and lifecycle checks on a new WordPress 7.1.5 / PHP 8.3.37 site. The prior QA report records a separate floor ZIP run on an earlier artifact. |
| Below-minimum activation | Core ordinarily validates plugin headers before activating the plugin. The reviewed headers agree with `readme.txt` and the test floor. The normal activation rejection check on actual older WordPress and PHP is still required by the project test plan. Operations that bypass Core activation, such as a manual version downgrade after activation, are outside this conclusion. |
| Fresh source checkout without build assets | Completed. A tracked-only archive of the reviewed commit activated on the disposable current site, skipped block registration, showed the intended notice to an administrator and kept the frontend available. |
| Physical screen-reader walkthrough | Remains manual. The committed browser tests check focus, DOM messages and selected WCAG rules. They cannot establish spoken timing and navigation. Keep the limitation explicit and prioritize a short check of the corrected grid and link picker if a screen reader is available before tagging. |
| Membership or access-restriction plugin behavior | Site-specific. Filters and post status may represent different policies. Keep the documented limitation and verify anonymous and editor exposure before enabling a restricted source for a particular site. No broad compatibility claim is warranted. |
| Other targeted regression coverage | Consider adding an Inspector control assertion for Feature Card radius and one delayed-response test with two quick changes if touching the controls or preview. Preserve the first public serialized fixtures before any future markup changes. |

## Verification run

Local checks used Node.js 24.18.0, npm 11.16.0, PHP CLI 8.4.10, Composer
2.8.9, WP-CLI 3.0.1 on the disposable site, and Playwright 1.65.2 with
Chromium 159.0.8154.6. I used the preinstalled dependencies and the clean
GitHub workflow records for independent lockfile installation evidence.
WordPress.org listed 7.1.5 as current and 6.8.13 as the newest 6.8 patch.
[WordPress release archive](https://wordpress.org/download/releases/).

| Check | Command or method | Result |
| --- | --- | --- |
| Baseline and files | `git status --short --branch`, `git rev-parse HEAD`, `git ls-files`; WordPress skill triage, block list and plugin header scripts | Initial worktree clean. Exact baseline confirmed. Three API v3 block definitions found. |
| Static checks | `npm run lint`, `composer validate --strict --no-check-publish`, `composer lint`, `php -l` on bootstrap and PHP files under `includes`, `src`, `build` and `tests` | Passed. |
| Unit tests | `npm run test:unit -- --exclude '**/.local-tools/**'` | 20 of 20 passed with Vitest 5.1.2. The initial reviewer-supplied `--runInBand` flag was rejected by Vitest. The path exclusion prevents the temporary archived checkout from duplicating the suite. |
| Local build and packaging | `git archive` of the baseline into a scratch directory, then `npm run package` using the existing locked tools | Passed. Clean build produced all three blocks, the collection manifest, dependencies, PHP template, and RTL CSS. The scratch ZIP had 28 files. |
| Dependency advisories | `npm audit --json --ignore-scripts` and `composer audit --locked --format=summary` | The default sandbox could not resolve the registries. Network-enabled retries completed. npm returned exit 1 for the 22 affected development entries. Composer returned exit 0 with no advisories. |
| Floor PHP integration and API check | `docker exec <floor-cli> wp core version`, PHP version output, `wp eval-file /var/www/html/wp-content/plugins/custom-gutenberg-blocks/tests/integration/grid.php`; read installed 6.8 Core sources | Passed on WordPress 6.8 / PHP 8.3.37 with the source checkout mounted. Confirmed metadata registration, LinkControl exports, experimental border radius and Core preview permissions. |
| Revised workflow | GitHub commit workflow runs, job listing, artifact listing and artifact download | The PR-triggered run for the reviewed SHA succeeded. All six WordPress/PHP rows, quality and package passed. The push-event lookup returned no runs for this SHA. |
| Exact CI artifact | `Get-FileHash` on the downloaded artifact and inner ZIP, plus Node with AdmZip for CRCs, file listing, metadata references and comparison to installed files | Passed. GitHub's outer digest matched. The inner ZIP held 28 runtime files under `custom-gutenberg-blocks/`. Each asset reference, generated asset PHP, and both RTL styles per block existed. Installed bytes matched all 28 entries. The local build produced differences in line endings and generated bundle bytes. The smoke test used the downloaded CI artifact. |
| ZIP install and current PHP integration | WordPress admin ZIP upload via Playwright. `wp core version`, `wp cli info`, `wp theme list --status=active`, `wp plugin list --status=active` and `wp eval-file /audit-tests/integration/grid.php` in the isolated container | Passed on WordPress 7.1.5 / PHP 8.3.37 / Twenty Twenty-Five 1.5, with only packaged plugin 0.1.0 active. The first upload prompted for FTP because of the test bind mount. Setting `FS_METHOD=direct` on the disposable site allowed the standard installer to unpack and activate. |
| Current browser suite | `WP_BASE_URL=http://127.0.0.1:8903`, `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`, `npm run test:e2e -- --browser=chromium --output=<scratch-results>` | 3 of 3 passed against the installed CI ZIP. Covers all three blocks, Core picker and media flows, live-region messages, responsive grid and the configured axe assertions. |
| Preview interaction | Focused Playwright probe on the populated grid in the editor iframe | Confirmed the Medium finding. Preview title links were exposed and focusable. Enter stayed in the editor. Core handled the tested Tab press by moving focus outside the preview. Middle-click opened a new tab at the real permalink. |
| Lifecycle and missing build | `wp plugin deactivate`, `wp plugin activate`, anonymous HTTP checks on the saved fixture, and a tracked-only checkout plus Core `admin_notices` assertions using WP-CLI | Passed. Static content survived deactivation, grid output returned on reactivation and the tested frontend loaded without plugin editor JS. The source copy without `build/` produced the expected capability-gated notice. |

The tested **inner plugin ZIP** SHA-256 is
`5bc711155c001f1a2afa80c3242847885f16e373726f23787927ae2fc28ffa55`.
The outer Actions artifact SHA-256 is
`90ae084a5babbfc60cd5987e0923297a96d53f8ff128ddfd1ae24342b4a7afa9`.
The two hashes identify different archive layers.

The earlier browser and theme matrix, Arabic RTL check and author-role spot
check remain historical evidence in [QA_REPORT.md](QA_REPORT.md). I did not
repeat the full matrix or run a physical screen reader, third-party access
plugins, or an activation attempt on actual WordPress/PHP versions below the
declared minimums.

## Prioritized remediation

1. **Required before release.** Correct the editor preview link semantics and
   add the focused regression described above. Preserve readable preview
   headings and functional public links.
2. **Required release verification.** Verify the final candidate on exact
   WordPress 6.8 / PHP 8.3 and the current stack. Record normal activation
   rejections below each declared minimum as specified in the test plan.
   Record the exact CI SHA and tested artifact checksum with the release.
3. **Recommended.** Use the supported stable link-picker export. Add a
   small automated ZIP smoke test when maintaining a recurring release
   workflow. Triage development advisories against compatible toolchain
   updates as part of dependency maintenance.
4. **Optional.** Commit a minimal RTL or narrow-width assertion and exercise
   the real radius control. Keep the physical screen-reader and site-specific
   access restrictions documented until separately verified.

## Remediation follow-up

The findings above apply to the original review baseline. The status below
tracks the subsequent 0.1.0 remediation.

| Finding | Resolution and evidence |
| --- | --- |
| Grid editor link affordances | Resolved in the shared PHP template. The editor adds an opt-in query parameter to Core's block-renderer request. The dispatch filter scopes block context to that opted-in edit render after Core checks permissions, and removes the context filter in a `finally` block. Preview titles use styled text inside the same headings and list. Public rendering retains its links, including post content rendered through the REST API. The committed PHP and browser regressions cover the boundaries and the editor interactions. |
| Deprecated LinkControl | Resolved. Both blocks share the stable named `LinkControl` import. The browser test exercises keyboard opening, focus return, invalid destinations, removing and reapplying a destination, and persistence for both blocks. |
| CI ZIP installation | Resolved in the workflow. The package job uses a separate wp-env config with an empty plugin list, installs its generated ZIP, then runs the PHP fixture and an editor/frontend smoke test before uploading that artifact. |
| RTL and narrow layout | A reproducible RTL recipe now lives in the test plan. The reviewed implementation already had a committed 320 CSS pixel viewport and document-overflow assertion. That assertion remains in the browser suite. The workspace screenshot tooling is a deferred optional improvement. |
| Radius Inspector coverage | The block-theme browser test now selects the native Radius tool, sets 24 px, and checks the style after reopening. The classic-theme row retains the separate serialized-radius check, since Twenty Twenty-One disables that native control. |
| Development advisory scan | Accepted documented limitation after a compatible Playground patch removed the reported `isomorphic-git` advisories. See the QA report for remaining development-toolchain paths. |

The final verification evidence is recorded in [QA_REPORT.md](QA_REPORT.md).

**Final assessment.** Ready for portfolio preparation and public release
within the documented scope. All eight jobs passed for
`85129118857f65ffa8599ed03a117bf870443c94`. The same CI ZIP passed both clean
supported-stack installs, both complete browser suites and both activation
lifecycle checks. The two below-minimum installations rejected activation.
Physical screen-reader testing and site-specific access policies remain
[documented limitations](KNOWN_LIMITATIONS.md).
