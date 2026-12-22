# Custom Gutenberg Blocks

[![License GPL-2.0-or-later](https://img.shields.io/badge/license-GPL--2.0--or--later-blue)](LICENSE)
![WordPress 6.8 or newer](https://img.shields.io/badge/WordPress-6.8%2B-3858e9)
![PHP 8.3 or newer](https://img.shields.io/badge/PHP-8.3%2B-777bb4)
[![Verify plugin on main](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/workflows/verify.yml/badge.svg?branch=main)](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/workflows/verify.yml)

A native WordPress plugin for building calls to action, illustrated feature
sections, and automatically updated post grids in the block editor.

Vasilis Zisis built this self-initiated portfolio project to demonstrate how
custom blocks can give site editors purpose-built controls that fit WordPress.

## Featured portfolio showcase — Nexora

Nexora is a fictional business consultancy created to demonstrate the native Call to Action block in a realistic services page. Two independently configured CTA instances showcase inline content editing, link settings, native colors and alignment, semantic static HTML, and responsive styling without a third-party page builder.

![Nexora services page showing the finished Gutenberg CTA block](docs/portfolio/project-15/screenshots/01-custom-gutenberg-cta-frontend.png)

- [Frontend showcase](docs/portfolio/project-15/screenshots/01-custom-gutenberg-cta-frontend.png)
- [Native Gutenberg editing](docs/portfolio/project-15/screenshots/02-native-gutenberg-editor.png)
- [Color and alignment customization](docs/portfolio/project-15/screenshots/03-gutenberg-block-customization.png)
- [Desktop and mobile presentation](docs/portfolio/project-15/screenshots/04-responsive-gutenberg-cta.png)

[Read the Nexora case study](docs/portfolio/project-15/README.md) · [View the published Fiverr portfolio project](https://www.fiverr.com/users/vasilis_zisis/portfolio/NmIyNjk0YzZmMzA0YTM4NDU5N2JjOTI0)

This self-initiated demonstration uses the existing plugin; the Nexora page, templates and photography are demonstration assets, not part of the installable plugin.

---

## What editors can build

| Block | Use it for | How to configure it |
| --- | --- | --- |
| **Call to Action** | A short message with a clear next step | Insert **Call to Action**, enter the headline and supporting text, then set the link text and destination in the sidebar. Use the block toolbar for text alignment and Styles for colors. |
| **Feature Card** | An illustrated introduction to a topic, service, or resource | Insert **Feature Card**, add the heading and description, and choose an optional image from the Media Library. Set the heading level, image position, accent, alt text, and optional link. The Styles panel supports native colors and radius when the theme enables those controls. |
| **Dynamic Posts Grid** | A section that stays current as posts are published | Insert **Dynamic Posts Grid**. In **Query**, choose Posts or an eligible public custom post type, the number of items, and sort order. In **Display**, set the maximum columns and heading level, and toggle images, dates, and authored excerpts. |
| **Featured Content Grid** (0.2.0) | A responsive editorial showcase for standard WordPress posts | Insert **Featured Content Grid**. Use **Content settings** to filter by category and set the count and sort order. In **Featured article**, use automatic selection or choose an eligible article. In **Appearance**, choose featured or uniform layout and Compact or Detailed cards. |

Use the block inserter on a post or page to find each block by name. The
[Grid Inspector screenshot](docs/screenshots/grid-inspector.png) shows the
Query and Display panels next to the populated preview.

Featured Content Grid updates as eligible posts change. A missing image is
omitted, an empty result hides the public grid, and an unavailable manual
selection falls back to the first result while preserving the saved choice.
Detailed cards use an authored excerpt or a short excerpt generated from stored
prose. [Featured Content Grid project notes](docs/portfolio/project-16/README.md)

## Field Guide demo

The Native Plant Field Guide uses all three blocks in one page.

![The Native Plant Field Guide open in the WordPress editor, with the Feature Card selected and its layout, image and link settings visible](docs/screenshots/editor.png)

![Desktop frontend showing the Field Guide call to action, a botanical feature card, and three posts side by side](docs/screenshots/frontend.png)

<img src="docs/screenshots/mobile.png" width="300" alt="The same Field Guide at 320 CSS pixels, with the feature image above its text and the post grid stacked in one column">

<details>
<summary>Grid settings and right-to-left layout</summary>

![Dynamic Posts Grid selected in WordPress, with the three-post preview and the Query and Display controls visible](docs/screenshots/grid-inspector.png)

![Field Guide in the Arabic site locale, with the feature image on the right and post cards ordered from right to left](docs/screenshots/rtl.png)

</details>

The [screenshot guide](docs/SCREENSHOT_GUIDE.md) records the capture
conditions and image credits.

## Install

1. Download `custom-gutenberg-blocks-0.1.0.zip` from the Assets section on
   [GitHub Releases](https://github.com/VasileiosZisis/custom-gutenberg-blocks/releases).
   Use the named plugin ZIP. GitHub also provides source archives for the tag.
2. With WordPress 6.8 or newer and PHP 8.3 or newer, open **Plugins → Add
   Plugin → Upload Plugin**, select the ZIP, then choose **Install Now** and
   **Activate Plugin**.
3. Open a post or page and insert the blocks. See the [v0.1.0 release notes](docs/RELEASE_NOTES.md#v010--initial-release)
   and [checksum file](SHA256SUMS.txt) for the published package. Read the
   [v0.2.0 notes](docs/RELEASE_NOTES.md#v020--featured-content-grid) for the
   Featured Content Grid version prepared for publication.

## How it works

Each block registers through WordPress block metadata. JavaScript and JSX use
Core's editor packages and React. SCSS builds to shared frontend styles and
separate editor styles using `@wordpress/scripts`.

The Call to Action and Feature Card are static blocks. They save semantic
HTML in the post so the content remains readable after plugin deactivation.
The Dynamic Posts Grid is rendered by PHP when the page loads. Its editor
preview uses the same PHP template through Core's block-renderer API, with
noninteractive titles in the editor and links on the frontend.

The grid restricts queries to eligible public post types and published,
password-free posts. It bounds item counts, validates choices, and escapes
rendered output. The blocks use semantic headings and lists, visible link
focus, image alt text controls, and responsive, right-to-left-aware layouts.
See the [architecture](docs/ARCHITECTURE.md) and [code review](docs/CODE_REVIEW.md).

## Local development

Use Node.js 24.18.0 or a later Node 24 patch, npm, Composer with PHP 8.3 or
newer, and Docker with Compose running.

```sh
git clone https://github.com/VasileiosZisis/custom-gutenberg-blocks.git
cd custom-gutenberg-blocks
npm ci --ignore-scripts
composer install
npm run build
npm run wp-env -- start
```

Open [local WordPress](http://localhost:8888/wp-admin/). For the disposable
wp-env login and Windows setup notes, see the [implementation plan](docs/IMPLEMENTATION_PLAN.md#local-wordpress-workflow).

Use `--ignore-scripts` for locked npm installs to block dependency lifecycle
scripts. On Windows, a fresh checkout applies the repository's PHP LF policy.
If an existing checkout still shows `w/crlf` in `git ls-files --eol '*.php'`,
save any local edits and use a fresh checkout for PHP lint.

| Command | Purpose |
| --- | --- |
| `npm start` | Rebuild assets when source changes |
| `npm run build` | Compile the blocks and metadata manifest |
| `npm run lint` and `composer lint` | Check JavaScript, SCSS, package metadata, and WordPress PHP coding standards |
| `npm run test:unit` | Run JavaScript tests |
| `npm run wp-env -- start --config=.wp-env.test.json` | Start the isolated WordPress 6.8 test site |
| `npm run test:integration` and `npm run test:e2e` | Run PHP and Playwright checks against that test site |
| `npm run package` | Build a local development copy of the installable ZIP |

Use `npm run wp-env -- stop --config=.wp-env.test.json` to stop the test
site, or `npm run wp-env -- stop` for the development site. See the
[test plan](docs/TEST_PLAN.md) and [verified release checklist](docs/RELEASE_CHECKLIST.md).

## Verified compatibility

All rows passed the PHP integration suite and four Chromium tests on
single-site WordPress with the built-in editor.

| WordPress | PHP tested | Coverage |
| --- | --- | --- |
| 6.8 | 8.3.37 | Exact minimum and verified ZIP installation |
| 6.8.13 | 8.3.37, 8.4.28 | Block theme and Twenty Twenty-One classic-theme coverage across the two rows |
| 7.1.5 | 8.3.37, 8.4.28, 8.5.13 | Verified ZIP installation on PHP 8.3.37 and compatibility coverage on the other PHP versions |

The [QA report](docs/QA_REPORT.md#release-remediation) records the exact
versions, CI results, and activation checks. Physical screen-reader testing
remains manual. Sites using membership or content-restriction plugins should
verify that their rules apply to grid results. See the
[known limitations](docs/KNOWN_LIMITATIONS.md) for untested themes,
environments, and runtime combinations.

## License and author

[GPL-2.0-or-later](LICENSE). By **Vasilis Zisis**.

[Read the portfolio case study](docs/PORTFOLIO.md).
