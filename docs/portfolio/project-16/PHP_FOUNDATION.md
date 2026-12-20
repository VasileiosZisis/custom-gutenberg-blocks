# Featured Content Grid PHP foundation

Stage 5B registers `vz-blocks/featured-content-grid` through the plugin's
generated API v3 metadata collection. The JavaScript entry point saves no
HTML. The edit component shows a translated placeholder. The block has
separate editor and shared styles and no frontend script. The development
archive uses the existing plugin version, 0.1.0.

## Stored attributes

| Attribute | Type | Default | Server rule |
| --- | --- | --- | --- |
| `sectionHeading` | string | `Latest insights` | Plain text, at most 120 characters. PHP translates the default. |
| `sectionDescription` | string | Empty | Plain text, at most 300 characters. |
| `categoryId` | integer | `0` | Omitted or explicit zero queries all categories. Positive IDs must resolve to a category term. Malformed or unavailable selections produce no results. |
| `postsPerPage` | integer | `3` | One of 3, 5, or 7. |
| `order` | string | `desc` | `asc` or `desc`. |
| `featuredMode` | string | `auto` | `auto` or `manual`. |
| `featuredPostId` | integer | `0` | Non-negative. Only an ID in the current result set can be selected. |
| `layout` | string | `featured` | `featured` or `grid`. |
| `cardDetails` | string | `detailed` | `compact` or `detailed`. |

PHP validates the parsed delimiter attributes before Core's metadata defaults
can mask a malformed category. It validates UTF-8 before trimming text and
escapes text again at output. Other malformed attributes use the defaults.
Custom HTML editing is disabled.

## Query and selection

Each valid render makes one secondary `WP_Query` for standard published
posts with `has_password` set to false, `posts_per_page` set to the validated
count, and `orderby` set to publication date followed by post ID in the same
direction. It ignores sticky promotion, skips pagination totals, and retains
Core's normal metadata and taxonomy cache settings. `category__in` limits a
filtered query to direct category membership. The helper also checks type,
status, password, and selected-term membership on returned posts and passes
post objects explicitly to rendering functions.

The featured layout picks the first eligible item in automatic mode. In
manual mode it picks the saved ID if present in the same bounded result set
and falls back to the first result otherwise. The selected item is removed
from the supporting sequence. The primary composition includes up to two
supporting posts and the secondary grid contains the rest. The uniform layout
uses the original query order. Neither layout rewrites stored settings.
Empty public results produce no markup. Partial results use only available
articles and populated groups.

## Rendering

An optional section header contains the plain-text heading and description.
With a section heading, the wrapper is a section with an `h2` and cards use
`h3`. With a blank heading the wrapper is a div and cards use `h2`. These
heading levels are fixed. Each card uses an article with a single title link
when the HTTP(S) permalink is usable. Untitled posts use a translated label.
Only the selected editorial card receives the translated featured indicator.

Both presets show a usable Core attachment image and category label when
available. Core supplies responsive image attributes and stored alt text.
Invalid attachment records or unusable image URLs are omitted. The active
category supplies the label when filtering. Otherwise the lowest attached
category term ID wins. Detailed cards add a localized date in a `time`
element and up to 220 characters of plain text from the authored excerpt.
Empty excerpts are omitted. This keeps card rendering independent of
shortcodes and blocks in post content. Compact cards omit the date and excerpt.

## Core preview contract

Use the authenticated Core block-renderer route for the current host post,
with edit context and a transient query parameter. A JSON POST can carry the
block attributes and the WordPress editor nonce. The parameter belongs in the
query string.

```text
POST /wp/v2/block-renderer/vz-blocks/featured-content-grid
     ?context=edit&post_id=123&vz_featured_grid_editor_preview=1
```

Core returns its normal JSON response with a `rendered` HTML string. In this
request context the string starts with a hidden element carrying an array of
`{ id, title }` records in original query order. For example:

```html
<div hidden data-vz-featured-grid-candidates="[{&quot;id&quot;:42,&quot;title&quot;:&quot;Field notes&quot;}]"></div>
```

The same bounded result set drives both cards and records. An empty preview
includes the element with `[]`. The titles use the same normalized display
text as the cards, whose preview links are suppressed. Layout, detail preset,
and featured reordering leave the records unchanged. Ordinary frontend
rendering and Core renderer requests without the edit opt-in omit the element.

The plugin marks only this block during the matched Core renderer callback,
after WordPress authorizes the request. The temporary block-context filter
is removed even if rendering throws. The opt-in is absent from stored
attributes. Core validates the route payload, and PHP rejects a noninteger
category in JSON even when Core could coerce it to zero.

In Stage 5C, use Core Data for category selection and a small adapter around
`wp.apiFetch` for a single preview request per settled settings state.
Parse the marker from an inert document and validate its JSON as an ordered
array of integer IDs and string titles. Use the same response for the editor
cards. Keep the candidate list and preview tied to the latest settings by
canceling or ignoring obsolete requests, and treat a missing marker as an
unexpected response. The WordPress 6.8 default `ServerSideRender` component
does not provide a supported callback for the rendered response. The Core
route already supplies the required data, so a custom endpoint is unnecessary.

## Verification scope

`npm run test:integration` runs the existing Dynamic Posts Grid fixture and
the Featured Content Grid fixture in wp-env. The new fixture covers metadata,
malformed and Unicode input, exclusions, direct membership, both sort
directions and ties, one content query, layout grouping, manual fallback and
restoration, semantic markup, presets, attachment metadata, and permissions
and candidate parity through the real Core REST dispatch. The release
workflow runs both fixtures on its separate installed ZIP site. Stage 5B
passed 106 new integration assertions on both the source-mounted and
installed ZIP sites using WordPress 6.8 and PHP 8.3.38. The source-mounted
site also passed the four existing Playwright regressions. A focused
Chromium smoke check on the ZIP site confirmed editor registration, empty
save HTML, and a cookie- and nonce-authenticated POST to the Core renderer.

The Stage 5B editor is a registration placeholder. The full Inspector,
category and manual selection UI, editor adapter, responsive design, and
dedicated new-block browser suite belong to subsequent stages.
