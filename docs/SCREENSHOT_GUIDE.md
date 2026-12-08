# Field Guide screenshots

These are Chromium captures of the Native Plant Field Guide demonstration
running in WordPress with Twenty Twenty-Five. The original QA editor,
desktop, and mobile captures are preserved. The Grid Inspector and
right-to-left views were captured for this portfolio.

| File | View |
| --- | --- |
| [editor.png](screenshots/editor.png) | Saved Field Guide open in the native editor with the Feature Card selected. |
| [frontend.png](screenshots/frontend.png) | The public Field Guide at a 1440 CSS pixel viewport, with three grid columns. |
| [mobile.png](screenshots/mobile.png) | The public page at a 320 CSS pixel viewport, with one grid column and the feature image above its text. |
| [grid-inspector.png](screenshots/grid-inspector.png) | The saved page with Dynamic Posts Grid selected and both the Query and Display panels visible. Its three preview titles have no link roles. |
| [rtl.png](screenshots/rtl.png) | The same page on a disposable Arabic-locale copy. The feature starts on the right, and the original posts appear in right-to-left grid order. The authored English text is preserved. |

The Grid Inspector capture used WordPress 7.1.5 and Twenty Twenty-Five 1.5.
The running plugin files matched the verified ZIP byte for byte. The
Arabic copy used the verified ZIP and the same WordPress and theme versions.
It replaces the historical RTL capture of a separate QA page, which displayed
test post titles. The original demo page and posts were preserved.

## Reproduce the views

1. Use a disposable WordPress site with Twenty Twenty-Five and the verified
   plugin. Open the saved Field Guide with its three published botanical posts.
2. Select Feature Card or Dynamic Posts Grid in the Block tab of the editor
   sidebar. For the grid, expand Query and Display and scroll until its three
   cards and the settings are visible. Capture the editor surface.
3. Open the public page while logged out. Capture the main content at 1440
   and 320 CSS pixels. Confirm the three cards stack without horizontal
   overflow at 320 pixels.
4. On a disposable copy, activate the Arabic Core language pack. Verify
   the page has `dir="rtl"`, the feature image appears on the right, and
   the first grid item is rightmost. Capture the same public content.
5. Review the PNGs at full size for legibility and check for sign-in
   information, personal details, and unrelated content. Keep screenshots
   in this folder for documentation.

## Demonstration artwork

The original demo uploads and the corresponding theme images match the
files in the official Twenty Twenty-Five 1.5 archive. Its bundled
`readme.txt` lists all four images as CC0 or public-domain artwork.
[Published artwork credits](https://themes.svn.wordpress.org/twentytwentyfive/1.5/readme.txt) ·
[Official theme archive](https://downloads.wordpress.org/theme/twentytwentyfive.1.5.zip) ·
[Twenty Twenty-Five](https://wordpress.org/themes/twentytwentyfive/) ·
[CC0 terms](https://creativecommons.org/publicdomain/zero/1.0/).

| Theme file | Artwork credit | Rights recorded by the theme |
| --- | --- | --- |
| `botany-flowers.webp` | Botanical flowers plate, Rawpixel asset `8812207` | CC0 / public domain |
| `delphinium-flowers.webp` | Karl Blossfeldt, *Delphinium (Larkspur)*, Rawpixel asset `2224378` | CC0 / public domain |
| `flower-meadow-square.webp` | Flower meadow in Llano, Texas, Rawpixel asset `8800058` | CC0 / public domain |
| `category-cactus.webp` | Ansel Adams, detail of saguaros at Saguaro National Monument, Rawpixel asset `8799351` and the [National Archives collection](https://www.archives.gov/research/ansel-adams) | CC0 / public domain |

The screenshots show WordPress and the Field Guide as rendered. The
installable plugin ZIP excludes the screenshots and source artwork.
