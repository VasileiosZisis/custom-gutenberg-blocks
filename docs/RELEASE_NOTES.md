# Custom Gutenberg Blocks release notes

## v0.2.0 — Featured Content Grid

**Featured Content Grid** joins Call to Action, Feature Card, and Dynamic
Posts Grid. It presents standard WordPress posts with category filtering,
sorting, automatic or manual featured selection, and responsive featured
and uniform layouts. Compact cards omit the date and excerpt. Detailed
cards use an authored excerpt or safely extract a short excerpt from stored
prose. The editor preview uses the native WordPress block renderer.

Preview retry retains a predictable keyboard focus location, and automatic
excerpts preserve quotation and citation reading order. PHP checkouts use LF
and verification installs npm dependencies with lifecycle scripts disabled.

Requires **WordPress 6.8+** and **PHP 8.3+**. Upload
`custom-gutenberg-blocks-0.2.0.zip` through **Plugins → Add Plugin → Upload
Plugin**, activate it, and choose **Featured Content Grid** in the inserter.
See the [release checklist](RELEASE_CHECKLIST.md#v020-publication-gates) for
the current publication gates and artifact procedure.

## v0.1.0 — Initial Release

Custom Gutenberg Blocks adds three native blocks for building content pages
in the WordPress editor.

- **Call to Action** pairs a headline and supporting text with an optional link.
- **Feature Card** combines configurable headings, text, an optional image and
  link, and native appearance controls.
- **Dynamic Posts Grid** displays published, password-free posts from Posts or
  an eligible public custom post type. Native Inspector controls configure
  the source, ordering, count and display options.

The Call to Action and Feature Card store static HTML. The grid is rendered
in PHP and shares that template with its noninteractive editor preview.
The blocks use responsive and RTL-aware styling.

## Installation

Requires **WordPress 6.8 or newer** and **PHP 8.3 or newer**. Under **Plugins →
Add Plugin → Upload Plugin**, upload `custom-gutenberg-blocks-0.1.0.zip` and
activate **Custom Gutenberg Blocks**. The three blocks appear in the inserter.

## Verification

All eight jobs passed in the verified workflow, including the clean install
of the packaged ZIP. The same ZIP passed admin upload, PHP integration,
four Chromium tests, and deactivation/reactivation on WordPress 6.8 and
7.1.5 with PHP 8.3.37. The broader CI matrix also covered WordPress 6.8.13
with PHP 8.3 and 8.4 and WordPress 7.1.5 with PHP 8.4 and 8.5.
[Verification run](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/runs/47907378506) ·
[Exact runtime results](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/970cdc13386f8c41b72b7e96bdf15ea6c4775947/docs/QA_REPORT.md#release-remediation).

The verified package came from CI artifact **16101040098** for implementation
commit `85129118857f65ffa8599ed03a117bf870443c94`.
[Artifact record](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/runs/47907378506/artifacts/16101040098).

**SHA-256 of `custom-gutenberg-blocks-0.1.0.zip`**

```text
f6bf48231b54838a06fc99569ec2f779d03cfe78e5a90c2fcaadb522a42514ab
```

The release assets include `SHA256SUMS.txt` for verification.

## Known limitations

Verification covers the built-in block editor in the documented single-site
test matrix. Physical screen-reader testing remains manual. Membership and
content-restriction plugins need a site-specific visibility check before
their post types are used in a grid.
[Known limitations](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/970cdc13386f8c41b72b7e96bdf15ea6c4775947/docs/KNOWN_LIMITATIONS.md).

**Vasilis Zisis** · [GPL-2.0-or-later](https://github.com/VasileiosZisis/custom-gutenberg-blocks/blob/85129118857f65ffa8599ed03a117bf870443c94/LICENSE)
