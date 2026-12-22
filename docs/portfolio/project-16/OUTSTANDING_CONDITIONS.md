# Stage 5F.1 outstanding conditions

Stage 7 published v0.2.0 after all eight hosted verification jobs passed on
the merge commit. AC18 is PASS based on the recorded keyboard and reflow
evidence and the owner's practical accessibility checks. AC24 is PASS
following the owner's visual approval of all four Stage 8 gallery masters.
Native Safari remains untested, and the Windows Playwright WebKit
sequential-link limitation still applies. The owner approved the WebSocket
remediation and conditionally accepted the remaining assessed development
findings for v0.2.0.
[Stage 8 gallery record](SCREENSHOTS.md) ·
[Merge-commit verification](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/runs/51028211197) ·
[Current security decision](SECURITY_REMEDIATION.md#stage-7-release-reassessment)

## Stage 7 practical accessibility results

The owner used Windows Narrator in Microsoft Edge on the disposable Stage 7
WordPress site with the corrected v0.2.0 implementation.

| Activity | Owner-reported result |
| --- | --- |
| Frontend navigation | PASS. The owner reported that all three guided frontend checks passed. |
| Gutenberg Inspector | PASS. The owner reported that all guided checks passed, covering control labels, focus during a preview update, and restoration of the manual article choice after switching layouts. |
| Preview retry | PASS. Narrator announced the error and the refresh. The preview recovered, and `Shift+Tab` returned focus to **Section description**. |

## Stage 5F.1 historical record

Stage 5F.2 verified the updated Composer 2.11.4 installation and records the owner's temporary advisory acceptance. The assessment below preserves the Stage 5F.1 findings and manual accessibility checklist. [Current security disposition](IMPLEMENTATION_HANDOVER.md#security-disposition-and-ci) · [Composer verification](IMPLEMENTATION_HANDOVER.md#stage-5f2-verification)

The [Stage 5F.1R remediation record](SECURITY_REMEDIATION.md) supersedes
the dependency proposals below and records the additional upstream findings
and current host Composer status. The assisted accessibility checks below
remain open.

**READY WITH CONDITIONS.** The runtime and accepted design remain frozen. Native desktop 200% zoom and public keyboard checks passed on the live featured demo and an isolated compact uniform comparison. Practical screen-reader and manual Gutenberg keyboard checks remain for the owner. The scoped development dependency decision and the host Composer update require separate authorization.

## Audit and exposure

Audit date December 20, 2026. Node 24.18.0, npm 11.16.0, host PHP 8.4.10, and Composer 2.8.9 were used. `npm audit --json` exited 1 with 25 affected package entries across 13 distinct advisory IDs, comprising five high, 17 moderate, three low, and zero critical. `npm audit --omit=dev --json` and `composer audit --format=json` exited 0 with zero package advisories. The original Stage 5E ranges, locked paths, and underlying fixed versions remain in the [security assessment](SECURITY_ASSESSMENT.md).

### Five high entries

All five are transitive. Four are audit propagation through the Playground chain. The direct advisory is a WebSocket availability issue in `ws`, with a connected untrusted peer as the relevant precondition. The fixed versions are `5.2.8`, `6.2.7`, `7.5.14`, and `8.23.0` for their respective branches. The installed affected version is `8.21.0`. [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr)

| Entry and locked version | npm audit range | Observed dependency path and execution exposure |
| --- | --- | --- |
| `ws` 8.21.0 | Advisory `>=8.0.0 <8.23.0` | Reached by both WASM consumers below and by `@wordpress/scripts@37.3.0 → webpack-dev-server@6.1.0`, directly and via `webpack-dev-middleware@8.6.3`. React Refresh also reaches that server through `@pmmmwh/react-refresh-webpack-plugin@0.6.3`. A peer can affect an exposed service using the affected version. |
| `@php-wasm/node` 3.1.68 | `0.1.18–3.1.68` | `@wp-playground/cli@3.1.68 → @php-wasm/node@3.1.68 → ws@8.21.0`. The Node Playground runtime is relevant if Playground is selected and its relevant connection is reachable. |
| `@php-wasm/xdebug-bridge` 3.1.68 | `2.0.2–3.1.68` | `@wp-playground/cli@3.1.68 → @php-wasm/xdebug-bridge@3.1.68 → ws@8.21.0`. Exposure depends on running the Playground debugging bridge and its network reachability. |
| `@wp-playground/tools` 3.1.68 | `3.1.56–3.1.68` | `@wp-playground/cli@3.1.68 → @wp-playground/tools@3.1.68 → @php-wasm/node@3.1.68 → ws@8.21.0`. This is a tooling path into the same Node runtime. |
| `@wp-playground/cli` 3.1.68 | `*` in the audit response | `@wordpress/env@12.3.0 → @wp-playground/cli@3.1.68`. The same environment package is also pulled in by `@wordpress/scripts@37.3.0`. The CLI aggregates the Node, bridge, tools, and Express paths. Its Express branch remains a separate moderate concern after the `ws` fix. |

The checked `wp-env start` defaults to Docker and the repository and CI invoke that path. `npm run start` uses webpack watch. The locked `wp-scripts` start command selects webpack-dev-server with `--hot`, which the repository script and CI omit. Production build and packaging use webpack build and the allowlisted packager. Browser tests use Playwright against the WordPress site. No affected WebSocket listener was identified in these normal paths. The verified ZIP and the unchanged emitted JavaScript module inventory contain none of the reported packages. This review does not cover custom local commands, externally exposed development services, or workflows that switch to Playground.

### Moderate and low exposure

| Chain | Exposure and priority | Candidate response |
| --- | --- | --- |
| Playground `express` 4.22.2 → `qs` 6.15.4 | Relevant to the optional HTTP server. Its request parsing is separate from the Docker path. Medium priority before enabling Playground or exposing the server. | `qs` 6.16.1 covers both reported affected ranges. Test the Express 4 chain in an isolated follow-up before adopting a scoped pin. |
| `cssnano`/`postcss-svgo` and SVGR → `svgo`/`css-select` → `css-what` | Build-time parser exposure. Higher priority if contributed CSS or SVG is processed for a release artifact. Build output can be affected by optimizer changes. | `css-what` 8.1.0 is the published fix. Evaluate compatible optimizer parents first. Avoid forcing that major directly into selectors pinned to an earlier API without a build and asset review. |
| `glob`, `rimraf`, `npm-packlist`, and `minimatch` | Filesystem and file-pattern handling in tooling, with implications for artifact selection and job availability. The production plugin ZIP uses the explicit project allowlist. | Verified upstream fixes include `glob` 14.0.6 for both reported glob advisories on that branch and `minimatch` 11.0.8. These can be outside existing major ranges. Keep package contents under test while assessing the parent upgrades. |
| `markdownlint-cli`/Markdown parsers, `js-yaml`, `smol-toml`, and `katex` | Tooling parses repository content if invoked. The current CI runs JS, SCSS, and package lint, with no separate Markdown lint job. An untrusted-input workflow would raise the priority. | `markdownlint-cli` 0.50.1 resolves newer parser versions in the parent-pin experiment. Published underlying fixes include `js-yaml` 5.4.1, `smol-toml` 1.9.0, and `katex` 0.18.2. Recheck remaining paths and compatibility separately. |

### Proposed dependency change sets

Three disposable copies resolved lockfiles with `npm install --package-lock-only --ignore-scripts --no-audit --no-fund`. No copy installed `node_modules` or executed a dependency lifecycle script. Each resulting audit exited 1 for residual findings. These results prove dependency resolution, with runtime and build verification still required after separate authorization.

| Option | Proposed `package.json` changes and resulting lockfile | Observed result and decision |
| --- | --- | --- |
| A. Upgrade direct tooling | Pin `@wordpress/env` 12.4.1 and `@wordpress/scripts` 38.0.1 in `devDependencies`, then resolve the lockfile. | 25 entries, five high. The previous Playground and dev-server versions remained allowed. Scripts 38 is a major toolchain change. This experiment provides no reason to adopt this pair as the high-severity fix. |
| B. Update the responsible parents | Scope `@wordpress/env → @wp-playground/cli` to 3.1.71 and `@wordpress/scripts → webpack-dev-server` to 6.4.1. The tested combined experiment also scoped `@wordpress/scripts → markdownlint-cli` to 0.50.1. Regenerate only `package-lock.json` with the authorized manifest. | 19 entries, zero high, 15 moderate, four low. The pulled-in WASM packages are 3.1.71 with `ws` 8.23.2. Broader changes touch Playground, dev-server, and lint dependencies. Consider only after testing those workflows. |
| C. Narrow `ws` override | Add the four parent-scoped overrides below and refresh `package-lock.json`. Original direct versions stay pinned. | **Recommended first.** 21 entries across 12 advisories, zero high, 18 moderate, three low. Resolution replaced the hoisted affected entry with four scoped 8.23.4 entries. No unchanged lock location changed version. The remaining CLI entry is moderate. |
| D. Explicit temporary acceptance | Keep the manifest and lockfile, use Docker and production builds, avoid shared hot reload and Playground, and re-audit before using an exposed service or building a release. | No dependency movement. Residual developer and CI exposure stays open. Use only with a documented owner decision and review before release. |
| E. Remove a workflow or dependency | No justified removal in this stage. `@wordpress/env` runs Docker QA and `@wordpress/scripts` builds and tests the plugin. Playground and the dev-server packages are transitive. | Replacing the toolchain to remove those packages would require separate scope and full compatibility verification. |

```json
{
  "overrides": {
    "@php-wasm/node": { "ws": "8.23.4" },
    "@php-wasm/xdebug-bridge": { "ws": "8.23.4" },
    "webpack-dev-server": { "ws": "8.23.4" },
    "webpack-dev-middleware": { "ws": "8.23.4" }
  }
}
```

Keep the patch in a separate commit. Verify Windows and Linux locked installs without approving the four scripts, run lint, unit, build and ZIP allowlist checks, and run source, installed-ZIP and WordPress/PHP floor checks before using the resulting artifact. If hot reload or Playground is in scope, add isolated start, stop, and browser smoke checks for those tools. Re-audit and compare `npm explain ws` and emitted assets. A rollback restores the pre-change manifest and lockfile together, then reinstates the trusted artifact. Review optimizer and parser changes separately after the high-path decision so any artifact changes are attributable.

### Host Composer and pending scripts

Host Composer is **2.8.9**, installed by ComposerSetup. `C:\ProgramData\ComposerSetup\bin\composer.bat` dispatches the adjacent `composer.phar`. Its ACL gives ordinary users read/execute and Administrators full control. Stage 5E recorded Packagist's warning that the executable was missing security fixes. The fresh package audit completed with zero package advisories and empty stderr. The earlier warning concerns the executable. PHP 8.4.10 is the separate host runtime.

Publisher advisories covering 2.8.9 include path escape during dependency resolution (`>=2.3.0, <2.10.2`), unsafe Perforce source handling (`>=2.3.0, <2.11.0`), and unsafe callable options from dependency metadata (`>=2.3.0, <2.11.2`). The linked fixes are 2.10.2, 2.11.0, and 2.11.2 respectively. The repository's Composer package audit cannot establish that the executable is current. [GHSA-499r-g7pc-vmp9](https://github.com/composer/composer/security/advisories/GHSA-499r-g7pc-vmp9) · [GHSA-c968-33g3-wh7p](https://github.com/composer/composer/security/advisories/GHSA-c968-33g3-wh7p) · [GHSA-w6hj-6587-3jh5](https://github.com/composer/composer/security/advisories/GHSA-w6hj-6587-3jh5)

Recommend **Composer 2.11.4** for this Windows host, after approval. In elevated PowerShell run `composer self-update 2.11.4`, then `composer --version`, `composer audit --format=json`, and `composer lint`. `composer self-update --rollback` is the rollback command. A per-user or disposable Composer 2.11.4 PHAR verified against the official SHA-256 is an alternative if global maintenance must wait. A global update changes the CLI for other projects, so keep repository dependencies intact and smoke their lint or install workflow as needed. CI configures its own Composer through `setup-php` and has no dependency on this host executable. [Composer download and checksums](https://getcomposer.org/download/) · [Composer self-update](https://getcomposer.org/doc/03-cli.md#self-update-selfupdate)

| Pending entry | Published lifecycle command | Reviewed behavior and disposition |
| --- | --- | --- |
| `core-js` 3.51.0 | `postinstall` → `node -e "try{require('./postinstall')}catch(e){}"` | Executes a local banner script that can update a local marker file. No extra download was identified. Keep pending. |
| `core-js-pure` 3.51.0 | Same postinstall command | Same local banner and marker behavior. Keep pending. |
| `fs-ext-extra-prebuilt` 2.2.17 | `install` → `node ./install.js` | Loads a packaged native binary and can remove other-platform binary copies inside the dependency. Falls back to `node-gyp rebuild`, which can fetch headers if absent. Keep pending and review native build exposure if a runner needs it. |
| `@parcel/watcher` 2.6.0 | `install` → `node scripts/build-from-source.js` | Spawns `node-gyp rebuild` when `npm_config_build_from_source=true`. It can execute native build tooling and fetch headers. Keep pending. |

Installed lockfile flags and package manifests confirmed the same four entries. The active project has no `allowScripts` list and the observed npm configuration reports `ignore-scripts=false`. Stage 5E verification and current lint work with the four entries unchanged. The approval-named listing was stopped by auto-review. I used read-only package and lock inspection to confirm the same entries. No approvals were needed or applied.

### Security disposition

| Finding | Disposition | Decision and existing control |
| --- | --- | --- |
| `ws`, WASM node/bridge, Playground tools and CLI high paths | REMEDIATION PROPOSED | Approve the four scoped overrides separately. Docker and ordinary production build paths avoid the identified listeners. Review before exposed hot reload, Playground use, or a release artifact build. |
| Moderate/low build and tool parser paths | ACCEPTANCE PROPOSED | Review the residual chains after the high patch. For a temporary deferral, use reviewed build inputs and the package allowlist. Reassess whenever an optimizer or parser changes, CI starts processing new untrusted inputs, or release preparation begins. |
| Reported npm packages in distributed JS and runtime dependencies | RESOLVED for this evidence scope | Rechecked the unchanged ZIP checksum and retained module inventory. No matching package was observed in the emitted JavaScript. Repeat after any tooling change. |
| Outdated Composer executable | REMEDIATION PROPOSED | Approve host maintenance or an isolated fixed PHAR. Avoid using the older host tool to resolve untrusted dependency inputs. |
| Four pending scripts | MITIGATED | Continue current pending policy. Reassess separately only if a verified build or platform actually requires one. |

No distributed dependency finding in this assessment blocks preparing the handover. Review the unresolved developer and CI paths before release preparation. This disposition grants no residual-risk acceptance and no release approval.

## Desktop accessibility

Brave 1.101.67 (Chromium 159.0.8154.113) on Windows 11 26H2 build 26300.10253 displayed **Zoom: 200%** in its own browser controls. The desktop captures were taken at that native zoom. The browser window was 1920 logical pixels wide before full-screen capture. Exact page and container CSS widths were not sampled during the desktop interaction. The Stage 5E 320 CSS pixel test stays separate.

| Actual 200% case | Render and keyboard result |
| --- | --- |
| Live Nexora featured, detailed | Full-width feature followed by two supporting cards. The cards showed readable metadata, titles, authored and automatic excerpts, and images, with no observed clipping, overlap, or horizontal scroll. `Shift+Tab` reached the third, second and first article in reverse. `Tab` moved forward again and `Enter` opened Creating Smarter Workflows. Visible outlines marked each inspected stop. |
| Isolated photo-bearing uniform, compact, RTL | Two columns with the last result aligned at the RTL start. Categories, titles, images, and links stayed readable. No clipping, overlap, or horizontal scroll was observed. Tab order was Building a More Resilient Business, Setting Meaningful Business Goals, then Developing a Growth Strategy. `Shift+Tab` returned to the second link and `Enter` opened its article. |

The private Brave window was closed. The temporary uniform comparison was created only on the QA site, moved to recoverable Trash, and the QA site was stopped. The approved live demo stayed unchanged. The supplementary Chromium check used real Gutenberg keyboard input on the QA page. It verified Category → Article count → Sort order, forward and reverse focus between Layout and Card details, and focus retention during and after a held refresh when Layout changed. The QA edit was unsaved. That check does not stand in for the owner's manual Inspector and assistive-technology session.

Windows Playwright WebKit 27.2 still skipped native links with both `Tab` and `Alt+Tab` in a plain HTML control. The Nexora cards exposed three native anchors with default tab indices and accepted programmatic focus. Brave native link traversal passed. No plugin-specific accessibility defect was demonstrated, so no runtime correction was needed. Native Safari remains untested. Narrator was present, but spoken announcements were not reliably available to this session. No screen-reader pass is claimed.

## Owner-assisted verification

| Check and starting state | Steps and expected result | Evidence and restore |
| --- | --- | --- |
| Frontend with Windows Narrator or an already installed NVDA, starting on `http://localhost:8916/insights/` in Brave or Edge | Start the reader. Navigate by headings, then read the articles in order. Confirm the page heading, Latest insights, each article heading and structure, visible Featured status, useful alt text, and one destination-specific Read article link per card. Activate a link with Enter and confirm the destination. | Report reader/version, browser/version, pass or fail, and the actual words for anything missing or repeated. Return to Insights, then close the private window or reset zoom with `Ctrl+0`. Turn off the reader if you started it. |
| Gutenberg keyboard and announcements, using an unsaved copy of the live block on a disposable draft | Open the draft, select Featured Content Grid, and open the Block Inspector. Walk Category, Article count, Sort order, Featured selection, Layout, and Card details with Tab and Shift+Tab. Change a setting using the keyboard. Focus should stay on that control. Listen for loading and completion. Choose the demo's empty Uncategorized term to check the empty state. For a retry, temporarily use the browser's DevTools request blocking for the Featured Content Grid Core preview endpoint, change a setting, listen for the error, unblock the endpoint, then activate Retry preview. | Record the sequence, spoken status messages, unexpected repetition, missing labels, and any focus loss. Preview article labels should be noninteractive and candidate metadata should remain silent. Disable request blocking, discard the draft edits, and close the test window. |
| Optional desktop repeat on a different physical viewport | In the browser menu set actual Zoom to 200% on the live page. To repeat uniform compact, use an isolated copy or a disposable duplicate with Layout set to Uniform grid and Card details set to Compact. Scroll through the whole section and activate a card link. | Note the zoom value, browser and viewport or window size, and whether content clips, overlaps, or scrolls horizontally. An engineering screenshot is useful for failures. Reset zoom and discard the duplicate. |

## Remote CI readiness

`.github/workflows/verify.yml` is structurally ready to run the existing quality, matrix, and package checks when a pull request is separately authorized. Its triggers are pull requests and pushes to `main`. A feature-branch push alone would not start this workflow. The workflow has `contents: read`, uses npm caching with Node 24.18.0, runs `npm ci --ignore-scripts`, and uses `setup-php@v2` for PHP 8.3 and Composer in the quality job. The npm version is supplied by the Node setup and Composer is not pinned in the workflow. The six Docker rows cover WordPress 6.8, 6.8.13 and 7.1.5 with PHP 8.3–8.5 and a classic-theme row. Chromium is the remote engine. The package job depends on quality and the matrix, activates the ZIP, runs both PHP fixtures and the original browser smoke, and uploads an Actions artifact. There is no release workflow in the repository. No run was triggered.

| Proposed change, only after approval | Reason and expected result |
| --- | --- |
| In `verify.yml`, pin `actions/checkout`, `actions/setup-node`, `actions/upload-artifact`, and `shivammathur/setup-php` to reviewed full commit SHAs. Set checkout `persist-credentials: false` where jobs only read. | Reduce mutable-reference and retained-token exposure. Retain the current read-only permission and verify the same six rows, package install, and artifact upload. [GitHub Actions hardening](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions) |
| In the quality job, log `node --version`, `npm --version`, and `composer --version`. Consider an explicit Composer 2.11.4 pin after validating the approved setup-php revision. | Make the remote executable and npm policy independently verifiable. Confirm PHP tooling and lint. The local host Composer version does not determine the runner's installed tool. [setup-php](https://github.com/shivammathur/setup-php#tools) |
| In the package job, include the Featured Content Grid save/reopen and visual workflows in the installed-ZIP browser filter. Consider audit reporting as a separate review job. | The current remote ZIP job covers Featured Content Grid in PHP but its browser filter only selects the original-block smoke. The added filter would run the three locally verified package workflows. Audit review should distinguish emitted runtime assets from build and test dependencies. |

Do not treat unreviewed PR artifacts as release artifacts. Validate Linux install behavior before specifying `--ignore-scripts` or a different npm policy in CI. The current CI config and matrix are preserved.

## Scope, evidence and acceptance

No product changes were needed. `npm.cmd run lint` and `composer lint` exited 0 in the locked toolchain. The live smoke checks returned the approved three articles. The archive remains 37 files and 49,073 bytes, built from `ff2c0ae`, with SHA-256 `ed719c100540ce1f76d8a310c64de64006967e13a537a5fea1e4ef998d0cccb4`. The ZIP inspection confirmed four manifest block names, source-matching metadata and render templates, and the allowlisted runtime files. Stage 5E backward-compatibility evidence remains applicable because source, dependencies, and generated package are unchanged.

| Command | Environment and result |
| --- | --- |
| `npm audit --json`, `npm audit --omit=dev --json`, `composer audit --format=json` | Locked snapshot. Exit 1, 0, and 0 respectively. |
| `npm ls ws --all --json`, `npm explain ws --json` | Locked snapshot. Exit 0. Outputs contain the dependency paths for the affected and fixed copies. |
| `npm install --package-lock-only --ignore-scripts --no-audit --no-fund` | Each of three disposable copies. Exit 0. Each candidate audit exited 1 for residual findings. |
| `npm.cmd run lint`, `composer lint` | Locked Windows toolchain. Exit 0 for JS, SCSS, package-manifest, and PHP checks. |
| `node stage-5d-demo-smoke.cjs default` and `wp eval-file docs/portfolio/project-16/setup-nexora-insights.php status` via the live demo config | Exit 0. Three cards, with identical before/after status snapshots. |
| `node stage-5f1-focus.cjs <evidence>/editor-webkit-focus.json` and `node stage-5e-native-link-focus.cjs` | Exit 0. One Gutenberg focus workflow, one live WebKit programmatic focus check, and a two-engine plain-HTML control. |
| `node stage-5e-zip-inspect.cjs <evidence>/zip-integrity.json` | Exit 0. 37 entries and four blocks verified. |

## Owner decisions before release preparation

1. Approve the four `ws` overrides, lockfile regeneration and regression only, or explicitly defer under the controls in Option D. Exposed development services remain the material deferral risk.
2. Approve `composer self-update 2.11.4` and CLI verification on this Windows host, or approve an isolated verified PHAR. Deferral leaves the shared 2.8.9 executable behind published fixes for dependency and archive processing.
3. Decide whether to authorize CI hardening and expanded installed-package coverage in `.github/workflows/verify.yml`. If deferred, the mutable action references and smaller ZIP browser filter remain. A later push, pull request, and remote execution need their own authorization.
4. Confirm the manual Narrator or NVDA and Gutenberg checks from the checklist, or carry them forward explicitly. Until observed, spoken behavior and manual Inspector accessibility remain unverified. Keep all four install scripts pending unless separate platform evidence establishes a need.

Ignored evidence is under `.local-tools/stage-5f1/`, including the audit and resolution JSON, native-link control, Inspector focus report, live state snapshots, and ZIP integrity record. The genuine desktop captures are under `nexora-stage-5f1` in the workspace visualization directory. They are engineering evidence. AC18 remains PARTIAL after recording the new zoom and keyboard checks, and AC24 remains PARTIAL until Stage 8. No functional criterion was added for a security decision.
