# Custom Gutenberg Blocks portfolio case study

**Vasilis Zisis · Self-initiated WordPress development project**

## Objective

Give an editor three common ways to assemble a content page using controls
that fit the WordPress block editor. The Native Plant Field Guide demonstrates
the result in a single page with an introduction, an illustrated feature, and
recent posts.

## Three levels of block development

| Block | What it demonstrates |
| --- | --- |
| **Call to Action** | Static text editing with `RichText`, toolbar alignment, native colors, and a validated optional link. Incomplete link fields persist so the author can finish editing later. |
| **Feature Card** | Static layout with structured media state. An editor can choose or replace an image in the Media Library, enter alt text, and set heading level, image position, accent, and supported native styles. The image and text reflow at small container widths. |
| **Dynamic Posts Grid** | Server-side data integration. Native Query and Display controls configure a bounded `WP_Query`. A shared PHP template renders the live preview and the public grid. Editor titles are noninteractive and public titles link to their posts. |

![The Field Guide in the WordPress editor with Dynamic Posts Grid selected and Query and Display controls open](screenshots/grid-inspector.png)

## Architecture and boundaries

The plugin registers three API v3 block definitions from built metadata.
WordPress provides React, the editor controls, the Media Library, and the
authenticated block-renderer endpoint. The two static blocks save their HTML
with the post. The grid updates as eligible posts change and uses the same
renderer in preview and on the frontend. Shared SCSS styles use logical
properties and container breakpoints so the same blocks work at narrow widths
and in right-to-left layouts. [Architecture](ARCHITECTURE.md).

The grid checks post-type eligibility, excludes unpublished and
password-protected content, bounds item counts, and escapes PHP output.
Core checks editor preview permissions. Static link and image values are
validated before serialization. The documented query rules cover WordPress
visibility. Site-specific membership rules need separate verification.

![Field Guide frontend with the introduction, illustrated feature, and a row of three related posts](screenshots/frontend.png)

[Mobile layout](screenshots/mobile.png) · [Arabic site locale](screenshots/rtl.png) ·
[Capture details and artwork credits](SCREENSHOT_GUIDE.md)

## Verification

Unit tests exercised URL validation. PHP integration covered query bounds,
visibility and preview permissions. Chromium covered insertion, persistence,
editor controls, responsive layout and selected axe rules. An independent
review identified editor preview links as the required correction. The
regression suite subsequently verified noninteractive titles, ordinary
public links and delayed preview responses. [Independent review](CODE_REVIEW.md).

All eight CI jobs passed for the verified implementation, including the
clean package smoke test. The exact CI ZIP then passed admin installation,
PHP integration, four Chromium tests and activation lifecycle checks on
WordPress 6.8 and 7.1.5, both with PHP 8.3.37. Separate below-minimum
installations rejected activation. [Release QA](QA_REPORT.md#release-remediation).

Physical screen-reader checks remain manual. Membership plugins, additional
themes, and combinations outside the tested matrix require separate
verification. [Known limitations](KNOWN_LIMITATIONS.md).
