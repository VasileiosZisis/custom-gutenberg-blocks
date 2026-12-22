# Project 16 portfolio screenshots

The owner approved all four 1920 × 1080 PNG masters with embedded sRGB
profiles for **Custom Dynamic WordPress Gutenberg Content Block**. The gallery
shows the real Featured Content Grid in Nexora, the fictional consultancy
demo. Article photography comes from the approved demo. [Asset credits](ASSET_CREDITS.md)

## Capture provenance

Captured December 22, 2026 in Microsoft Edge 159.0.4402.72 with Playwright
1.65.2. A loopback-only copy of the Nexora site ran WordPress 6.8, PHP 8.3.38,
Twenty Twenty-Five 1.2 and the published Custom Gutenberg Blocks 0.2.0 ZIP.
The installed plugin's 37 files matched the release archive byte for byte.
The ZIP SHA-256 was
`742c6f88faddc75e5c6eadfb1a1141e153792677e1b0ac1e9ff388edd9404680`.
The original Nexora containers remained stopped. [Published release](https://github.com/VasileiosZisis/custom-gutenberg-blocks/releases/tag/v0.2.0)

The [frontend](http://localhost:8963/insights/) used signed-out contexts.
The [Gutenberg editor](http://localhost:8963/wp-admin/post.php?post=31&action=edit)
used an isolated signed-in context. Both ran at 100% zoom and DPR 2. Page 31
used **Latest insights**, All categories, three newest articles, Automatic
selection, Featured editorial layout and Detailed cards. The editor frame
shows the selected block, its rendered preview, native toolbar and settled
Inspector controls.

## Gallery masters

Crop coordinates are `x, y, width, height` in CSS pixels from the top left
of each raw capture. Multiply by two for the raw PNG pixel coordinates.

| Master | Purpose | Raw source and CSS viewport | Crop |
| --- | --- | --- | --- |
| [01-dynamic-gutenberg-content-block.png](screenshots/01-dynamic-gutenberg-content-block.png) | Cover with the featured article and both supporting cards | `desktop-before.png` at 1440 × 1000 | `124, 410, 1192, 806` |
| [02-configure-directly-in-gutenberg.png](screenshots/02-configure-directly-in-gutenberg.png) | Native preview with Category, Article count, Sort order, Featured selection, Layout and Card details | `gutenberg-selected.png` at 1440 × 1050 | `0, 0, 1440, 958` |
| [03-real-wordpress-data-dynamic-results.png](screenshots/03-real-wordpress-data-dynamic-results.png) | Equal before and after frames show the new featured article and reordered supporting cards | `desktop-before.png` and `desktop-after.png`, both at 1440 × 1000 | `124, 410, 1192, 831` in both |
| [04-built-for-every-screen.png](screenshots/04-built-for-every-screen.png) | Desktop editorial layout alongside a single-column mobile view | `desktop-before.png` at 1440 × 1000 and `mobile-before.png` at 390 × 844 | Desktop `124, 410, 1192, 806`. Mobile `0, 639, 390, 596`. |

The composition follows Project 15 with Manrope, a pale mint canvas
(`#EDF4F1`), navy titles (`#10243B`), muted blue labels (`#254E63`) and
12 px rounded frames. Edge composed the frames using proportional crops of
the original browser captures. Titles, captions, background and framing
sit outside the captured interface. Pillow exported lossless PNGs with an
embedded sRGB profile and verified that export preserved the composed pixels.
Visual review included reduced previews and a centered 4:3 cover crop.
[Project 15 presentation](../project-15/SCREENSHOTS.md)

| Master | Bytes | SHA-256 |
| --- | ---: | --- |
| 01 | 684,259 | `2dffd25b6342dd85fd2d14eea46576feb3aebb16229def3f76a97a5e3b4c7b5a` |
| 02 | 550,938 | `30e5e30dde2d40704cdd43cb9cb691beb22be036981489899974fcdc4d3ffa8d` |
| 03 | 752,363 | `9d016d7be766075cd3d1fce4268aa48864a99b1744ef06658e189d1a3be8ff62` |
| 04 | 871,126 | `1c7defbe3973f29c1fd1fcc734374d050f968af1b73f9d7b6a586463b8c61a8e` |

## Dynamic publication and restoration

The baseline showed **Building a More Resilient Business**,
**Creating Smarter Workflows** and **Planning Digital Transformation**.
Publishing article 26, **Turning Business Insights into Action**, on the
copy moved it into the featured position. The original featured article and
**Creating Smarter Workflows** became the supporting cards. Page 31's stored
record matched the baseline during publication and after restoration,
including its content hash and local/GMT modification time of
`2026-12-20 13:52:43`. The editor was opened without saving.

The fixture restored article 26 to draft. Its local and GMT publication
dates matched `2026-12-19 12:00:00`, and its local and GMT modification
times matched `2026-12-20 14:40:15`. The full records for all eight articles
and page 31, the editor lock and scheduled publication state matched the
baseline. The original three-card selection returned after reloading.

Raw captures and the capture, composition, master and restoration evidence
remain in the ignored `.local-tools/stage-8/` directory.
