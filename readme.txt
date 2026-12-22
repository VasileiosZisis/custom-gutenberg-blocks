=== Custom Gutenberg Blocks ===
Tags: blocks, call to action, feature card, posts grid
Requires at least: 6.8
Requires PHP: 8.3
Stable tag: 0.2.0
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/old-licenses/gpl-2.0.html

Four native Gutenberg blocks by Vasilis Zisis.

== Description ==

* Call to Action adds a heading, supporting text, and an optional link.
* Feature Card pairs a short feature description with an optional image and link.
* Dynamic Posts Grid lists published posts or a public custom post type using server-rendered cards.
* Featured Content Grid showcases standard WordPress posts in a featured or uniform layout.

For Featured Content Grid, use Content settings to filter by category and choose the count and sort order. Featured article can select the first eligible result automatically or promote a post from the current results. An unavailable manual choice falls back to the first result and retains the saved choice. Appearance offers featured and uniform layouts and Compact and Detailed card presets. Detailed cards use an authored excerpt or generate a short excerpt from stored prose.

The grid updates when eligible posts change. Cards can appear without featured images, and the public grid is omitted when no posts match.

Membership and content-restriction plugins may require site-specific checks before using their post types in the grid.

== Installation ==

1. In WordPress, go to Plugins > Add Plugin > Upload Plugin and select the installable ZIP.
2. Activate Custom Gutenberg Blocks.
3. Use the block inserter to add Call to Action, Feature Card, Dynamic Posts Grid, or Featured Content Grid.

Source and build instructions are available at https://github.com/VasileiosZisis/custom-gutenberg-blocks.

== Changelog ==

= 0.2.0 =
* Added Featured Content Grid with native editor preview, responsive layouts, and automatic excerpts.
* Improved keyboard focus during preview retry and preserved reading order in excerpts from Quote blocks.
* Enforced PHP LF checkouts and disabled npm lifecycle scripts during CI dependency installation.

= 0.1.0 =
* Initial version.
