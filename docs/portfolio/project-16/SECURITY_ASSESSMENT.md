# Stage 5E security assessment

For current audit results and the temporary acceptance through Stage 7 reassessment, see the [security handover](IMPLEMENTATION_HANDOVER.md#security-disposition-and-ci).

The [Stage 5F.1R remediation record](SECURITY_REMEDIATION.md) records the
applied overrides, updated audit and package inspection, and residual tooling
findings.

See the [Stage 5F.1 outstanding conditions](OUTSTANDING_CONDITIONS.md) for the updated audit, tested remediation proposals, Composer executable assessment, and remaining owner decisions.

The December 20, 2026 audit of the locked npm tree reported 25 affected package entries, including 5 high, 17 moderate, and 3 low. `npm audit --json` exited 1. `npm audit --omit=dev --json` and `composer audit --format=json` both exited 0 with zero reported advisories. Packagist separately warned that the host Composer 2.8.9 executable is behind its security fixes. Advisory data can change between runs. [npm audit documentation](https://docs.npmjs.com/cli/v11/commands/npm-audit/)

## Exposure and disposition

- The allowlisted verification ZIP contains the plugin's PHP, editor entry points, built CSS, metadata, translations, and project notices. Webpack's emitted JavaScript module inventory contains no package from this advisory list. There are no production npm dependencies in the lockfile. WordPress supplies the editor externals at runtime. These checks cover plugin assets, so they do not assess WordPress, hosting, or browser security.
- The high-severity `ws` entry has development-server and tool-runner paths. Its GitHub advisory identifies `8.23.0` as the patched 8.x version. Keep development services on trusted interfaces and review the underlying package resolution before approving use in shared infrastructure. [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr)
- The high-severity Playground entries are propagated through the locked WordPress environment tool. Stage 5E used Docker-backed wp-env. Playground execution or a change to the CI runtime requires a separate exposure review. The Express and `qs` entries affect the Playground/server dependency chain.
- The SVG optimizer and CSS minification entries affect build-time processing. The Markdown and YAML/TOML parser chains affect tooling or checks that parse repository input. Filesystem traversal packages affect build/package operations. These paths can matter when a build or CI job handles untrusted contributions, even though their code does not ship. The npm root-version suggestions include major downgrades that could remove required tooling behavior. Test compatible upstream fixes and rerun the WordPress matrix before changing the lockfile.
- Four install scripts remain pending. `core-js` and `core-js-pure` declare postinstall scripts. `fs-ext-extra-prebuilt` declares an install script for its native module. `@parcel/watcher` declares a source-build fallback. Each runs code on the install host if approved. `npm approve-scripts --allow-scripts-pending --json` listed them without approving them. No dependency or lockfile changed.

No distributed dependency exposure was identified by these checks. Review the high-severity development and CI findings before release preparation. Keep remediation and any script approvals separate from this Stage 5E change.

## Runtime boundaries verified

- The minimum-version PHP fixture checks strict normalization, deterministic ordering, post eligibility, query limits, output escaping, invalid links, and the Core REST permission boundary. Multiple instances use separate bounded content queries and preserve the main query and global post.
- The excerpt fixture verifies that static extraction can omit unsupported content while skipping rendering, content callbacks, shortcode callbacks, and outbound HTTP. The limit is measured in Unicode code points. A grapheme built from several code points can still be split at the limit.
- Public cards keep editor-only metadata out of the frontend. The browser suite verifies invalid preview responses, stale results, atomic candidate updates, and normal editor recovery.

## Locked advisory entries

The affected ranges come from the audit response. A parent row can aggregate a child advisory. The suggested root resolution is npm's report, and may be a major downgrade. The published fixes for the underlying advisories follow the package table.

| Package | Severity and relationship | Installed version and representative locked path | Affected range | Advisory | npm resolution |
| --- | --- | --- | --- | --- | --- |
| `@php-wasm/node` | high, transitive | 3.1.68 via @wordpress/env → @wp-playground/cli → @php-wasm/node | `0.1.18 - 3.1.68` | Propagated via ws | `@wordpress/env 10.13.0` |
| `@php-wasm/xdebug-bridge` | high, transitive | 3.1.68 via @wordpress/env → @wp-playground/cli → @php-wasm/xdebug-bridge | `2.0.2 - 3.1.68` | Propagated via ws | `@wordpress/env 10.13.0` |
| `@wordpress/env` | moderate, direct | 12.3.0 via @wordpress/env | `>=10.13.1-next.a9f418477.0` | Propagated via @wp-playground/cli, rimraf | `@wordpress/env 10.13.0` |
| `@wordpress/scripts` | moderate, direct | 37.3.0 via @wordpress/scripts | `>=20.0.0` | Propagated via markdownlint-cli, npm-packlist | `@wordpress/scripts 35.0.0` |
| `@wp-playground/cli` | high, transitive | 3.1.68 via @wordpress/env → @wp-playground/cli | `*` | Propagated via @php-wasm/node, @php-wasm/xdebug-bridge, @wp-playground/tools, express | `@wordpress/env 10.13.0` |
| `@wp-playground/tools` | high, transitive | 3.1.68 via @wordpress/env → @wp-playground/cli → @wp-playground/tools | `3.1.56 - 3.1.68` | Propagated via @php-wasm/node | `@wordpress/env 10.13.0` |
| `css-select` | moderate, transitive | 5.2.2 via @wordpress/scripts → @svgr/webpack → @svgr/plugin-svgo → svgo → css-select | `2.1.0 - 6.0.0` | Propagated via css-what | Within current root range |
| `css-what` | moderate, transitive | 6.2.2 via @wordpress/scripts → @svgr/webpack → @svgr/plugin-svgo → svgo → css-what | `2.0.0 - 8.0.0` | [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4) moderate `>=3.0.0 <8.1.0`<br>[GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942) moderate `>=2.0.0 <8.1.0`<br>[GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff) moderate `>=3.0.0 <8.1.0` | Within current root range |
| `cssnano` | moderate, transitive | 6.1.2 via @wordpress/scripts → cssnano | `4.0.0-nightly.2020.1.9 - 4.0.0-rc.2 &#124;&#124; 6.0.2 - 8.0.10` | Propagated via cssnano-preset-default | Within current root range |
| `cssnano-preset-default` | moderate, transitive | 6.1.2 via @wordpress/scripts → cssnano → cssnano-preset-default | `<=4.0.0-rc.2 &#124;&#124; 6.0.2 - 9.7.0` | Propagated via postcss-svgo | Within current root range |
| `express` | moderate, transitive | 4.22.2 via @wordpress/env → @wp-playground/cli → express | `4.10.0 - 4.22.2 &#124;&#124; 5.0.0-alpha.1 - 5.0.1` | Propagated via qs | `@wordpress/env 10.13.0` |
| `glob` | moderate, transitive | 7.2.3 via @wordpress/scripts → npm-packlist → glob<br>10.5.0 via @wordpress/env → rimraf → glob | `<=14.0.5` | [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) moderate `>=9.0.0 <13.0.7`<br>[GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) moderate `<=14.0.5`<br>Propagated via minimatch | `@wordpress/env 10.13.0` |
| `js-yaml` | moderate, transitive | 5.2.3 via @wordpress/scripts → markdownlint-cli → js-yaml | `5.0.0 - 5.4.0` | [GHSA-r3ph-w7gj-g6xm](https://github.com/advisories/GHSA-r3ph-w7gj-g6xm) moderate `>=5.0.0 <=5.4.0` | `@wordpress/scripts 35.0.0` |
| `katex` | low, transitive | 0.16.47 via @wordpress/scripts → markdownlint-cli → markdownlint → micromark-extension-math → katex | `0.11.0 - 0.18.1` | [GHSA-238p-pmpm-9mq7](https://github.com/advisories/GHSA-238p-pmpm-9mq7) low `>=0.11.0 <0.18.2` | `@wordpress/scripts 35.0.0` |
| `markdownlint` | low, transitive | 0.41.1 via @wordpress/scripts → markdownlint-cli → markdownlint | `>=0.37.0` | Propagated via micromark-extension-math | `@wordpress/scripts 35.0.0` |
| `markdownlint-cli` | moderate, transitive | 0.49.1 via @wordpress/scripts → markdownlint-cli | `>=0.34.0` | Propagated via js-yaml, markdownlint, minimatch, smol-toml | `@wordpress/scripts 35.0.0` |
| `micromark-extension-math` | low, transitive | 3.1.0 via @wordpress/scripts → markdownlint-cli → markdownlint → micromark-extension-math | `*` | Propagated via katex | `@wordpress/scripts 35.0.0` |
| `minimatch` | moderate, transitive | 10.2.6 via @wordpress/scripts → markdownlint-cli → minimatch<br>9.0.9 via @wordpress/env → rimraf → glob → minimatch | `7.0.0 - 11.0.7` | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) moderate `>=7.0.0 <11.0.1`<br>[GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) moderate `>=7.4.0 <=11.0.7` | `@wordpress/scripts 35.0.0` |
| `npm-packlist` | moderate, transitive | 3.0.0 via @wordpress/scripts → npm-packlist | `2.0.1 - 5.1.3 &#124;&#124; 11.0.0 - 11.3.0` | Propagated via glob | `@wordpress/scripts 35.0.0` |
| `postcss-svgo` | moderate, transitive | 6.0.3 via @wordpress/scripts → cssnano → cssnano-preset-default → postcss-svgo | `>=6.0.1` | Propagated via svgo | Within current root range |
| `qs` | moderate, transitive | 6.15.4 via @wordpress/env → @wp-playground/cli → express → qs | `2.2.5 - 6.16.0` | [GHSA-4mjr-xmp4-gh2g](https://github.com/advisories/GHSA-4mjr-xmp4-gh2g) moderate `>=2.2.5 <6.16.0`<br>[GHSA-6pq8-jhm2-2vcw](https://github.com/advisories/GHSA-6pq8-jhm2-2vcw) moderate `>=6.7.0 <=6.16.0` | `@wordpress/env 10.13.0` |
| `rimraf` | moderate, transitive | 5.0.10 via @wordpress/env → rimraf | `4.2.0 - 6.1.1` | Propagated via glob | `@wordpress/env 10.13.0` |
| `smol-toml` | moderate, transitive | 1.7.2 via @wordpress/scripts → markdownlint-cli → smol-toml | `<=1.8.0` | [GHSA-r4xh-jqrq-34v2](https://github.com/advisories/GHSA-r4xh-jqrq-34v2) moderate `<=1.8.0` | `@wordpress/scripts 35.0.0` |
| `svgo` | moderate, transitive | 3.3.5 via @wordpress/scripts → @svgr/webpack → @svgr/plugin-svgo → svgo | `>=2.0.0` | Propagated via css-select, css-what | Within current root range |
| `ws` | high, transitive | 8.21.0 via @wordpress/scripts → webpack-dev-server → ws | `8.0.0 - 8.22.2` | [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) high `>=8.0.0 <8.23.0` | `@wordpress/env 10.13.0` |

## Advisory-published versions

These versions come from each advisory's public metadata and may be outside the root tooling's allowed dependency range. Verify the resulting resolution and regressions before adopting a fix.

| Advisory | CVE | Published patched versions |
| --- | --- | --- |
| [GHSA-238p-pmpm-9mq7](https://github.com/advisories/GHSA-238p-pmpm-9mq7) | CVE-2026-103923 | 0.18.2 |
| [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942) | CVE-2026-141400 | 8.1.0 |
| [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) | CVE-2026-140009 | 5.2.8, 6.2.7, 7.5.14, 8.23.0 |
| [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) | CVE-2026-118773 | 14.0.2, 13.0.7 |
| [GHSA-4mjr-xmp4-gh2g](https://github.com/advisories/GHSA-4mjr-xmp4-gh2g) | CVE-2026-82417 | 6.16.0 |
| [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4) | CVE-2026-141401 | 8.1.0 |
| [GHSA-6pq8-jhm2-2vcw](https://github.com/advisories/GHSA-6pq8-jhm2-2vcw) | CVE-2026-110816 | 6.16.1 |
| [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff) | CVE-2026-141399 | 8.1.0 |
| [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) | CVE-2026-144291 | 14.0.6 |
| [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | CVE-2026-140006 | 11.0.8 |
| [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | CVE-2026-118764 | 11.0.1 |
| [GHSA-r3ph-w7gj-g6xm](https://github.com/advisories/GHSA-r3ph-w7gj-g6xm) | None listed | 5.4.1 |
| [GHSA-r4xh-jqrq-34v2](https://github.com/advisories/GHSA-r4xh-jqrq-34v2) | None listed | 1.9.0 |
