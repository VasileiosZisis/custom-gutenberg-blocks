# Custom Gutenberg Blocks

[![License GPL-2.0-or-later](https://img.shields.io/badge/license-GPL--2.0--or--later-blue)](LICENSE)
![WordPress 6.8 or newer](https://img.shields.io/badge/WordPress-6.8%2B-3858e9)
![PHP 8.3 or newer](https://img.shields.io/badge/PHP-8.3%2B-777bb4)
[![Release v0.2.0](https://img.shields.io/badge/release-v0.2.0-blue)](https://github.com/VasileiosZisis/custom-gutenberg-blocks/releases/tag/v0.2.0)
[![Verify plugin on main](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/workflows/verify.yml/badge.svg?branch=main)](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/workflows/verify.yml)

A native WordPress plugin with four reusable Gutenberg blocks for calls to
action, illustrated feature sections, dynamic post grids, and editorial
featured content. Built with React, JavaScript, PHP, SCSS and the native
WordPress Block API, without a third-party page builder.

Developed by Vasilis Zisis as a self-initiated portfolio project to demonstrate
purpose-built editor controls, reusable block architecture, and dynamic
WordPress data integration.

**Latest release: v0.2.0** · [Download plugin ZIP](https://github.com/VasileiosZisis/custom-gutenberg-blocks/releases/download/v0.2.0/custom-gutenberg-blocks-0.2.0.zip) · [SHA-256 checksum](https://github.com/VasileiosZisis/custom-gutenberg-blocks/releases/download/v0.2.0/SHA256SUMS.txt) · [Installation](#install)

## Portfolio showcases — Nexora

Nexora is a fictional business consultancy used in two completed,
self-initiated demonstrations of native WordPress block development.

### Dynamic Featured Content Grid (Project 16)

The Insights & Resources page presents real WordPress articles in a
responsive editorial grid. Editors configure category, article count,
sorting, featured selection, layout and card density directly in Gutenberg.
Publishing an eligible article refreshes the grid without resaving the page.

![Nexora Insights page showing the Featured Content Grid with one featured article and two supporting cards](docs/portfolio/project-16/screenshots/01-dynamic-gutenberg-content-block.png)

- [Frontend showcase](docs/portfolio/project-16/screenshots/01-dynamic-gutenberg-content-block.png)
- [Configure directly in Gutenberg](docs/portfolio/project-16/screenshots/02-configure-directly-in-gutenberg.png)
- [Automatic content updates — before and after publishing](docs/portfolio/project-16/screenshots/03-real-wordpress-data-dynamic-results.png)
- [Desktop and mobile presentation](docs/portfolio/project-16/screenshots/04-built-for-every-screen.png)

[Case study](docs/portfolio/project-16/README.md) · [Screenshot provenance](docs/portfolio/project-16/SCREENSHOTS.md) · [Fiverr portfolio project](https://www.fiverr.com/users/vasilis_zisis/portfolio/NmIyYTY1Y2RkYmJjZTg0OWU5YmQ4MGI0)

### Static Call to Action (Project 15)

The Services page demonstrates two independently configured CTA instances
with inline content editing, link settings, native colors and alignment,
semantic static HTML, and responsive styling.

![Nexora services page showing the finished Gutenberg CTA block](docs/portfolio/project-15/screenshots/01-custom-gutenberg-cta-frontend.png)

- [Frontend showcase](docs/portfolio/project-15/screenshots/01-custom-gutenberg-cta-frontend.png)
- [Native Gutenberg editing](docs/portfolio/project-15/screenshots/02-native-gutenberg-editor.png)
- [Color and alignment customization](docs/portfolio/project-15/screenshots/03-gutenberg-block-customization.png)
- [Desktop and mobile presentation](docs/portfolio/project-15/screenshots/04-responsive-gutenberg-cta.png)

[Case study](docs/portfolio/project-15/README.md) · [Screenshot provenance](docs/portfolio/project-15/SCREENSHOTS.md) · [Fiverr portfolio project](https://www.fiverr.com/users/vasilis_zisis/portfolio/NmIyNjk0YzZmMzA0YTM4NDU5N2JjOTI0)

Both showcases use genuine WordPress frontend and editor captures. Their
Nexora pages, templates and photography are demonstration assets, not part
of the installable plugin.

[Custom Gutenberg block development on Fiverr](https://www.fiverr.com/vasilis_zisis/develop-custom-wordpress-gutenberg-blocks)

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

The original Native Plant Field Guide demonstrates the three blocks introduced
in v0.1.0 on one page.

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

1. Download [`custom-gutenberg-blocks-0.2.0.zip`](https://github.com/VasileiosZisis/custom-gutenberg-blocks/releases/download/v0.2.0/custom-gutenberg-blocks-0.2.0.zip)
   from the [v0.2.0 release](https://github.com/VasileiosZisis/custom-gutenberg-blocks/releases/tag/v0.2.0).
   Use the named plugin ZIP, not the automatically generated source archive.
   The [published SHA-256 checksum](https://github.com/VasileiosZisis/custom-gutenberg-blocks/releases/download/v0.2.0/SHA256SUMS.txt)
   verifies the downloaded package.
2. With WordPress 6.8 or newer and PHP 8.3 or newer, open **Plugins → Add
   Plugin → Upload Plugin**, select the ZIP, then choose **Install Now** and
   **Activate Plugin**.
3. Open a post or page and insert any of the four blocks. See the
   [v0.2.0 release notes](docs/RELEASE_NOTES.md#v020--featured-content-grid)
   or [earlier releases](https://github.com/VasileiosZisis/custom-gutenberg-blocks/releases) for version history.

## How it works

Each block registers through WordPress block metadata. JavaScript and JSX use
Core's editor packages and React. SCSS builds to shared frontend styles and
separate editor styles using `@wordpress/scripts`.

The Call to Action and Feature Card are static blocks. They save semantic
HTML in the post so the content remains readable after plugin deactivation.
Dynamic Posts Grid and Featured Content Grid are rendered by PHP when the
page loads. Their editor previews use Core's block-renderer API, keeping
editor content noninteractive while providing article links on the frontend.

Dynamic Posts Grid restricts queries to eligible public post types;
Featured Content Grid uses standard WordPress posts. Both exclude unpublished
and password-protected content, bound item counts, validate choices, and
escape rendered output. The blocks use semantic headings and lists, visible link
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

The v0.2.0 release passed all eight hosted verification jobs: code quality,
six WordPress/PHP profiles, and clean installation of the packaged plugin.
The final portfolio commit passed the same workflow.

| WordPress | PHP tested | Coverage |
| --- | --- | --- |
| 6.8 | 8.3 | Exact minimum and installed-package verification |
| 6.8.13 | 8.3, 8.4 | Block theme and Twenty Twenty-One classic-theme coverage |
| 7.1.5 | 8.3, 8.4, 8.5 | PHP integration and Chromium compatibility |

Project 16 completed **24 acceptance criteria (24 PASS, 0 PARTIAL, 0 FAIL)**,
including editor persistence, safe dynamic rendering, responsive layouts,
keyboard navigation, practical Windows Narrator checks in Edge, and genuine
portfolio captures.

- [Release verification (8/8 jobs)](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/runs/51028211197)
- [Final portfolio verification (8/8 jobs)](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/runs/51050681067)
- [Project 16 acceptance matrix](docs/portfolio/project-16/ACCEPTANCE_MATRIX.md)
- [Accessibility results and documented limitations](docs/portfolio/project-16/OUTSTANDING_CONDITIONS.md)
- [Development dependency security assessment and release decision](docs/portfolio/project-16/SECURITY_REMEDIATION.md)

Native Safari remains untested. Sites using membership or content-restriction
plugins should verify that their rules apply to grid results. See the
[known limitations](docs/KNOWN_LIMITATIONS.md) for additional boundaries.

## License and author

[GPL-2.0-or-later](LICENSE). By **Vasilis Zisis**.

[Original Field Guide case study (v0.1.0)](docs/PORTFOLIO.md).
