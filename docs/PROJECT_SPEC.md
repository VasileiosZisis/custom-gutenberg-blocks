# Project specification

## Purpose and scope

Custom Gutenberg Blocks is a GPL-2.0-or-later WordPress plugin by Vasilis Zisis.
It demonstrates three levels of native Gutenberg development and provides a
reference for future client projects. The repository and text domain are
`custom-gutenberg-blocks`. Block names use `vz-blocks`.

The first release targets the block editor on standard single-site WordPress
installs and frontend rendering under a representative block theme and classic
theme. It uses WordPress's Block API, JavaScript and React through official
WordPress packages, PHP, SCSS, and `@wordpress/scripts`. WordPress core provides
the editor, Media Library, and REST block-renderer endpoint. The release scope
excludes third-party page builders, admin dashboards, licensing services,
external APIs, analytics, authentication, premium features, and plugin-owned
database tables or settings. Full Site Editor workflows, multisite, arbitrary
theme/plugin combinations, and headless rendering are outside the initial
verification scope.

## Declared compatibility

| Area | Target |
| --- | --- |
| WordPress | Minimum 6.8. Test the initial release at the floor and the latest patches of the floor and current branches. |
| PHP | Minimum 8.3. Target PHP 8.3 and 8.4 on WordPress 6.8, and PHP 8.3–8.5 on the current Core series. |
| Authoring | Core block editor, with core packages supplied by WordPress and the Gutenberg plugin inactive. |
| Development | Node.js 24 LTS, npm and Composer lockfiles, Docker with Compose, and a project-local `@wordpress/env` package. |

As of 2026-12-06 the WordPress release archive lists 7.1.5 as current and
6.8.13 as the latest 6.8 patch. WordPress 6.8 provides metadata collection
registration, the default `ServerSideRender` component, and the editor
controls used here. The named preview hook is absent from the shipped 6.8
bundle. PHP 8.3 is the security-maintained floor. Core's compatibility table
lists PHP 8.3 and 8.4 for WordPress 6.8. Refresh the matrix before release and
claim compatibility for tested configurations. [WordPress releases](https://wordpress.org/download/releases/),
[WordPress requirements](https://wordpress.org/about/requirements/),
[Core PHP compatibility](https://make.wordpress.org/core/handbook/references/php-compatibility-and-wordpress-versions/),
[PHP support dates](https://www.php.net/supported-versions.php),
[block registration](https://developer.wordpress.org/block-editor/getting-started/fundamentals/registration-of-a-block/),
[Core 6.8 preview bundle](https://core.svn.wordpress.org/tags/6.8/wp-includes/js/dist/server-side-render.js),
[Node.js release schedule](https://nodejs.org/en/about/previous-releases).

## Shared editor and frontend behavior

- Each block has a title, description, icon, keywords, a standard inserter
  category, and scoped shared styles. Use editor-only styles for controls and
  placeholders. Translate UI and fallback strings in metadata, JavaScript, and PHP.
- Support keyboard operation, visible focus, sufficient contrast, and a
  responsive layout that wraps long text and stacks in narrow containers.
  Preview layout and typography should match the frontend within each theme's
  available content width.
- Both static blocks save authored text as HTML via `RichText.Content` and use
  plain-text link labels. Inline heading editors have formatting disabled.
  Paragraphs allow bold and italic. Links open in the current tab.
- Link destinations accept absolute HTTP(S) URLs, root-relative paths, or
  same-document fragments. Reject malformed destinations, protocol-relative
  paths, and other schemes. Incomplete label/destination pairs remain editable
  after reload. Render a link only when both values are usable.
- The tables below describe plugin-owned attributes. WordPress handles standard
  block attributes. Disable HTML editing for all three custom blocks.

## Call to Action

**Block name:** `vz-blocks/call-to-action`. A heading, supporting paragraph,
and optional button-styled link.

| Attribute | Type and default | Storage and control |
| --- | --- | --- |
| `heading` | string, empty | HTML of the stable heading selector. Inline `RichText`. |
| `body` | string, empty | HTML of the stable paragraph selector. Inline `RichText`. |
| `linkLabel` | string, empty | Block delimiter. Labeled `TextControl`. |
| `linkUrl` | string, empty | Block delimiter. `LinkControl` in a labeled editor popover. |
| `textAlignment` | string, unset | Block delimiter. Core `AlignmentToolbar` for left, center, and right. Unset aligns to the reading start. |

Static `save()` emits a wrapper with an `h2` and paragraph when authored, plus
an anchor when the link is complete. Editor help describes where an `h2` fits
in the document hierarchy. The empty editor shows prompts, and an empty
published block has no visible text, link, or panel styling.
Core's color supports provide background and text colors to allow matching
contrast choices. Edited alignment and colors persist through static save.

**Acceptance.** Authors can insert, edit, publish, and reopen without a block
validation warning. Formatting and accepted URLs persist. The anchor is
keyboard reachable with a visible focus style. Empty and invalid destinations
yield no clickable element, and a saved partial pair can be completed later.

## Feature Card

**Block name:** `vz-blocks/feature-card`. A standalone feature summary with
optional image and link, plus native layout and appearance controls.

| Attribute | Type and default | Storage and control |
| --- | --- | --- |
| `heading`, `body` | strings, empty | HTML from stable class selectors. Inline `RichText`. |
| `headingLevel` | integer, 3 | Delimiter. `SelectControl` for `h2` through `h6`. |
| `mediaId`, `mediaUrl` | integer 0, string empty | Delimiter. `MediaUpload` and `MediaUploadCheck` for image selection, replacement, and removal. |
| `mediaAlt` | string, empty | Delimiter. Text control initialized from the Media Library on selection. A blank value marks the image decorative. |
| `mediaWidth`, `mediaHeight` | integers, 0 | Delimiter. Populate from the selected image source when provided. |
| `imagePosition` | string, `top` | Delimiter. `SelectControl` for `top` or `start`. |
| `tone` | string, `neutral` | Delimiter. `SelectControl` for `neutral` or `accent`. |
| `linkLabel`, `linkUrl` | strings, empty | Delimiter. Labeled text and link controls as in Call to Action. |

Use `InspectorControls` for image alt text, layout, heading level, and
appearance. Static `save()` uses the stored image URL and alt text. It emits
positive width and height when both are available, and omits the image when
removed or unusable. Image and link are independent. Shared styles stack the
image above text in a narrow container in both layouts, and `start` follows
the site's reading direction.
Core's Color and Border panels provide background, text color, and radius.
The accent choice changes the border and shadow, so it remains independent
of an author-selected surface color.

**Acceptance.** Authors can add, replace, and remove an image, override its alt
text, and change heading level, position, and tone. Those settings survive
save/reload. Removing an image clears its stored fields. The card works with
text alone, with a decorative image, and with an optional link. Layout and
reading order hold at narrow widths and in RTL.

## Dynamic Posts Grid

**Block name:** `vz-blocks/dynamic-posts-grid`. Displays a bounded list of
recent or ordered posts from one source. All attributes live in the block
delimiter. Metadata supplies defaults for omitted values.

| Attribute | Type and default | Editor control and allowed values |
| --- | --- | --- |
| `postType` | string, `post` | `SelectControl` for Posts or one eligible registered custom post type. |
| `postsPerPage` | integer, 6 | `RangeControl` for 1 to 12 items. |
| `columns` | integer, 3 | `RangeControl` for 1 to 4 maximum columns. |
| `orderBy` | string, `date` | `SelectControl` for `date` or `title`. |
| `order` | string, `desc` | `SelectControl` for `asc` or `desc`. |
| `headingLevel` | integer, 3 | `SelectControl` for card headings from `h2` through `h6`. |
| `showImage` | boolean, true | `ToggleControl` for featured images. |
| `showDate` | boolean, true | `ToggleControl` for publication dates. |
| `showExcerpt` | boolean, false | `ToggleControl` for manually authored excerpts. |

Use `InspectorControls` with query and display panels. Posts and eligible
custom types are discovered in PHP. An eligible custom type is registered,
non-built-in, public, and publicly queryable through WordPress. REST exposure
is optional for a custom type. PHP displays only published, password-free
records, ignoring sticky promotion. Date/title ties use post ID in the
selected direction. A published host post may appear when it matches the query.
Sites with membership or content-restriction plugins should check the
visibility rules of their chosen source types in context.
Release scope ends at one post type per block, a bounded count, and basic
ordering. Pagination, filters, taxonomies, and custom field output are
outside scope.

`save()` returns `null`. The PHP template outputs a semantic list with a
linked heading per item and a localized fallback for untitled posts. Dates use
`time` with a machine-readable value. Optional thumbnails use attachment
metadata, including alt text when present. Optional excerpts use plain text
from the authored excerpt and are omitted when absent. Missing images and
omitted fields leave no placeholder markup. Shared styling adapts from one
column up to the configured maximum as the container grows.

**Acceptance.** The editor shows loading, an actionable error, an unavailable
source, or an empty-state message as appropriate. Controls remain usable.
No eligible results or a removed/ineligible source produce no public markup.
A saved unavailable source stays selected until the editor changes it.
Publishing, updating, or unpublishing a source item changes the live grid
without editing the host post, subject to normal site caching. Only eligible
public records appear, ordered and limited as configured.

## Adopted decisions

- WordPress 6.8 and PHP 8.3 are the declared initial floors. The test matrix
  follows Core's PHP support per WordPress branch.
- Keep the initial grid at one source and at most 12 posts. Include eligible
  CPTs without REST exposure, preserve an unavailable selection in the editor,
  and hide empty grids publicly.
- Use the core block-renderer endpoint for a PHP-accurate editor preview.
  Validate preview behavior for normal author roles before release.
- Prepare an installable ZIP for a future versioned repository release with a
  matching source tag. Publication awaits approval.
