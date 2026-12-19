# Project 15 portfolio screenshots

These four PNG masters present the existing Call to Action block in Nexora,
the self-initiated fictional consultancy demo. The WordPress surfaces are
genuine browser captures. Headlines, labels, pale mint canvas, borders and
shadows are external presentation elements. The AI-generated photographs
belong to the previously approved demo and appear in the full-page reference
captures. The masters use focused service and CTA views. [Asset credits](ASSET_CREDITS.md)

## Capture environment

Captured on 2026-12-19 UTC in Microsoft Edge Chromium 159.0.4402.55 via the
repository's Playwright 1.65.2. The approved site on port 8901 was running
WordPress 7.2, PHP 8.3.38, Twenty Twenty-Five 1.5 and plugin 0.1.0.
WordPress 7.2 was present before capture. The Stage 5 baseline was 7.1.5.
The page content, CTA markup, template parts, CSS and original image hashes
matched the Stage 5 snapshot. No content was saved during capture.

Stage 5 formal acceptance covered WordPress 6.8 and 7.1.5 on PHP 8.3.38.
The wider compatibility matrix is historical evidence. Stage 6 on
WordPress 7.2 covered screenshot capture and scoped preservation checks.
The Git closeout independently rechecked the PNGs, documentation, and
archive hashes. The Stage 5 test suite was not run on 7.2 for either step.
[Stage 5 verification](VERIFICATION.md)

The [frontend](http://localhost:8901/our-services/) used a logged-out
context. The [editor for page 7](http://localhost:8901/wp-admin/post.php?post=7&action=edit)
used an authenticated, isolated context. Browser zoom was 100%. The editor
used a 1240 × 820 CSS pixel viewport to keep the canvas and inspector
legible. Its raw screenshot clip starts 32 CSS pixels below the top of
the viewport, below the account toolbar. Both the toolbar that belongs to
Gutenberg and the selected block's controls remain visible.

## Masters and source frames

Each master is **1920 × 1080**, **16:9**, optimized PNG with an embedded
sRGB profile. Source sizes below are original captured pixels. Crops are
`x, y, width, height` in CSS pixels relative to the raw capture.

| Master | Purpose and configuration | Selected source and dimensions | Composition and bytes |
| --- | --- | --- | --- |
| [01-custom-gutenberg-cta-frontend.png](screenshots/01-custom-gutenberg-cta-frontend.png) | Cover. Complete centered primary CTA with default gradient, default text and **Request a quote** linking to `#contact`. | Frontend `desktop-full.png`. Viewport 1440 × 900, DPR 2, raw 2880 × 6756. | Crop `122, 1161, 1196, 572`. One services row gives context without shrinking the CTA to fit the whole page. **381,929 bytes**. |
| [02-native-gutenberg-editor.png](screenshots/02-native-gutenberg-editor.png) | Native editing. Selected primary CTA, genuine toolbar, editable content, block identification, open Link panel, link text, destination button and saved fragment. | Editor `editor-primary-link.png`. Viewport 1240 × 820, DPR 2, raw 2480 × 1576. | Crop `0, 0, 1240, 520`. The open Link panel shows the settings without the destination popover. **239,169 bytes**. |
| [03-gutenberg-block-customization.png](screenshots/03-gutenberg-block-customization.png) | Native Styles. Selected secondary CTA at left alignment with background `#EDF4F1`, text `#193E36`, and **Get in touch** linking to `#contact`. | Editor `editor-secondary-styles.png`. Viewport 1240 × 820, DPR 2, raw 2480 × 1576. | Crop `0, 0, 1240, 560`. The Typography and Background swatches and alignment toolbar are visible. The alignment menu is closed to keep the heading unobstructed. **155,155 bytes**. |
| [04-responsive-gutenberg-cta.png](screenshots/04-responsive-gutenberg-cta.png) | Same primary CTA in desktop and mobile layouts, with service-card context and complete button in both. | Frontend `desktop-full.png` at 1440 × 900, DPR 2, raw 2880 × 6756, and `mobile-full.png` at 390 × 844, DPR 2, raw 780 × 8604. | Desktop crop `122, 1161, 1196, 572`. Mobile crop `0, 1976, 390, 543`. Separate proportional frames show mobile wrapping and padding. **330,078 bytes**. |

| Image | External eyebrow | External title and labels |
| --- | --- | --- |
| 01 | CUSTOM WORDPRESS DEVELOPMENT | Custom Gutenberg CTA Block |
| 02 | NATIVE WORDPRESS EDITOR | Edit directly in Gutenberg |
| 03 | FLEXIBLE BLOCK SETTINGS | Customize colors and alignment |
| 04 | RESPONSIVE BY DESIGN | Built for every screen. Labels DESKTOP and MOBILE. |

## Reproduce and inspect

1. Follow [DEMO_SETUP.md](DEMO_SETUP.md) for the approved layout. Open the
   frontend while logged out. Capture the full page at the two documented
   viewport sizes and device scale factors. Wait for Manrope and both
   photos to load and confirm the six service icons before taking pictures.
2. Open page 7 in Gutenberg. Select the primary CTA, collapse the Content
   panel, open Link and position the selected block so its toolbar and
   button are visible. Select the secondary CTA and open Styles. Keep the
   Typography and Background Color controls and left-alignment toolbar
   visible. Use an editor-only clip that excludes the account toolbar.
3. Use any image editor or a local HTML canvas with the captured PNGs.
   Multiply the CSS crop coordinates by the capture's device scale factor
   to locate the source pixels. On a 1920 × 1080 pale mint canvas
   (`#EDF4F1`), place the blue (`#254E63`) 19 px eyebrow and navy
   (`#10243B`) 73 px title at the upper left, with an 88 px left margin.
   Use Twenty Twenty-Five's bundled Manrope, credited under SIL Open Font
   License 1.1 in the theme readme. The outer frames use white, a thin
   neutral border, 12 px corners, and a subtle shadow.
4. Preserve source proportions. Center each of the first three crops in a
   1744 px wide slot starting at x = 88. Use y = 194, 217, and 205
   respectively, with a maximum image height of 830 px. In image 04 put
   the desktop crop in a 1276 px wide slot at x = 88 and the mobile crop
   in a 440 px wide slot at x = 1392. Both start at y = 293, with the
   desktop and mobile labels just above the frames. Keep all text and
   decoration outside the captured interface.
5. Export a lossless sRGB PNG at the full canvas size and verify the
   complete CTA and controls at 100% and reduced preview sizes. These
   steps can be followed from a fresh clone with no original raw captures
   or scripts. Browser and WordPress versions can change rendering or
   toolbar placement. Adjust the crop around the same visible content
   as needed for an equivalent composition.

Raw sources and alternate candidates are under
`.local-tools/project-15-stage-6/raw/`. They include the full desktop,
hero, services, services with primary CTA, standalone primary and secondary
views, editor Link and destination views, Styles and open alignment views,
mobile context, full mobile, narrow mobile and tablet views. References
captured with the browser's document clip have effective DPR 1. The masters
use the DPR 2 sources above. `capture.json` records effective dimensions
for every source. `composition/specs.json` records the selected crops,
and `masters.json` records final dimensions, byte sizes and SHA-256 values.

Review individual 960, 480 and 320 pixel previews or the three size sheets
under `.local-tools/project-15-stage-6/previews/`. The cover's main title
and CTA heading remain readable at 320 × 180. Read detailed editor controls
at 960 × 540 or full size. The masters have not been checked against Fiverr's
current upload requirements. That check belongs to Stage 8.

## Screenshot acceptance

| ID | Expected | Actual and evidence | Status |
| --- | --- | --- | --- |
| SR-01 | Four final images | Four masters with the requested names in `screenshots/`. | PASS |
| SR-02 | Actual browser captures | Four compositions use the listed frontend and Gutenberg source PNGs. Raw sources and capture log retained locally. | PASS |
| SR-03 | Cover identifies custom Gutenberg development | Image 01 uses the approved external eyebrow and title. | PASS |
| SR-04 | Primary CTA prominent | Image 01 shows the complete large navy CTA beneath one services row. | PASS |
| SR-05 | Genuine native editing | Image 02 shows the selected block, Gutenberg UI, toolbar and block identification. | PASS |
| SR-06 | Real link controls | Image 02 shows Link text, Edit destination and `#contact` simultaneously. | PASS |
| SR-07 | Genuine color controls | Image 03 shows native Typography and Background Color controls. | PASS |
| SR-08 | Approved secondary configuration | Image 03 shows the pale mint and dark green configuration, left-aligned text and native alignment toolbar. Active left alignment also verified in the unused open-menu capture. | PASS |
| SR-09 | Same CTA at two real viewport sizes | Image 04 uses the same primary CTA from 1440 and 390 CSS pixel frontend captures. | PASS |
| SR-10 | Appropriate-size readability | All four inspected at 1920, 960, 480 and 320 px widths. Detailed editor controls require a larger view. | PASS |
| SR-11 | Consistent visual system | Checked all four together for Manrope, colors, headings, framing and a distinct presentation purpose. | PASS |
| SR-12 | Correct master specification | All four verified as 1920 × 1080 sRGB PNGs. Export optimization preserved composed pixels. | PASS |
| SR-13 | Privacy and accurate language | No account bar, browser chrome, credentials, private paths, URLs or unsupported feature claims are visible. | PASS |
| SR-14 | Provenance and reproduction | Source routes, environment, dates, crop coordinates, captions and commands recorded above. | PASS |
| SR-15 | Preserve approved work and artifacts | Before and after Nexora and Field Guide snapshots matched. Production tracked files and all three existing production ZIP hashes matched. The pre-existing Core version difference is recorded above. | PASS |

The developer formally accepted all four final compositions without further
changes, including SR-01 through SR-15.
