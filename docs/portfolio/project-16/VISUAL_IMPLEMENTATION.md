# Featured Content Grid visual implementation

The shared block stylesheet drives the cards in the frontend and Gutenberg
preview. It scopes design tokens to the block and inherits the active
theme's font. The reusable palette uses navy `#142B39`, green `#246B57`,
mint `#DDEFE7`, section surface `#F6F8F7`, white cards, muted text `#52636D`,
and border `#DCE4E1`. The demo overrides these values inside its own scope
using the established Nexora palette, its 1160px wrapper, local Manrope,
and 14px card corners. Runtime cards use a 12px radius by default.

Headings target 36px for the section, 28px for the featured title, and
20px for supporting titles. Body text is 16px and metadata is 13px at normal
root sizing. Narrow gaps and padding are 16px. From 600px the grid uses
24px gaps and card padding. The section has a quiet surface and the cards
use a one-pixel border. Titles wrap and cards grow with their content.

## Layout

The PHP section establishes the named `vz-featured-grid` inline-size
container. One-column grids form the mobile-first base. Container rules
change its descendant layout groups at 600px and 900px.

| Layout | Below 600px | 600–899px | 900px and above |
| --- | --- | --- | --- |
| Featured primary | Featured first, followed by support | Full-width featured card, then two supporting columns when both exist | 60/40 featured and supporting tracks. Supporting cards stack in the side track. |
| Featured secondary | One column | Two columns | Two columns |
| Uniform | One column | Two columns | Three columns, query order |

The sole featured article spans the full group. A lone supporting article
spans the medium layout and occupies the side track at wide widths. At wide
widths the featured card starts at the top and retains its natural height.
Supporting cards with a usable image use a side thumbnail in the wide
primary group. Incomplete uniform rows retain their track widths and
align at the inline start. The renderer emits no public section for zero
matches, and the query and ordering policies stay in the PHP foundation.

Attachment images preserve WordPress responsive attributes and stored alt
text. CSS gives images a 16:9 crop. If WordPress does not return a usable
image, the card starts with its actual content. Detail presets share card
geometry and navigation. Compact cards omit the date and excerpt.

## Excerpts and navigation

Detailed cards first use meaningful authored excerpt text. Otherwise they
examine at most 32,000 Unicode code points of the eligible post's stored
content. A direct Core block parser reads serialization without rendering the
blocks or calling the block parser filter. Only classic prose and the
allowlisted stored paragraph, heading, list, quotation, and layout blocks
contribute fragments, with traversal bounded to 12 nesting levels.
Referenced, embed, shortcode, and other dynamic blocks are skipped.

The plain-text pass decodes entities, strips script, style, embedded media
and other nonprose containers, preserves paragraph boundaries while stripping
markup, removes shortcode syntax and paired bodies recognized by Core's
shortcode grammar, and removes bare embed URLs on their own lines.
Whitespace is normalized. A nearby word boundary is preferred when
truncating to 220 Unicode code points, including the ellipsis. Empty or
nonprose results are omitted. The fallback covers supported stored prose.
Custom blocks, deep nesting, and unusual legacy markup can be omitted or
flattened. Compact rendering skips extraction.

Cards have plain article headings and one visible **Read article** anchor
when the HTTP(S) permalink is usable. The translated accessible name
includes the visible words and the destination title. Images are outside
the anchor. The editor uses a styled text span in the same position, and
the preview parser allows that span while preserving the original candidate
and article-region contracts.

## Editor and accessibility

The opted-in server region receives shared layout rules inside the editor
canvas. The separate inline fields use matching heading and description
styles, retain their accessible labels and focus, and remain mounted during
preview refresh. The editor's available width decides its layout.

Text treatment uses semantic headings, visible underlines and keyboard
focus outlines, textual Featured status, and logical layout properties.
The default card link measures 6.33:1 against white and muted card text
measures 6.24:1. The corresponding Nexora ratios are 8.94:1 and 7.58:1.
The focused checks cover card order, overflow, navigation names, and focus.
Broader keyboard, assistive technology, RTL, and cross-browser evaluation
is reserved for Stage 5E. [Stage 5D verification](VERIFICATION.md)
