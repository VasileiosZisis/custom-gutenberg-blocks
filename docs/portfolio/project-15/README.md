# Project 15 — Custom Call-to-Action Gutenberg Block

This self-initiated portfolio demonstration by Vasilis Zisis presents Nexora,
a fictional business and digital consultancy. The design puts the existing
Call to Action block in a commercial services page with original photography,
branded navigation, six service cards, and a concise approach section.

The associated [Fiverr gig](https://www.fiverr.com/vasilis_zisis/develop-custom-wordpress-gutenberg-blocks)
is **Develop custom WordPress Gutenberg blocks**. The target package is
**Basic ($35)**.

## Scope

The **Our Services** page presents two independently configured instances of
the Call to Action block. The first follows the services grid with its
default gradient and centered text. The second uses native text and
background colors and left alignment after the approach section. Both point
to the same contact section.

The demo covers inline editing, bold and italic supporting text, button labels
and destinations, native colors and alignment, static HTML, and responsive
presentation. It excludes independent button colors, multiple buttons per CTA,
background images, configurable gradients, animation, custom typography and
spacing panels, alternate templates, tracking, dynamic CTA rendering,
external APIs, contact forms, separate themes, and additional dependencies.

## Implementation

The demo uses `vz-blocks/call-to-action` from the existing
[Custom Gutenberg Blocks plugin](../../../README.md). WordPress registers the
Block API v3 metadata collection through PHP. The editor uses JavaScript and
WordPress-provided React, RichText, the alignment toolbar, Inspector controls,
and shared link validation. The save function serializes semantic HTML and the
shared SCSS supplies the responsive layout. The repository builds the assets
with its locked `@wordpress/scripts` toolchain.

## Status

The approved Stage 4 Nexora design is published on the dedicated local site.
Stage 5 verified the production ZIP on an independent install, the native
CTA controls and persistence, the deactivate/reactivate lifecycle, the
WordPress 6.8 floor, and fixture reproduction with the packaged plugin.
The developer formally approved Stages 1 through 6, all four portfolio
masters without further changes, and all fifteen screenshot requirements
(SR-01 through SR-15). The dedicated Project 15 commit and branch push
were authorized for Stage 6 closeout.

- [01 · Custom Gutenberg CTA on the frontend](screenshots/01-custom-gutenberg-cta-frontend.png)
- [02 · Native Gutenberg editor](screenshots/02-native-gutenberg-editor.png)
- [03 · Native color and alignment controls](screenshots/03-gutenberg-block-customization.png)
- [04 · Desktop and mobile CTA](screenshots/04-responsive-gutenberg-cta.png)

[Screenshot provenance and acceptance](SCREENSHOTS.md) ·
[Demo setup](DEMO_SETUP.md) · [Stage 5 verification](VERIFICATION.md)

## Publication and final acceptance

**Completed and formally accepted on December 19, 2026.**

The [published Fiverr portfolio project](https://www.fiverr.com/users/vasilis_zisis/portfolio/NmIyNjk0YzZmMzA0YTM4NDU5N2JjOTI0) is titled **Custom WordPress Gutenberg CTA Block**. Stage 7 approved the portfolio information, and Stage 8 confirmed public access while signed out, the approved description and four screenshot compositions in order, the Business consulting industry, Website Development category, December 2026 start month, 1–7 day duration, and the displayed price range of up to $50. The listed cost represents estimated commercial value, not paid client work. The exact entered amount is not publicly visible.

The project also opens from the Gutenberg gig's public My Portfolio section. The private seller-side Link to catalog setting and the published image file hashes were not independently verified.

Fiverr's portfolio grid crops the 16:9 cover to a 4:3 thumbnail, clipping part of the embedded heading. The CTA and complete project name remain visible, and the detailed gallery preserves the composition. The developer accepted this as a non-blocking limitation; the approved masters remain unchanged.

All eight stages are approved. The Project 15 branch was pushed in the Stage 6 closeout (commit `d86236ab2c9f01dfe2c067a5953c2752a1848b66`). Merging into `main` remains deferred pending separate authorization. No production plugin or release changes are required for portfolio closure.
