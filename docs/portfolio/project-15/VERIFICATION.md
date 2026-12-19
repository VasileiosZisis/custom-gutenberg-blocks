# Project 15 verification

The Stage 5 record covers FR-01–FR-15, NFR-01–NFR-10 and VR-01–VR-12.
The acceptance procedures and earlier evidence remain below for reference.
The current results are recorded separately.

## Requirements and Stage 5 acceptance

Use the [demo setup](DEMO_SETUP.md). Keep a disposable copy for tests that
change content, plugins, or link state. Record the WordPress, PHP, theme,
plugin and browser versions, test account role, page ID, viewport, outcome,
and evidence.

| ID | Acceptance criterion and procedure | Existing evidence |
| --- | --- | --- |
| FR-01 | Search for Call to Action in the native inserter and insert it. Confirm the empty block is editable. | Native blocks E2E |
| FR-02 | Type a heading inline. Publish and check the same text in the reopened editor and the frontend H2. | Native blocks E2E |
| FR-03 | Type supporting text inline. Publish and check the same paragraph in the editor and frontend. | Native blocks E2E |
| FR-04 | Select separate words in the supporting paragraph. Apply Bold and Italic from the native toolbar, save and reopen. Check both formatting states and frontend `strong` and `em`. | Manual native-control verification required |
| FR-05 | Enter a label in **Settings → Link → Link text**. Save and reopen. Verify the visible frontend anchor uses the label. | Native link E2E |
| FR-06 | Use **Set destination** in Link settings to assign `#contact`. Save, reopen and activate the frontend link. Check the fragment and target. | Native link E2E |
| FR-07 | Use **Styles → Color → Background** to set the secondary panel to `#EDF4F1`. Reopen and verify the saved value and frontend computed background. Confirm the primary still has the default gradient. | Native blocks E2E sets attributes. Manual native-control verification required |
| FR-08 | Use **Styles → Color → Text** to set the secondary panel to `#193E36`. Reopen and verify the value and computed text color. Confirm the primary keeps its default text color. | Native blocks E2E sets attributes. Manual native-control verification required |
| FR-09 | Use toolbar controls to select left, center and right in turn. Save and reopen each time and compare the computed frontend alignment. Restore the demo configurations on the test copy. | Native blocks E2E configures alignment programmatically. Manual native-control verification required |
| FR-10 | Inspect saved post content for both CTA delimiters and the HTML within them. Inspect the logged-out response for the matching H2, paragraph and anchor. | Native blocks E2E and historical QA |
| FR-11 | Use both CTA blocks on the same page. Change one instance on the test copy, save and reopen, and confirm the other instance retains its original values. | Manual independence check required |
| FR-12 | Publish and reopen. Check both instances' text, labels, links, colors and alignments against the setup. | Native blocks and native link E2E |
| FR-13 | Inspect the logged-out page at 1440, 768 and 320 CSS pixels. Confirm readable text, wrapped content, usable links and stacked service columns at mobile width. | Historical Field Guide QA |
| FR-14 | Compare both editor panels with the logged-out page at comparable content widths. Check color, typography, spacing, alignment and the button's appearance. | Historical Field Guide QA. Manual comparison for this page required |
| FR-15 | Confirm the frontend anchor appears with a valid destination and nonblank label. Run the link-state cases below. | Native link E2E and URL unit tests cover parts of the matrix |
| NFR-01 | Use Core Gutenberg with the CTA plugin and Twenty Twenty-Five on a clean site. Verify authoring and rendering without a page builder. | Historical clean-install QA |
| NFR-02 | At 320 CSS pixels, compare document scroll width with viewport width and check the page has no horizontal scrollbar. | Historical Field Guide QA |
| NFR-03 | Inspect the page H1, the CTA H2 elements and the named anchors with matching hrefs. | Historical Field Guide QA |
| NFR-04 | Use Tab, Shift+Tab, Enter and Escape on the editor controls. On the frontend, tab to each link, check visible focus and activate with Enter. | Historical frontend focus QA. Manual editor keyboard verification required |
| NFR-05 | Sample computed heading, body and button foreground and background colors on both instances, including the lightest gradient point and button hover. Record at least 4.5:1 for normal text and 3:1 for large text. | Historical default palette QA. Verify both configurations manually |
| NFR-06 | Run the FR-15 link-state cases and confirm invalid or missing stored destinations produce no clickable CTA link. | URL unit tests and native link E2E cover parts of the matrix |
| NFR-07 | Publish, reload the editor and inspect List View, the canvas and browser console for block validation errors. Repeat after changing text and both native colors. | Native blocks E2E |
| NFR-08 | Load the frontend while logged out. Check the page HTML and Network panel for CTA assets. Shared CTA CSS is expected. The CTA editor script must stay out of the frontend. | Source metadata and historical QA |
| NFR-09 | Deactivate the plugin on the disposable copy and reload the logged-out page. Confirm both CTA headings, paragraphs and valid links remain readable. Reactivate afterward. | Historical exact-artifact lifecycle QA |
| NFR-10 | Review the source and build against repository conventions. Confirm metadata, editor, save contract, scoped SCSS and shared link utility remain consistent and relevant lint checks pass. | Historical code review and CI |

### Link-state cases

1. Clear the label with a valid destination, then save and reopen. Repeat
   with a whitespace-only label. The frontend shows no CTA link.
2. Set a label on a fresh instance with no destination. Save and confirm no
   link. Assign a valid destination, remove it with the native Link control,
   save and confirm the label survives in the Inspector and the link disappears.
3. Try a malformed URL as the first destination. Confirm the state stays empty
   and no link is saved. Try the same invalid replacement for a valid
   `#contact` link. The existing handler shows an error when the native
   control submits an invalid nonempty value and retains the previous
   destination. Confirm the old link and the stored value after save/reopen.
4. On the disposable copy, inject an invalid `linkUrl` attribute into an
   incomplete CTA whose saved markup contains no anchor. Open it in the
   editor, save and check the frontend stays anchor-free. This checks static
   serialization of invalid attributes. The frontend displays stored HTML
   under WordPress's normal content permissions.

## Historical checks

- [QA report](../../QA_REPORT.md) records Field Guide accessibility and
  viewport checks, the final eight-job CI run, and the exact ZIP installation
  and lifecycle results.
- [Code review](../../CODE_REVIEW.md) and [repository test plan](../../TEST_PLAN.md)
  describe the persisted markup contract and test coverage.
- [URL unit tests](../../../tests/unit/link-url.test.js) exercise accepted
  HTTP(S) addresses, root-relative paths, fragments, and rejected values.
- [Browser tests](../../../tests/e2e/blocks.spec.js) named “native blocks
  insert, save, reopen, and render on the frontend” and “native link and Media
  Library controls retain their values” cover the CTA. The PHP integration
  test centers on the Dynamic Posts Grid.

## Visual acceptance for Nexora

The developer approved VR-01–VR-12 at the end of Stage 4. Stage 5 uses the
frozen design as the regression baseline and preserves that approval.

| ID | Review criteria | Stage 4 evidence |
| --- | --- | --- |
| VR-01 | The overall services page reads as a modern commercial website. | Developer approved. |
| VR-02 | The wordmark, palette, typography and visual treatments are consistent across both bookends and the page. | Branded header and footer, navy and mint palette, Manrope, and repeating radius and icon treatments. |
| VR-03 | Desktop sections use approximately 1100–1200px of balanced content width. | Desktop containers cap at 1160 CSS pixels. |
| VR-04 | One clear hero H1 leads into logically ordered section headings, cards, CTAs and contact content. | Frontend heading outline and visual review. |
| VR-05 | Hero and card typography is readable and consistent, including at the narrowest viewport. | Type and copy inspected at the target sizes. |
| VR-06 | Horizontal gutters, section breaks and card padding establish an even reading rhythm. | Responsive gutters and section padding inspected on the rendered page. |
| VR-07 | Six cohesive cards switch from three to two to one column without clipping. | Browser grid and document-width checks at all five sizes. |
| VR-08 | Two coherent photos and six icons load locally, crop cleanly and have appropriate alternative text or decoration. | Media load checks, browser captures, and [asset credits](ASSET_CREDITS.md). |
| VR-09 | Both saved CTA instances are visually prominent and retain their distinct approved treatments. | Gutenberg attributes and frontend computed colors verified. Both panels use the full content column. |
| VR-10 | Header, hero, cards, approach, CTAs and footer remain usable at the five target viewports down to 320 CSS pixels. | Browser assertions and visual review, including the Core mobile menu. |
| VR-11 | Header and footer navigation are branded and every displayed destination exists. | Anchor audit and representative header, footer, and mobile link activation. |
| VR-12 | The live page supports professional portfolio compositions centered on the CTAs. | Developer approved. |

## Revision 1 execution

The runtime is WordPress 7.1.5, PHP 8.3.38, Twenty Twenty-Five 1.5 and plugin
0.1.0. The original theme template constrained the CTA to 645 CSS pixels at
100% zoom. The revised template uses a 1160-pixel maximum. The reference
informed the widened layout, branded navigation, service-card hierarchy,
supporting photography and designed footer. The requested Nexora copy and
section order define the delivered page.

Use the local review captures in `.local-tools/project-15-review/`. The
captures are implementation evidence from the logged-out frontend.

| Viewport at 100% | Measured content width | Service columns | Render observation |
| --- | ---: | ---: | --- |
| 1440 × 900 | 1160 px | 3 | Photo and hero copy form a split composition. Six cards lead to the full-width primary CTA. |
| 1280 × 800 | 1160 px | 3 | The page maintains the same content width with narrower gutters. |
| 768 × 1024 | 707 px | 2 | The hero and approach retain two columns. The services grid uses two balanced columns. |
| 390 × 844 | 354 px | 1 | The Core mobile menu opens and its anchors work. Hero and approach stack. |
| 320 × 900 | 284 px | 1 | Both CTAs fit, card copy wraps and the footer links use two columns. |

Brave confirmed the live page structure. Edge 159.0.4402.55 and Playwright
tested the five viewports and captured the logged-out page. All five document
widths matched their viewports. Gutenberg reopened page 7 with zero invalid
blocks. Both CTA configurations and their saved blocks matched the original
fixture. The browser decoded both local images, found one H1, followed both
CTA links and selected bookend navigation links, and found zero missing anchor
targets, frontend JavaScript exceptions, or CTA editor scripts.

The first desktop capture exposed a theme color conflict on the header
button. The revised styles give the button label explicit contrast and
increase supporting text weight. The narrow footer navigation was then given
a two-column arrangement for predictable wrapping.

`npm run build`, `npm run lint`, `npm run test:unit` (20 tests),
`composer lint`, and `php -l docs/portfolio/project-15/setup-nexora.php`
passed. The original Stage 4 and historical release results below remain
separate from this revision's smoke checks.

A second wp-env site on port 8902 reproduced the page from the repository
fixtures. The `apply` command created page 4, `rollback` restored it to a
draft and removed the scoped CSS, and another `apply` republished page 4.
After setting pretty permalinks, the same browser checks passed at
`/our-services/` with the fresh site's media URLs and IDs. The second site
was stopped after verification.

## Original Stage 4 execution

| Check | Stage 4 result |
| --- | --- |
| `npm run build` | Passed on Node.js 24.18.0 and npm 11.16.0. Webpack 5.113.0 compiled the three blocks and manifest. |
| `npm run lint` and `composer lint` | Passed. Composer 2.8.9 used host PHP 8.4.10. |
| `npm run test:unit` | Passed. Vitest 5.1.2 reported 20 tests. An earlier invocation with the unsupported `--runInBand` option exited before running tests. |
| Generated assets | Passed. Parsed source and build metadata agreed for all three blocks, each declared asset existed, and the copied grid renderer matched its source. `php -l` passed on the manifest, renderer and three asset PHP files. |
| Local wp-env startup | Passed with a dedicated config on port 8901. WP-CLI confirmed WordPress 7.1.5, PHP 8.3.38, Twenty Twenty-Five 1.5, active plugin 0.1.0, and the registered CTA. |
| Serialize, publish and reopen | Passed. Gutenberg serialized the fixture, validated every nested block, and reopened published page 7 with two independent CTA configurations and zero invalid blocks. A second run reused page 7 after matching its title, status and block content. |
| Logged-out render in Edge 159.0.4402.55 | Passed. Both H2 CTAs and both links rendered, each link navigated to the single `#contact` H2, and the theme rendered one H1. The primary panel used the default gradient, light text and center alignment. The secondary used the configured background and text colors and left alignment. At 1440, 768 and 320 CSS pixels, the document width equaled the viewport width. |

These are smoke results for the current page. Native-control authoring,
exhaustive link states, manual accessibility, deactivation, and the
compatibility matrix remain Stage 5 work.

## Stage 5 execution

The branch is `portfolio/project-15-static-cta` at
`a24111230fc6184145e2f0af419d9a21534e85d4`. Its tracked source matches the
`v0.1.0` baseline. The twelve Stage 4 files remain untracked. This run
updates documentation and keeps transient evidence under
`.local-tools/project-15-stage-5/`.

| Environment | Observed stack | Purpose |
| --- | --- | --- |
| 8901, approved page 7 | WordPress 7.1.5, PHP 8.3.38, Twenty Twenty-Five 1.5, plugin 0.1.0 | Read-only frontend and editor baseline |
| 8903, ZIP acceptance | WordPress 7.1.5, PHP 8.3.38, Twenty Twenty-Five 1.5, plugin 0.1.0 | Independent install, CTA tests, reproduction, and lifecycle |
| 8904, fresh floor | WordPress 6.8, PHP 8.3.38, Twenty Twenty-Five 1.2, plugin 0.1.0 | Existing regression suites at the declared WordPress and PHP branches |
| 8889, prior floor database | WordPress 6.8, PHP 8.3.38, DB schema 61833 versus required 58975 | Integration passed. Browser run stopped at Core’s database screen. |

The host used Node 24.18.0, npm 11.16.0, PHP 8.4.10, Composer 2.8.9, Docker
29.10.2, Compose 5.8.1 and wp-env 12.3.0. Playwright 1.65.2 drove Chromium
for repository E2E and Edge 159.0.4402.55 for targeted acceptance.

| Command or procedure | Current outcome | Local evidence |
| --- | --- | --- |
| `npm ls --all --json`; `composer install --dry-run --no-interaction --no-progress` | Exit 0. Existing locked toolchain reused. Composer reported no work. A clean dependency install was not executed. | `npm-installed-tree.json`, `composer-lock-check.log` |
| `npm run build`; `npm run build -- --output-path=.local-tools/project-15-stage-5/clean-build` | Exit 0. Webpack 5.113.0, no build warnings. All 23 files built into an empty output directory matched the normal build byte for byte using the existing locked dependencies. | `build.log`, `clean-build.log` |
| `npm run lint`; `composer run-script lint -v`; `php -l docs/portfolio/project-15/setup-nexora.php`; generated PHP syntax and Git whitespace checks | Exit 0. Build metadata validation also ran in the packager. | `npm-lint.log`, `composer-lint.log`, `php-lint.log` |
| `npm run test:unit` | 20 passed, 0 failed, 0 skipped. | `unit.log` |
| `npm run test:integration`; `wp eval-file tests/integration/grid.php` on 8904; `wp eval-file /var/www/html/release-tests/grid.php` on 8903 | One assertion-based script passed in each of the three runs. It reports no separate test-case count. | `floor-integration.log`, `fresh-floor-integration.log`, package-install runtime checks |
| `npm run test:e2e -- --browser=chromium --output=<evidence directory>` | 4 passed on 8903 and 4 passed on 8904, 0 failed or skipped on either completed suite. The first run on 8889 failed all four at editor startup. | `package-e2e.log`, `fresh-floor-e2e.log`, `floor-e2e.log` |
| `npm run package`; inspect generated ZIP and compare installed hashes | Exit 0. Exactly 28 allowlisted files. Native WP upload and activation passed. | `package.log`, `zip-inventory.txt`, `zip-install.log`, `installed-files.sha256` |
| `setup-nexora.php apply` twice, `rollback`, then `apply` on 8903 | Page 31 and media 32/33 reused. Three owned template objects were stable. The rollback restored the prior title, removed the scoped CSS, and returned page 31 to a draft. Seeded and default unrelated pages and unrelated CSS matched. | `repro-*.json`, `reproduction-check.log` |

The older floor DB was preserved. The fresh floor startup initially hit the
Windows path limit in the WordPress PHPUnit cache. A shorter local
`WP_ENV_HOME` and command-local Git `core.longpaths=true` resolved it.
Playwright emitted the host `NO_COLOR` versus `FORCE_COLOR` warning. The
existing test assertions were used unchanged.

### Package, runtime and preservation

`custom-gutenberg-blocks-0.1.0.zip` is 31,978 bytes. The local SHA-256 is
`41c923bc9abee58fe219db35daa878465c815d7e76caa3c8738b0f9d9cd13f2b`.
The top-level directory is `custom-gutenberg-blocks/`. The archive contains
the bootstrap, grid PHP include and renderer, metadata and assets for all
three blocks, manifest, translation template, readme and license. No
Nexora source, imagery, CSS, templates, docs, test or development dependency
tree, source maps, logs, database dump, or credential file was present.
The existing CI artifact retained its recorded checksum.

The independent WordPress installation had no source-plugin mount. All
28 installed file contents matched their ZIP entries by SHA-256. WordPress
registered both static blocks and the dynamic grid. The WordPress web
container had no Node.js or npm. Its bundled Composer executable was idle and
the plugin contained no vendor tree. Feature Card and Dynamic Posts Grid
both passed the package E2E regression suite.

The importer is gated on WP-CLI, the local environment marker, Twenty
Twenty-Five, and CTA registration. It uses WordPress object ownership markers
and sideloads media. Its CSS uses Nexora classes and a template-specific
wrapper selector. The unassigned unrelated page does not match those
selectors. The demo assets, fixtures and CLI importer are excluded from
the plugin distribution. The before/after hashes for approved content,
CTA markup, template parts, styles and original photo bytes matched.
The stopped Field Guide container identities and state matched. Its
database was never opened for writing or used for testing.

### Visual regression, accessibility and compatibility

At 100% zoom, the five viewport widths 1440, 1280, 768, 390 and 320
measured 1160, 1160, 707, 354 and 284 CSS pixels for both CTA wrappers.
Document width equaled viewport width. The service grid used 3, 3, 2,
1 and 1 columns. Both local images loaded and both CTA links and header and
footer destinations resolved. Current captures are under `reproduced/`.
Seven of eight captures matched the approved Stage 4 captures byte for byte.
The 768 px capture differed only within the approach photo rectangle. The
original image hashes and both rendered widths matched. Mean channel
difference inside that rectangle was at most 0.37 on an 8-bit scale.

Contrast uses browser-computed sRGB colors and WCAG relative luminance.
The primary gradient uses its lightest stop as a conservative bound.
Numbers below are rounded for reporting.

| Measurement | Primary | Secondary |
| --- | ---: | ---: |
| Heading and body against panel | 8.38:1 | 10.55:1 |
| Button label at rest / hover | 12.88:1 / 11.13:1 | 12.88:1 / 11.13:1 |
| Button boundary against panel | 5.89:1 | 1.36:1 |
| Button fill against panel | 7.62:1 | 1.05:1 |
| Visible focus treatment against adjacent panel | 8.94:1 white halo | 13.55:1 dark outline |

The secondary boundary is subtle. Its standalone, high-contrast action
label and placement identify the control. The border serves as a supporting
cue. Tab reached both links in order and Enter activated each. The native
mobile menu opened with Enter and closed on Escape with focus restored.
The focused Axe scan reported zero CTA violations. These checks cover
the approved configurations and the measured states. Full accessibility
compliance has not been established.
[WCAG contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) ·
[WCAG non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

Current Stage 5 compatibility testing covered WordPress 6.8 and 7.1.5 on
PHP 8.3.38. The corrective check used only the WordPress 7.1.5 acceptance site.
The wider PHP 8.4/8.5 and WordPress patch matrix remains historical evidence.
The declared minimums stay at WordPress 6.8 and PHP 8.3.

### Defect register

- **P15-05-01, Low, demo importer output — resolved.** Before the
  correction, publishing from draft could print `/?page_id=31` even
  when the friendly URL worked. The success message passed the retained
  draft object to `get_permalink()`. It now passes `$page->ID` after
  successful publication.
- **Corrective verification on port 8903.** Restored the existing acceptance
  page to draft, applied setup, repeated setup, rolled back to draft, and
  reapplied. All three applications reported
  `http://localhost:8903/our-services/`. The initial publish and reimport
  each returned HTTP 200 without redirects, with both CTA blocks and the
  contact anchor present. Page 31, template and part IDs 34–36, media IDs
  32–33, the navigation count, and snapshots of 13 unrelated pages were
  preserved. Both rollback checks matched the recorded draft state.
  Published template, CTA serialization, and CSS snapshots matched the
  pre-check baseline. PHP syntax and Git whitespace checks passed.
  Local evidence is in `permalink-correction.log` and `permalink-*.json`
  in the Stage 5 evidence directory. All three local ZIP checksums matched
  their prior values. The full Stage 5 suite was not rerun for this
  output-only correction.

### Functional and non-functional results

The criteria and expected results are in the acceptance tables above. The
table below records the current result. The isolated package site on 8903
is the test environment unless the row also specifies the approved demo on
8901 or the fresh floor on 8904. Evidence filenames are relative to the
ignored Stage 5 directory named above.

| Requirement | Status | Actual result and evidence |
| --- | --- | --- |
| FR-01 | PASS | Native inserter added `vz-blocks/call-to-action`. Package and floor E2E and targeted browser run. |
| FR-02 | PASS | Typed and published a new H2 with quotation marks, an ampersand and an apostrophe. It rendered correctly. Targeted browser run. |
| FR-03 | PASS | Replaced the first supporting-text draft and verified the published paragraph. Targeted browser run. |
| FR-04 | PASS | Native keyboard formatting produced `strong` and `em`. Both survived save, reopen and frontend rendering. Targeted browser run. |
| FR-05 | PASS | Edited the Link text through the Inspector and matched it against the frontend anchor after saves. Targeted browser run. |
| FR-06 | PASS | Native control saved HTTPS, root-relative and fragment values. The reproduced and approved Nexora fragment links reached the contact section. Targeted browser run and responsive evidence. |
| FR-07 | PASS | Native Styles background control stored `#EDF4F1` and matched editor and frontend after reopen. Reset restored the default gradient. `cta-native-scoped-colors.log` |
| FR-08 | PASS | Native Styles text control stored `#193E36` and matched editor and frontend after reopen. Reset restored `#F4F8FC` on the default gradient. `cta-native-scoped-colors.log` |
| FR-09 | PASS | Toolbar set left, center and right. Editor, stored state and frontend agreed after each save and reopen. Targeted browser run. |
| FR-10 | PASS | Stored HTML contains H2, P and valid A. Runtime registration reports a static CTA. Static markup persisted through lifecycle. |
| FR-11 | PASS | Two instances persisted with distinct content, labels, links, colors and alignments. Editing the first preserved a deep comparison of the second instance on reopen. `cta-native-scoped-colors.log` |
| FR-12 | PASS | The packaged editor reopened the formatted, edited test page after repeated saves. Approved and reproduced CTA attributes also persisted. Targeted browser run and responsive evidence. |
| FR-13 | PASS | Both Nexora configurations fit and retained usable links at all five tested widths on 8901 and 8903. Responsive evidence. |
| FR-14 | PASS | Both blocks occupy 543 CSS pixels in the matched-width comparison. Copy, colors, alignment, typography family and button treatment agree. The editor uses a preview span and the frontend uses a native anchor. The viewport-based heading is 44 px in the desktop editor canvas and 31.21 px at the narrower frontend viewport. `accessibility.json` |
| FR-15 | PASS | Valid pair rendered. Empty and whitespace labels, missing and removed destinations, and an unsupported first destination suppressed the anchor. Rejected replacement kept a previously valid destination and displayed feedback. A subsequent valid value saved normally. Targeted browser and stored-state checks. |
| NFR-01 | PASS | Core Gutenberg and Twenty Twenty-Five with the installed CTA plugin as the only active plugin. ZIP install and E2E. |
| NFR-02 | PASS | At 320 px long text kept the document at 320 px, the CTA at 260 px, and the link at 210 px with no internal horizontal overflow. `long-text-320.png` and targeted browser run. |
| NFR-03 | PASS | Both H2/P/A structures used native named anchors and no nested interactive elements within them. The Nexora heading outline began with one H1. Accessibility and reproduced responsive evidence. |
| NFR-04 | PASS | Frontend Tab reached both links in order, showed focus and activated with Enter. Editor Tab, Shift+Tab, Enter and Escape operated the native link control and restored focus. `contrast-and-focus.json` and targeted browser run. |
| NFR-05 | PASS | Measured text, hover and applicable focus contrast met the scoped thresholds. The secondary fill and boundary results are recorded separately above. `contrast-and-focus.json` |
| NFR-06 | PASS | Native rejection and restored valid links plus saved unsupported delimiter attribute without an HTML anchor. URL unit suite also passed. `robustness.json`, targeted browser run and unit log. |
| NFR-07 | PASS | Zero invalid blocks in approved Nexora, the reproduced ZIP site and independently edited test content. No recovery required. Responsive evidence and browser runs. |
| NFR-08 | PASS | Browser requests showed shared CTA CSS and no dedicated CTA frontend JavaScript. Registered editor script stays editor-only. `reproduced-responsive.json`, `accessibility.json` |
| NFR-09 | PASS | Both CTAs retained exact saved content and frontend semantic markup while deactivated. Reactivation restored styling and reopened both without recovery or invalid blocks. `lifecycle-active.json`, `lifecycle-inactive.json`, `lifecycle-reactivated.json` |
| NFR-10 | PASS | Reviewed API v3 metadata, shared URL checks, static save and separate editor styles. Lint and build passed. Demo setup and CSS remain isolated. |

### Visual approval and current result

| Requirement | Status | Actual result on 8901 and 8903 |
| --- | --- | --- |
| VR-01 | DEVELOPER APPROVED | Existing approval retained. Captures reproduced the approved commercial composition. |
| VR-02 | PASS | Wordmark, header, footer, palette and typography reproduced. |
| VR-03 | PASS | 1160 CSS pixel content width at both desktop sizes. |
| VR-04 | PASS | Single hero H1 and approved section and CTA order reproduced. |
| VR-05 | PASS | Manrope loaded and the approved headings and text remained readable. |
| VR-06 | PASS | Reviewed section spacing and card padding against the approved captures. |
| VR-07 | PASS | Six service cards, with three, two or one column as expected. |
| VR-08 | PASS | Both images decoded locally, original photo bytes matched, icons and alt text present. Provenance reviewed separately. |
| VR-09 | PASS | Both actual CTAs rendered at the expected width with the approved settings. |
| VR-10 | PASS | Checked both sites at the five prescribed viewports down to 320 CSS pixels. |
| VR-11 | PASS | Header and footer links resolved. Click and keyboard actions opened and closed the mobile menu and followed destinations. |
| VR-12 | DEVELOPER APPROVED | Existing approval retained. Current evidence is limited to Stage 5 regression captures. |

Targeted native-control runs initially needed harness corrections for the
Core starter-pattern dialog, the icon-prefixed inserter name, and the
LinkControl’s **Edit link** step. The Color controls had to be enabled and
scoped to the correct Background or Typography panel. The final run used
the native controls. Setting text color in this Core version can also
serialize Core link-color metadata. The frozen Nexora fixture was kept intact.

On the disposable site, empty fields, long text, apostrophes, quotation
marks, supported inline formats, Duplicate, Copy and Ctrl+V, Undo and Redo
all passed. The stored invalid-value case retained a harmless `mailto:`
attribute for inspection while the block emitted no anchor and reopened
valid. The package site's WordPress debug log had zero PHP fatal/parse and
zero warning/deprecation/notice entries.

The lifecycle sequence ran only on port 8903. It used
`wp plugin deactivate custom-gutenberg-blocks` and
`wp plugin activate custom-gutenberg-blocks`. The plugin is active at
handover. The quiet follow-up import and rollback sequence kept the same
page, templates and attachments, with no change in navigation count or the
unrelated content snapshots.

### Readiness

**Ready for Stage 5 developer acceptance.** The 37 requirements comprise
35 **PASS** and 2 **DEVELOPER APPROVED** (VR-01 and VR-12). There are
0 **FAIL**, 0 **BLOCKED** and 0 **NOT TESTED** requirements in the approved
scope. The low-severity installer permalink issue is resolved and verified.
Stage 6 can begin after developer acceptance.

## Stage 6 screenshot plan

Save actual WordPress captures under `docs/portfolio/project-15/screenshots/`.

| Filename | Composition |
| --- | --- |
| `01-frontend.png` | Logged-out Nexora frontend with the primary CTA and enough of the services grid to establish the commercial context. |
| `02-editor.png` | Selected CTA in the Nexora page editor with inline content, the alignment toolbar and native Link settings. |
| `03-customization.png` | Secondary Nexora CTA in Gutenberg showing its configured colors and the native color controls. |
| `04-mobile.png` | Narrow Nexora frontend centered on the case-study CTA, its link and the surrounding services or approach content. |
