# Stage 5D verification

Stage 5F.2 rechecked both retained archives and confirmed that the 37 runtime members match byte for byte. [Retained ZIP inventory and integrity](IMPLEMENTATION_HANDOVER.md#retained-package-and-operator-instructions)

The [Stage 5F.1R verification ZIP](SECURITY_REMEDIATION.md#verification-zip-and-distributed-exposure)
reproduced the 37 runtime files from the Stage 5E artifact after the tooling
change.

See the [Stage 5E quality assurance record](QUALITY_ASSURANCE.md) for the
expanded automated checks and the [acceptance matrix](ACCEPTANCE_MATRIX.md)
for requirements traceability.

The source site and the isolated ZIP site ran WordPress **6.8** and PHP
**8.3.38**. Browser checks used the repository's Playwright 1.65.2 Chromium.
Twenty Twenty-Five **1.2** supplied the source and demo block theme, and
Twenty Twenty-One **2.9** supplied the ZIP site's classic theme.

## Renderer and editor

- Both WordPress PHP fixtures passed, including 120 Featured Content Grid
  assertions. Coverage includes authored precedence, WordPress block and
  shortcode nonexecution, omissions, Unicode bounds, one content query,
  grouping, public navigation, and the Core editor contract.
- The source test suite covered the seven existing workflows and the new
  Stage 5D visual test. The installed ZIP ran the visual check and the complete
  editor save, reopen, and frontend parity workflow in the classic theme.
- Unit tests passed 60 cases. JavaScript, SCSS, package-manifest, and PHP
  standards checks passed. The allowlisted ZIP carries 37 runtime files
  and exactly four blocks.

## Measured layout

The Playwright fixture tests both themes on actual WordPress output. On a
wide viewport it constrains the parent and measures the grid element before
asserting track counts. At 320 CSS pixels it removes the test-only sizing
rules and checks each theme's natural page output.

| Measured grid width | Featured primary and secondary | Uniform |
| --- | --- | --- |
| 599px | Single column | Single column |
| 600px and 899px | Featured spans both tracks. Support and overflow use two tracks where present. | Two columns |
| 900px and 1100px | 60/40 featured and support. Overflow uses two tracks. | Three columns |
| 320px viewport, theme's natural width | Single column without horizontal overflow | Single column without horizontal overflow |

The fixture uses 0–5 and 7 eligible articles across its focused cases,
including one- and two-article compositions, empty output, long unbroken
titles, missing images, both presets, and multiple instances. The PHP
fixture additionally covers six articles. Chromium verified one tab stop
per public card, visible focus, and no article links in the editor preview.
The classic theme's stock Latest Posts widget overflowed when fed the extreme
title. The refined fixture keeps that article in the tested grid and dates it
outside the widget's five most recent posts.

## Nexora demo

The fixture is available at [http://localhost:8916/insights/](http://localhost:8916/insights/).
The following measurements come from the real, logged-out page with loaded
Manrope and local responsive attachment images.

| Viewport | Measured grid | Default layout | Horizontal overflow |
| --- | ---: | --- | --- |
| 1440px | 1160px | 60/40 editorial | None |
| 900px | 828px | Full-width feature, two supporting columns | None |
| 768px | 707px | Full-width feature, two supporting columns | None |
| 390px | 354px | Single column | None |
| 320px | 284px | Single column | None |

The three displayed images loaded with alt text and responsive sources.
Article links reached the published posts. The default composition visibly
included the authored summaries and **Creating Smarter Workflows**'s
automatic excerpt. Engineering captures were inspected at desktop and mobile
widths.

In the Gutenberg iframe, a 645px article container presented five detailed
and seven compact featured cards and five compact and seven detailed uniform
cards. All displayed local images and noninteractive Read article text.
These settings were exercised as unsaved editor changes. The public page
retained its default configuration.

## Fixture lifecycle

Initial apply created page 31, seven published articles, one draft, and
eight featured attachment IDs. Reapplying preserved IDs, content hash,
page modification timestamp, and status. The setup guard rejected the
unmarked source site.

Publishing **Turning Business Insights into Action** made it the featured
article, followed by **Building a More Resilient Business** and **Creating
Smarter Workflows**. Both the stored page hash and the GMT modification
timestamp were identical before publish and after restore:

- Page SHA-256 `356c1e17d7524132c3956343e88f8a610a03c39c81e1b54c35027fc2e265b29f`
- Modification time during the update exercise `2026-12-20 13:46:53 UTC`

Cleanup drafted the owned content and made the Insights page unavailable to
anonymous visitors. Reapplying reused the existing page, article, and
attachment IDs and restored the original lineup. This separate cleanup
exercise republished the page, so its modification time advanced while its
stored content hash stayed the same. The eighth article is a draft again.

Project 15 files match the starting commit and its database was outside the
Stage 5D environment. Its local port was inactive during a read-only check.
The wider compatibility matrix, screen-reader audit, and final gallery
evidence remain future work.
