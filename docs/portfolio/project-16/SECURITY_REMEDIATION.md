# Project 16 security remediation

## Stage 7 WebSocket follow-up

The owner declined the four high-severity publisher advisory risks. Two
additional overrides pin `ws@8.23.4` under `puppeteer-core@26.0.0` and
`ws@7.5.16` under `webpack-bundle-analyzer@4.10.2`. Puppeteer is reached
through `@wordpress/scripts → @wordpress/e2e-test-utils-playwright → lighthouse`.
All four existing overrides remain in place. npm coalesced five edges onto
`8.23.4`, while the analyzer resolves its own `7.5.16`. The lockfile
comparison found no changes to unrelated dependencies.

On 2026-12-22, a clean disposable install with Node 24.18.0, npm 11.16.0
and `npm ci --ignore-scripts` resolved all six edges. The recorded
`npm ls ws --all` exit code was **0**. The installed tree resolved
`@php-wasm/node`, `@php-wasm/xdebug-bridge`, `webpack-dev-server`,
`webpack-dev-middleware`, and `puppeteer-core` to `ws@8.23.4`, and
`webpack-bundle-analyzer` to `ws@7.5.16`. Publisher and registry checks confirmed the two
installed versions cover the four high advisories listed below. The fresh
full npm audit still showed 20 affected development entries across 11
advisories (17 moderate, 3 low, exit 1). The production audit returned zero
findings (exit 0).

## Stage 7 release reassessment

On 2026-12-22, npm 11.16.0 under Node 24.18.0 reported 20 affected package
entries across 11 distinct advisories (17 moderate, 3 low) with exit 1.
The production-only npm audit reported zero with exit 0. Composer 2.11.4
reported zero advisories and zero abandoned packages for the lock with exit 0.
GHSA-c6wh-w8c3-cv3g was present in Stage 5F.1R and absent from the current npm
output. Resolved dependency versions did not change.

At the initial reassessment, the four scoped `ws@8.23.4` overrides covered
the PHP WASM node and Xdebug bridge packages and webpack's dev server and
middleware. The two affected copies were `ws@8.23.1` under Puppeteer and
`ws@7.5.14` under webpack-bundle-analyzer. All four external advisories
below covered those copies, even though npm reported no high-severity entries.
The verification uses Docker and the ordinary production packaging commands.

| Advisory | Severity | Fixed versions on the remaining branches |
| --- | --- | --- |
| [GHSA-w7p6-25gg-jppr](https://github.com/websockets/ws/security/advisories/GHSA-w7p6-25gg-jppr) | High | 8.23.2 and 7.5.15 |
| [GHSA-rx28-c24h-x234](https://github.com/websockets/ws/security/advisories/GHSA-rx28-c24h-x234) | High | 8.23.2 and 7.5.15 |
| [GHSA-8862-65x6-997w](https://github.com/websockets/ws/security/advisories/GHSA-8862-65x6-997w) | High | 8.23.4 and 7.5.16 |
| [GHSA-25qv-j4h4-x525](https://github.com/websockets/ws/security/advisories/GHSA-25qv-j4h4-x525) | High | 8.23.4 and 7.5.16 |

| Remaining audit findings | Locked path and exposure | Candidate remediation for separately authorized evaluation |
| --- | --- | --- |
| GHSA-2xp8-p559-r942, GHSA-4x64-245j-54h4, GHSA-9j36-46c5-8qff (moderate) | `@wordpress/scripts → cssnano/SVGR → postcss-svgo/svgo → css-select/css-what`. Relevant when the build processes contributed CSS or SVG. | Use compatible optimizer parents that resolve `css-what` 8.1.0 or later. Compare emitted CSS and ZIP contents. |
| GHSA-4mjr-xmp4-gh2g, GHSA-6pq8-jhm2-2vcw (moderate) | `@wordpress/env → Playground CLI → express → qs`. Optional HTTP tooling. | Compatible Express path to `qs` 6.16.1 or later. |
| GHSA-3g3m-2fjr-6pw4, GHSA-c859-jr93-m5j4, GHSA-g3hv-75wg-m249 (moderate) | `wp-env → rimraf → glob/minimatch` and `wp-scripts → markdownlint-cli → minimatch`. Development and CI file traversal. | Update compatible parents to `glob` 13.0.7 or later and `minimatch` 11.0.8 or later. |
| GHSA-r3ph-w7gj-g6xm, GHSA-r4xh-jqrq-34v2 (moderate), GHSA-238p-pmpm-9mq7 (low) | `wp-scripts → markdownlint-cli` and its Markdown parser chain. Relevant when that tooling processes Markdown or its configuration. | Compatible parents with `js-yaml` 5.4.1+, `smol-toml` 1.9.0+, and `katex` 0.18.2+. |

All three hosted jobs use `npm ci --ignore-scripts`. Continue using Docker,
limit optional Playground and hot reload to trusted interfaces, avoid the
affected Lighthouse/Puppeteer and analyzer paths, build from reviewed inputs,
and reinspect emitted files after tooling changes. Builds on pull requests
still process contributed sources. Use the reviewed release commit and its
verified artifact for publication.

**Owner decision for v0.2.0.** The owner approved the completed WebSocket
remediation and explicitly accepted the remaining 17 moderate and 3 low
development dependency findings for v0.2.0 under the exposure controls
above. This decision covers the assessed dependency set for this version.
Reassess if the dependency set, tooling, inputs, or exposure changes.

## Stage 5F.1R record

Stage 5F.2 verified global Composer 2.11.4 and recorded the owner's conditional acceptance of the assessed moderate and low advisories and the four separately identified publisher advisories. The record below describes the Stage 5F.1R status at that time. [Current security disposition](IMPLEMENTATION_HANDOVER.md#security-disposition-and-ci) · [Composer verification](IMPLEMENTATION_HANDOVER.md#stage-5f2-verification)

The owner authorized four scoped npm overrides, host Composer maintenance, and
three local verification workflow changes. Runtime files are frozen at
`ff2c0ae1267e14559dac94381c5e7b315584f833`. Work began on
`feature/featured-content-grid` at `2ce7f235ab032e8749bcfc7caa54ad5b3aac72f2`.
The retained Stage 5E and Stage 5F.1 records provide the historical evidence.

## npm dependency resolution

On December 20, 2026, Node 24.18.0 and npm 11.16.0 resolved the four exact
`ws` overrides in `package.json` using
`npm install --package-lock-only --ignore-scripts --no-audit --no-fund`.
The registry's integrity for 8.23.4 agrees with each new lock entry.
[npm registry metadata](https://registry.npmjs.org/ws/8.23.4) ·
[ws 8.23.4 release](https://github.com/websockets/ws/releases/tag/8.23.4)

| Consumer | Locked parent | Resolved dependency |
| --- | --- | --- |
| `@php-wasm/node` | 3.1.68 via `@wordpress/env → @wp-playground/cli` | `ws@8.23.4` |
| `@php-wasm/xdebug-bridge` | 3.1.68 via the same CLI | `ws@8.23.4` |
| `webpack-dev-server` | 6.1.0 via `@wordpress/scripts` | `ws@8.23.4` |
| `webpack-dev-middleware` | 8.6.3 via the same dev server | Optional `ws@8.23.4` |

The lockfile removed hoisted `ws@8.21.0` and added these four scoped
entries. Every other lock entry and every direct dependency specification
is identical. `npm ls ws --all` and `npm explain ws` passed before the change
and in the clean Windows installation after it. The original advisory,
first fixed in 8.23.0 and backported to 7.5.14, is outside every remaining
locked `ws` version. [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr)

| npm findings | Before | After |
| --- | ---: | ---: |
| Affected package entries | 25 | 21 |
| Distinct advisories | 13 | 12 |
| Critical / high / moderate / low | 0 / 5 / 17 / 3 | 0 / 0 / 18 / 3 |
| Production-only entries | 0 | 0 |

Both development `npm audit --json` runs exited 1. Both
`npm audit --omit=dev --json` runs exited 0. The previously high
`@wp-playground/cli` entry remains moderate through its Express dependency,
explaining the rise in moderate entries. The remaining 12 npm advisory IDs
are the same previously assessed moderate and low IDs. The
[Stage 5E advisory table](SECURITY_ASSESSMENT.md) retains their ranges.

### Upstream findings outside the authorized paths

The publisher independently lists four high-severity December 9 and 18
advisories covering the unchanged `ws@8.23.1` under `puppeteer-core@26.0.0`
and `ws@7.5.14` under `webpack-bundle-analyzer@4.10.2`. These IDs were absent
from both npm audit responses at the time of this check. All four scoped
8.23.4 copies are outside the affected ranges. The December 9 fixes are
8.23.2 and 7.5.15. The December 18 fixes are 8.23.4 and 7.5.16.
[GHSA-w7p6-25gg-jppr](https://github.com/websockets/ws/security/advisories/GHSA-w7p6-25gg-jppr) ·
[GHSA-rx28-c24h-x234](https://github.com/websockets/ws/security/advisories/GHSA-rx28-c24h-x234) ·
[GHSA-8862-65x6-997w](https://github.com/websockets/ws/security/advisories/GHSA-8862-65x6-997w) ·
[GHSA-25qv-j4h4-x525](https://github.com/websockets/ws/security/advisories/GHSA-25qv-j4h4-x525)

The affected paths can impair availability when connected to an untrusted
WebSocket peer. Puppeteer comes through Lighthouse in
`@wordpress/e2e-test-utils-playwright`. The project's Playwright tests do
not invoke Lighthouse. The analyzer is activated only by
`WP_BUNDLE_ANALYZER`, which is unset in this build pipeline. Neither service
was started. The release package and emitted module inventory contain neither
path. Both locked copies remain outside the approved four-parent change and
require a separate owner decision before release. Keep Lighthouse connections
and the analyzer out of shared or untrusted environments pending that decision.

The owner's temporary acceptance covers the assessed moderate and low findings
in the optional Playground/Express stack, CSS/SVG optimizer chain, build
filesystem tooling, and Markdown/format parsers. Keep WordPress tests
Docker-backed, keep Playground and hot reload away from untrusted networks,
build from reviewed inputs, and recheck emitted JS and ZIP contents.
Reassess at Stage 7 or sooner if tooling, workflow, inputs, or exposure change.
New findings and severity increases require separate assessment.

## Clean installs and script policy

Windows 11 Home build 26300 ran `npm ci` in a disposable copy with
`PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`, using Node 24.18.0 and npm 11.16.0.
The command exited 0, adding 1,675 packages. npm reported four pending,
unapproved lifecycle scripts. These warnings do not establish whether the
scripts executed. Neither the npm policy nor the four package versions changed.

| Pending entry | Locked version |
| --- | --- |
| `@parcel/watcher` | 2.6.0 |
| `core-js` | 3.51.0 |
| `core-js-pure` | 3.51.0 |
| `fs-ext-extra-prebuilt` | 2.2.17 |

The lock also records the optional macOS-only `fsevents@2.3.3` script.
It was outside the Windows and Linux platform installs.

The local Linux container was Debian 12.15 x86-64 on Docker Desktop WSL2
using official `node:24.18.0-bookworm-slim`, digest
`sha256:6f7b03f7c2c8e2e784dcf9295400527b9b1270fd37b7e9a7285cf83b6951452d`.
Node 24.18.0 and npm 11.16.0 installed 1,674 packages with
`npm ci --ignore-scripts`. The automatic execution review rejected the
default Linux invocation because it assessed a risk of running pending
scripts. The explicit flag blocked every lifecycle script in that container.
This verifies Linux resolution and build with scripts disabled. Stage 6C
applies `npm ci --ignore-scripts` to all three hosted jobs. Hosted execution
remains pending for Stage 7.

Windows and Linux lint, 65 unit tests, and production builds passed. The first
copies inherited some Windows CRLF line endings. JavaScript formatter and
PHP coding-standard checks flagged those copies. Restoring the committed LF
representation in the disposable copies resolved these violations, with no
tracked formatting changes.

## Host Composer

ComposerSetup installed `C:\ProgramData\ComposerSetup\bin\composer.bat`
and its adjacent `composer.phar`. The host reported Composer 2.8.9 with
PHP 8.4.10. Ordinary Windows users have read and execute access to the PHAR.
The session is outside the Administrators role. Global maintenance awaits
the owner's normal Windows elevation prompt and
`composer self-update 2.11.4`. Post-update verification requires checking
the intended path, binary version, `composer audit --format=json`, and
`composer lint`. The rollback command is `composer self-update --rollback`.

The publisher lists 2.11.4 as stable and compatible with the host PHP.
Its signed release tag and published PHAR SHA-256
`564e8ef1c09f08d3e3244b652e61379ee5153a8ea014debce0490ac9f81ec8de`
establish the target's provenance. It includes the published fixes in
2.10.2, 2.11.0, 2.11.2, and 2.11.3. No applicable unresolved Composer
executable advisory for 2.11.4 was identified in the publisher's record.
The pre-update package audit exited 0 with zero package advisories, and
`composer lint` exited 0 on the LF snapshot. The Composer manifest, lock,
PHP packages and host PHP were unchanged.
[Official downloads](https://getcomposer.org/download/) ·
[Signed release](https://github.com/composer/composer/releases/tag/2.11.4) ·
[Publisher advisories](https://github.com/composer/composer/security/advisories) ·
[Self-update and rollback](https://getcomposer.org/doc/03-cli.md#self-update-selfupdate)

## Verification workflow

The upstream major tags resolved to these exact commits via
`git ls-remote --tags`. The `setup-php` annotated major tag was peeled.
These pins retain the releases selected by the previous major aliases.

| Action | Previous | Commit | Upstream release |
| --- | --- | --- | --- |
| `actions/checkout` | `v4` | `11d5960a326750d5838078e36cf38b85af677262` | [v4.4.0](https://github.com/actions/checkout/releases/tag/v4.4.0) |
| `actions/setup-node` | `v4` | `49933ea5288caeca8642d1e84afbd3f7d6820020` | [v4.4.0](https://github.com/actions/setup-node/releases/tag/v4.4.0) |
| `shivammathur/setup-php` | `v2` | `c91f2a269170e088f7ac26baf75b2ed61772ce8a` | [2.41.0](https://github.com/shivammathur/setup-php/releases/tag/2.41.0) |
| `actions/upload-artifact` | `v4` | `ea165f8d65b6e75b540449e92b4886f43607fa02` | [v4.6.2](https://github.com/actions/upload-artifact/releases/tag/v4.6.2) |

The quality job reports runner OS, Node, npm, PHP and Composer. The Docker
jobs report runner OS, Node, npm, Docker, Compose, Playwright, the launched
Chromium version, and WP-CLI versions of WordPress Core and PHP from the
actual containers. Existing YAML parsing and Git Bash syntax checks passed.
A structural comparison verified all 10 Action uses, the six-profile matrix,
job dependencies, permissions, triggers, cache, installs and artifacts. The
workflow still triggers on pull requests and pushes to main. Remote CI is
pending separate authorization.

The package job selects
`native blocks insert|featured grid editor saves|featured grid visual layout`.
Playwright `--list` found exactly three tests in three files. The package
environment starts with an empty `plugins` array and mounts only the archive
directory and fixtures. WP-CLI installs and activates the ZIP inside the site.
Fresh editor runs exposed two Core dialog races. The original smoke now
dismisses the late Welcome Guide. Featured Content Grid registers the
existing starter-pattern handler before the first inserter assertion so it
can close the dialog at either point. Block assertions and product runtime
remain intact.

## Verification ZIP and distributed exposure

`.local-tools/stage-5f1r/custom-gutenberg-blocks-0.1.0.zip` contains 37
runtime files, is 49,073 bytes, and has SHA-256
`8102aad158db48bb710f5292f3641fc37d986ef42de179819f70b2d21abe1637`.
The archive passed CRC verification. Its 37 paths and all member bytes
matched the retained Stage 5E ZIP. Archive entry timestamps account for
the archive-level checksum difference. The old ZIP remains intact.

The package preserves all four block definitions and the nine-attribute
schema, four editor scripts and dependency manifests, PHP renderers and
helpers, shared and editor CSS including RTL assets, and the translation
catalog. Its allowlist excludes development tools, node_modules, temporary
evidence, and development configuration. The production webpack stats
inventory was checked for every npm-affected package and the separately
affected WebSocket paths. No affected dependency code appeared in the emitted
module inventory or archive. Build-time CSS optimizer and filesystem-tool
exposure remains subject to reviewed inputs. The inventory does not establish
the security of a WordPress host, local tooling run with other options, or
future toolchain versions.

## Local regression record

| WordPress | PHP observed | Source environment | PHP results |
| --- | --- | --- | --- |
| 6.8 | 8.3.38 | Floor | Original fixture and 140 Featured Content Grid assertions passed |
| 6.8.13 | 8.3.38 | Patch | Both passed, including 140 featured assertions |
| 6.8.13 | 8.4.29 | Twenty Twenty-One 2.9 | Both passed, including 140 featured assertions |
| 7.1.5 | 8.3.38 | PHP 8.3 profile | Both passed, including 140 featured assertions |
| 7.1.5 | 8.4.29 | PHP 8.4 profile | Both passed, including 140 featured assertions |
| 7.1.5 | 8.5.14 | PHP 8.5 profile | Both passed, including 140 featured assertions |
| 6.8 | 8.3.38 | Separate ZIP installation | Both passed, including 140 featured assertions |

`npm run wp-env -- start --config=<profile>` and the corresponding `stop`
commands exercised the normal Docker path. The source PHP invocations used
`npm run wp-env -- run cli --config=<profile> --env-cwd=wp-content/plugins/custom-gutenberg-blocks wp eval-file tests/integration/<fixture>.php`.
The installed ZIP used `wp eval-file /var/www/html/release-tests/<fixture>.php`.
Both fixtures exited 0 in each environment. Playground, hot reload, and the
bundle analyzer were outside the exercised repository workflows.

Windows `npm run lint`, `npm run test:unit`, `composer lint`, `php -l`
on 15 entry, runtime, built and fixture files, `npm run build` and
`npm run package` exited 0 in the LF snapshot. The floor
`wp i18n make-pot . check-strings.pot --include=includes,src --skip-audit`
exited 0. The installed plugin registered translation paths and the
`custom-gutenberg-blocks` domain for all four editor scripts. The new
package installed and activated and all three selected Chromium tests passed.

The browser environment used Playwright 1.65.2 with Chromium 159.0.8154.6,
Firefox 159.0 and WebKit 27.2. The WordPress 6.8 and PHP 8.3.38 source suite
used `npm run test:e2e -- --browser=chromium` and passed all nine tests.
Focused Firefox and WebKit runs each passed two tests using the same
command with the respective browser and
`--grep 'featured grid editor saves|featured grid visual layout'`.
The installed-package run used the exact three-test filter documented
above. Output and traces were stored in the ignored evidence directory.

Project 15 was recreated from the unchanged port-independent fixtures on an
independent WordPress 7.1.5 and PHP 8.3.38 site with the new ZIP. The actual
editor validated both saved CTAs and public checks confirmed both links,
placements and colors. The original Project 15 database and tracked files
were unchanged. On the reproduced site the Stage 5E legacy serialization
fixture opened with all three original blocks valid and rendered publicly.
Its stored SHA-256 `7d32ee26736f6fd530ccdee343b68e8a7f6bf08a168789376c23284247dec1b2`
and modification time matched before and after the editor check.

The [live Nexora demonstration](http://localhost:8916/insights/) matched the
accepted read-only assessment snapshot. Page 31's content SHA-256 remained
`356c1e17d7524132c3956343e88f8a610a03c39c81e1b54c35027fc2e265b29f`,
with GMT modification time `2026-12-20 13:52:43`. Seven published demo
articles, three populated categories, and the draft update remained intact.
The approved three articles rendered in the same order. The live check used
read-only commands.

On a separate marked source site the Nexora fixture passed repeated apply,
publication of the draft update, restoration of the original selection,
cleanup and reapply. The unrelated page, post, attachment, category, option
and custom CSS retained their combined sentinel SHA-256
`ebb05410469ef2f66d2329204e6a1e25082ef17ac731c9f4bb5b958e9315f254`
through those actions. Reapply reopened the public page with the original
three articles.

Stage 5F.1 established actual native 200% zoom, frontend focus and navigation
coverage. Practical screen-reader work for the frontend and editor, plus the
manual Inspector check, remain owner-assisted. Windows Playwright WebKit's
sequential link focus limitation remains recorded. Native Safari remains
untested. The acceptance matrix remains 22 PASS, two PARTIAL and zero FAIL.
AC18 remains partial for accessibility and AC24 is assigned to Stage 8.

Raw audits, actual dependency paths, test outputs, traces, module inventory,
ZIP comparison, and demonstration checks are under the ignored
`.local-tools/stage-5f1r/` directory.

## Readiness conditions

**READY WITH CONDITIONS.**

The original advisory is remediated on the approved paths. Host Composer
maintenance requires Windows administrator interaction. The newer findings
in the two unrelated development paths require a separate release-readiness
decision. A hosted Actions run and the owner-assisted accessibility checks
remain pending. Stage 7 must reevaluate the temporary moderate and low
advisory deferral under the stated controls.
