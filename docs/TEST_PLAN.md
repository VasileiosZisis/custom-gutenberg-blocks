# Test plan

## Status and release matrix

This is the release coverage plan. Refer to the implementation plan for
executed checks. Use a clean WordPress install with Core's
block editor, a production build, and the Gutenberg plugin inactive. Record
the exact core and PHP patch versions, theme, browser, release commit, and
result. The [environment inspection](IMPLEMENTATION_PLAN.md#repository-and-environment-inspection)
records the checks that ran during planning.

| Environment | Coverage |
| --- | --- |
| Minimum branch, initially WordPress 6.8.13 | PHP and Chromium integration on PHP 8.3 and 8.4. |
| Current branch, initially WordPress 7.1.5 | PHP and Chromium integration on PHP 8.3, 8.4, and 8.5. ZIP smoke on a separate current stack before release. |
| Exact declared WordPress floor, 6.8 initial release | PHP and Chromium integration and a separate ZIP installation on PHP 8.3. |
| Theme and browser coverage | One bundled block theme and one representative classic theme. Run keyboard and responsive smoke in Chromium, Firefox, and Safari/WebKit. Record the browser or engine and stack used. |

Review current stable versions before release and update matrix pins
deliberately. Use the oldest supported PHP in the minimum smoke job. Advise
users to run the latest patched versions of supported WordPress/PHP branches.
Use only a disposable environment for historical exact-floor tests.
[WordPress release archive](https://wordpress.org/download/releases/).

The [QA report](QA_REPORT.md) records the current matrix by exact Core/PHP
version and separates executed results from manual verification. Use
`WP_BASE_URL` to target the disposable site in the browser suite.

## Fixtures

Use synthetic posts with deterministic dates, titles, IDs, and statuses.
Include a date tie, a title tie, a sticky post, a titleless post, drafts,
pending posts, a future post, a private post, a password-protected published
post, a trashed post, regular published posts, and more than 12 matches.
Include rows with and without manually authored excerpts and featured
images. Give restricted fixtures recognizable titles that can be asserted
absent from public and authenticated previews.

Register test-only custom post types for a public queryable type with a REST
route, a public queryable type without a REST route, a public type that is not
publicly queryable, and a private type. Give each fixture type published
entries. Exercise a stored selection after removing or changing the visibility
of its type. Keep all fixture declarations and seed data in tests.

Use two small locally owned images with dimensions, one with meaningful
alt text. Include a subscriber, an author, and an administrator. Browser
tests should create their own posts, use labels and roles to find editor
controls, and wait for render state changes rather than fixed delays.
Keep fixture cleanup confined to disposable test instances.

## Automated checks

| Layer | Planned assertions |
| --- | --- |
| Lint and build | JS, SCSS, and PHP linters pass. Production build starts clean. Exactly three manifest entries match their source metadata and shipped asset paths. The dynamic template and dependency manifests exist. |
| JavaScript unit | Verify allowed and rejected link and media URL schemes, media fragment rejection, and deterministic normalization. |
| PHP integration | WordPress registers all three blocks. A valid block works through `do_blocks()`. Verify source eligibility, stale slugs, defaults, booleans, enum fallback, and clamping for 1, 12, below/above bounds and malformed values. Assert the selected post type, ordering and tie-breaking, status/password limits, repeated grids, and unchanged global post. |
| PHP markup | Check the semantic wrapper and list, valid heading levels, title fallback, links, localized dates, optional escaped excerpts, and images with usable responsive attributes. Assert an empty string for invalid sources and zero eligible results. Verify attribute and text escaping with benign punctuation and invalid URL fixtures. |
| Editor E2E | Insert, duplicate, independently edit, save and reopen the blocks. Verify anonymous frontend output and refreshed grid results after publishing a matching source. Exercise keyboard link editing, image replacement and decorative alt, unavailable-source recovery, and loading/empty/error live-region messages. Run axe against the rendered blocks. |
| Asset smoke | Verify shared styles apply in the editor canvas and frontend, editor-only controls load in the editor, and the plugin's editor JS and editor-only CSS aren’t loaded on the frontend. Verify all metadata file references resolve and dependencies load on the minimum WordPress release. |

Run the planned commands below after implementation, with the separate
`.wp-env.test.json` configuration and test data provisioned by the suite.
The integration script invokes `wp-env run cli` with the test config and
plugin working directory, then runs the PHP fixture assertions through
WP-CLI. Browser tests use the configured test site URL.

```sh
npm run lint
composer lint
npm run build
npm run test:unit
npm run wp-env -- start --config=.wp-env.test.json
npm run test:integration
npm run test:e2e
npm run wp-env -- stop --config=.wp-env.test.json
```

In CI capture logs and browser traces before stopping a failed job. For
legitimate static format changes, verify the historical saved fixtures still
open without block validation errors and can be resaved in the latest format.
Record any skipped coverage alongside executed checks.

## Functional acceptance

### Call to Action

- Insert an empty block, populate its heading and paragraph, and set a label
  and destination. Save and reopen. Check that permitted inline formatting
  and the link survive and the frontend uses a semantic heading and anchor.
- Save with a label only, then with a destination only. Reopen and complete
  each pair. A partial pair has no public link. An invalid destination is
  rejected and never becomes a clickable anchor.
- Verify empty content produces no visibly styled panel, and a long heading,
  long label, or narrow column wraps without overflow.
- Change background/text colors and toolbar alignment. Verify static output
  and reopen the editor to confirm the settings were retained.

### Feature Card

- Select, replace, and remove an image. Verify dimensions, chosen alt text,
  and an explicitly blank decorative alt. Save and reopen for each major
  state. Check behavior with a missing media item, a link without an image,
  and an image without a link.
- Switch each heading level, image position, and tone. Confirm actual markup
  and editor/frontend appearance. Verify matching visual and reading order
  when the card stacks and when direction is RTL.
- Verify informative versus decorative images through the accessible tree,
  and ensure the anchor has a usable accessible name.
- Set a native background and border radius with a feature accent selected.
  Verify all appearance settings persist and the accent stays independent.
  The block-theme browser run also sets radius through the native Inspector
  and verifies it after reopening. Twenty Twenty-One disables that control.
  Use `WP_CLASSIC_THEME=true` on that fixture to retain the separate
  serialization assertion and the rest of the browser coverage.

### Dynamic Posts Grid

- Select Posts and both eligible custom types. Verify hidden types cannot be
  selected. Change count, sort, columns, heading level, and the three display
  toggles. Compare editor and frontend items, order, and optional output.
- Confirm authenticated preview and anonymous frontend exclude private,
  unpublished, trashed, and password-protected content, including when a
  logged-in editor could otherwise read those posts.
- Publish, edit, and unpublish a matching entry. Verify the grid updates
  without resaving its host. Check the last item removed and source type
  unavailable cases. Reopen a stale source, select a replacement, and confirm
  recovery after save.
- Simulate an interrupted or denied render request. The error is visible,
  screen readers can identify the status, and controls and saving remain usable.
  Change query settings rapidly and confirm the last selection wins. Use a
  permitted author editing their own post, and check that a user without
  edit permission cannot obtain an editor preview through the Core endpoint.
- For a populated preview, assert that the list and its post headings are
  readable, no preview titles have a link role or href, and keyboard and
  middle-click interactions leave the editor available. On the public page,
  assert a named, focusable link points to the specific published fixture.
  Leave an earlier renderer response in flight while selecting a new heading
  level and verify the final level still renders when the earlier request
  finishes. Verify ordinary rendering through the REST posts endpoint and
  unmarked Core renderer calls retain public links.

## Manual accessibility and layout

- Exercise inspector, toolbar, media modal, and link popover by keyboard.
  Verify focus return after dismissal, visible focus on the frontend link,
  and no inaccessible duplicate preview controls.
- Inspect screen-reader output for native labels, editor status, heading
  hierarchy, list semantics, link names, and decorative or informative images.
- Check visual contrast for all shipped appearances, including focus and link
  states. Test a narrow container at about 320 CSS pixels, a wide layout, a
  nested column, and 200% zoom. Verify reflow without horizontal scrolling,
  sensible RTL layout, and predictable tab order.
- Switch to an RTL locale and test a small translation catalog to verify
  PHP, JS, and metadata strings load through WordPress. Distinguish translated
  UI from editor-authored content.

### Reproducible RTL check

1. Use a disposable site with the release candidate, a bundled block theme,
   at least two published posts, and a page with a CTA, an image-first Feature
   Card set to **Beside text**, and a three-column grid.
2. Run `wp language core install ar --activate` in that site. Reload the
   public page in a new browser session and verify its `html[dir="rtl"]`.
3. Use a viewport wide enough for the Feature Card and grid containers.
   Verify the Feature Card's image and the grid's first item start on the
   right while the DOM order remains unchanged. Check the three shared RTL
   stylesheet handles or their inline style contents in DevTools.
4. Set the viewport to 320 CSS pixels. Verify the layout stacks, the grid
   displays one column, and `document.documentElement.scrollWidth` is no
   greater than `document.documentElement.clientWidth`. Switch the disposable
   site back to its original locale when finished.

## Release smoke test

CI checks the generated ZIP at the floor using `.wp-env.package.json`.
Record the workflow run, inner ZIP SHA-256, and the separate upload and
lifecycle outcome on both required stacks for the final candidate.

1. Download the `installable-plugin` artifact for the candidate commit and
   extract the original inner ZIP. Use a local `npm run package` archive
   for development checks. Inspect the release candidate for the sole
   top-level folder `custom-gutenberg-blocks/`, every expected runtime file,
   and absence of development files and dependency directories. Validate all
   metadata references against the files inside the ZIP.
2. Upload the ZIP via **Plugins → Add Plugin → Upload Plugin** on a fresh
   core-only WordPress site. Ensure the site uses only the packaged plugin
   files. Activate and check plugin name, author, header requirements, and logs.
3. Use a blank post to insert and edit all three blocks. Publish, reopen,
   and check frontend rendering, styles, and an eligible grid result.
   Repeat on the designated minimum and current stacks and retain evidence.
4. Deactivate the plugin. Confirm stored static content remains readable
   and the dynamic grid stops rendering. Reactivate and verify the same post
   renders all blocks again. Confirm the lifecycle does not create plugin
   settings or drop author content.
5. In isolated testing, verify normal WordPress activation rejects versions
   below the declared requirements. Check that a source checkout without
   built assets stays functional and surfaces the intended admin notice.
   Treat these as separate checks from installing a complete ZIP.
6. Release only after the actual installable ZIP passes and its version,
   license, tagged source, and verified compatibility notes match the release.
