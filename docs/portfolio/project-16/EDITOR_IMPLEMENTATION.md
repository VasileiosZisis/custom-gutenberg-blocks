# Featured Content Grid editor implementation

Stage 5C replaces the registration placeholder with Gutenberg controls while
retaining API version 3, the nine stored attributes, and the dynamic save
contract. The public block still renders in PHP.

## Editor and Inspector

`edit.js` gets the current host post ID from the Core editor store, mounts the
inline header and preview, and passes preview candidates to the Inspector.
`inspector.js` renders three native panels.

| Panel | Controls |
| --- | --- |
| Content settings | Category, Article count, Sort order |
| Featured article | Automatic or manual mode and a conditional Eligible article selector |
| Appearance | Featured editorial or Uniform grid layout, Compact or Detailed card details |

Category, article count, and manual article controls convert native select
values to integers before updating attributes. The featured panel explains
automatic fallback and hides the mode and article controls in the uniform
layout. Changing layout or mode preserves the saved article ID. The
appearance help describes which fields each card preset displays.

The inline header uses two native `PlainText` controls with accessible
names. Heading edits normalize line breaks to spaces. The heading and
description accept up to 120 and 300 Unicode code points respectively.
Empty values stay empty, and editor placeholders are UI only. Both inputs
stay mounted while the cards refresh and use Gutenberg attribute updates for
editing history. Normal copy edits stay local to the header. Changing
whether the heading is present triggers a preview so PHP can use the
appropriate heading levels for the cards.

## Categories

`category-control.js` reads `taxonomy/category` through the Core Data store.
`category-data.js` walks pages of up to 100 records in ascending term ID
order. It requests IDs and names, keeps empty categories, and deduplicates
IDs. WordPress 6.8 Core Data does not retain the taxonomy endpoint's totals,
so a full page triggers the next bounded request. A short or empty page
confirms completion. A full page that adds no IDs surfaces an error.
The queries use view context so editors who can assign categories can read
the picker even without permission to edit taxonomy terms.
Each request uses an explicit REST offset to give it a separate Core Data
cache entry. This lets the picker distinguish a failed request from a
successfully resolved empty page, even when Core does not propagate the
resolver error. Requests are sequential and reuse the store cache across
block instances.

The control decodes HTML entities as text, sorts options by name with an ID
tie-break, and appends the term ID to duplicate labels. The saved ID stays
selected during page loading or errors. A later-page term can be unknown to
the picker while the article preview already has enough information to query.
A missing saved term is reported as unavailable after all accessible pages
resolve. The editor can retry the failed page or explicitly choose another
category or All categories. A failed page never changes stored data.

## Core preview protocol

The request is a JSON POST to Core's block-renderer route:

```text
/wp/v2/block-renderer/vz-blocks/featured-content-grid
?context=edit&post_id=<current host ID>&vz_featured_grid_editor_preview=1
```

`@wordpress/api-fetch` supplies the current REST root and authentication
middleware. The JSON body contains the query and card settings. It omits
description copy and sends an empty heading only when the inline heading
is blank. PHP remains authoritative for eligibility and grouping.

`preview-response.js` parses the Core `rendered` string inside a detached
template. It requires one hidden candidate marker and validates its JSON as
an ordered array of unique positive safe integer IDs and string titles,
bounded by the requested count and seven articles. The renderer's marked
article region is required when the set is nonempty. The parser removes
the metadata marker and allows only the expected noninteractive elements
and presentation attributes before passing the region to WordPress
`RawHTML`. Native select options receive candidate titles as text. Valid
empty responses have an empty candidate array and no article region.
Contract errors use the same recoverable state as request errors.

Stage 5B's editor-context renderer omitted title links but included the
public-style header. Stage 5C omits that header in the opted-in response and
adds `data-vz-featured-grid-preview="articles"` to its article wrapper.
The candidate marker, public markup, and query remain compatible. The PHP
fixture now checks both sides of this separation.

## Request lifecycle and selection

`use-featured-grid-preview.js` keeps results and lifecycle state per block.
`preview-request.js` constructs deterministic request settings and an
eligibility key consisting of host ID, category ID, count, and order. The
first request for a host and an explicit retry start immediately. Other
relevant changes wait 300 ms. Layout, card details, featured settings, and
heading presence affect the rendered request but leave eligibility unchanged.

A layout-effect cleanup invalidates the previous generation when settings
commit, including while its replacement is still debouncing, and aborts
in-flight work or clears the pending timer. Each schedule guards both
success and failure with its own active identity. The same cleanup runs on
unmount. A successful response commits its HTML and ordered candidates in
one result. Previous cards can stay visible during refresh or after an error.
Only candidates whose eligibility key still matches the editor settings
can populate the manual selector.

Manual mode with a zero ID shows a prompt. A saved ID that disappears from a
confirmed set stays stored and is shown as unavailable. When it qualifies
again, the selector restores it from the stored ID. A pending query
disables the selector and avoids a stale unavailable notice. Presentation
refreshes keep the selector available when eligibility is still confirmed.

Native controls supply their own labels, focus, and keyboard behavior. The
preview announces loading, refreshing, and empty states through a status
region. A non-dismissible error notice provides Retry preview and leaves
editing and saving available. Article previews contain no title links
or keyboard focus stops.

## Build and verification scope

The editor uses the WordPress Core handles for API Fetch, Block Editor,
Blocks, Components, Core Data, Data, Element, HTML Entities, and i18n.
The generated editor dependency manifest supplies them on WordPress 6.8.
The translation template includes the new interface messages. The block
continues to ship only CSS and PHP-generated markup on the frontend.

Vitest covers candidate validation, request keys, delayed and superseded
work, cancellation, category-page resolution, and Unicode truncation.
The focused Chromium suite exercises native insertion, controls and saved
attributes, real Core previews, pagination and recovery, category and
manual-selection persistence, concurrent block instances, and the public
output. The original editor tests and both PHP fixtures remain in the
repository suite. Stage 5C passed 60 unit tests. On WordPress 6.8 and PHP
8.3.38, both the source and installed ZIP passed the PHP fixtures, including
108 Featured Content Grid assertions. The source passed all seven Chromium
workflows and the separate installed ZIP passed the three new workflows.

A numeric host post ID is required for Core rendering. Contexts without
one remain in the initial preview state. The category list can remain
partially available while a large taxonomy is retrieved. Stage 5D owns the
final card visuals and responsive styling. Broader theme, browser, and
accessibility coverage remains in Stage 5E.
