# Project 16 implementation handover

This handover records the implementation baseline and its 0.1.0 verification
artifacts. Stage 7 prepared v0.2.0 separately. See the [release notes](../../RELEASE_NOTES.md#v020--featured-content-grid)
and [publication gates](../../RELEASE_CHECKLIST.md#v020-publication-gates).

Featured Content Grid (`vz-blocks/featured-content-grid`) is the second portfolio demonstration for the [custom Gutenberg blocks gig](https://www.fiverr.com/vasilis_zisis/develop-custom-wordpress-gutenberg-blocks). The buyer-facing title is **Custom Dynamic WordPress Gutenberg Content Block**. The project demonstrates the Premium Dynamic Block package through the fictional Nexora consultancy.

The local branch is `feature/featured-content-grid`. Its accepted main baseline is `6a9fff45365ad94fcec7c424f87c55367c4b5d73`, and its implementation and QA handover baseline is `79cf2369a4bed58a274428ced139f311c52bf089`. Stage 6C changes the runtime frozen at `ff2c0ae1267e14559dac94381c5e7b315584f833` only for preview retry focus and excerpt reading order. The plugin is **0.1.0**, with **0.2.0** proposed for Stage 7. Minimums are WordPress 6.8 and PHP 8.3. The PHP namespace is `VZ_Blocks`, the slug and text domain are `custom-gutenberg-blocks`, and the license is GPL-2.0-or-later.

## Architecture

```mermaid
flowchart LR
    Build["WordPress Scripts build"] --> Manifest["Block metadata, manifest, PHP, editor JS, CSS and RTL"]
    Manifest --> Bootstrap["Plugin init registers four blocks and translations"]
    Manifest --> ZIP["Allowlisted verification ZIP"]
    Bootstrap --> Editor["Gutenberg edit and Inspector"]
    Bootstrap --> Renderer["PHP dynamic renderer"]
    Editor --> Terms["Core Data category records"]
    Editor --> Saved["Block comment and attributes"]
    Saved --> Renderer
    Editor --> REST["Authorized Core block-renderer POST"]
    REST --> Context["Scoped editor preview context"]
    Context --> Renderer
    Renderer --> Query["One bounded eligible post query"]
    Query --> Groups["Featured selection and card groups"]
    Groups --> Public["Public article HTML and shared styles"]
    Groups --> Preview["Noninteractive editor HTML and candidate metadata"]
    Preview --> Editor
```

### Persisted attributes

| Property | Type | Default | Contract |
| --- | --- | --- | --- |
| `sectionHeading` | string | Latest insights | Plain text, 120 characters, may be empty |
| `sectionDescription` | string | empty | Plain text, 300 characters |
| `categoryId` | integer | 0 | All categories with zero, or a valid category ID |
| `postsPerPage` | integer | 3 | 3, 5, 7 |
| `order` | string | `desc` | `asc`, `desc` |
| `featuredMode` | string | `auto` | `auto`, `manual` |
| `featuredPostId` | integer | 0 | Eligible ID in the bounded set, or unset |
| `layout` | string | `featured` | `featured`, `grid` |
| `cardDetails` | string | `detailed` | `compact`, `detailed` |

The nine internal properties persist independently in the host block comment. `save()` returns null. PHP reads raw parsed attributes so Core defaults cannot silently broaden a malformed stored category. Non-string or invalid UTF-8 text falls back, valid strings pass through bounded `wp_html_excerpt`, unsupported options fall back via strict allowlists, and unknown keys drop out. A negative, non-integer, wrong-taxonomy or deleted category prevents the query. A malformed featured ID becomes zero. A valid but unavailable stored ID falls back at render time and remains stored.

The **eight buyer-facing content elements** are section heading, section description, article title, featured image, category, date, excerpt, and Read article link. The **six functional configuration groups** are category, article count, sorting, featured selection, layout, and card details. Featured selection combines mode and its conditional article selector.

### Public rendering and data

The renderer issues one secondary `WP_Query` per valid instance with a limit of 3, 5 or 7 standard published, password-free posts. It sorts by date then ID in the requested direction, uses direct category membership, ignores sticky promotion, and sets `no_found_rows`. It rechecks returned eligibility, deduplicates by ID and keeps the bound. Invalid categories skip retrieval. The query leaves the main query and global post alone. A content query can issue multiple SQL statements through normal WordPress metadata and term operations.

Automatic selection promotes the first result. Manual selection moves an eligible result to the featured position within the same set. An unavailable selection uses the first result. The uniform grid keeps query order, ignores promotion, and retains the saved choice if the author returns to editorial. Empty results omit the whole public section. Partial sets omit unused groups. Featured status is visible text, and heading levels adapt to section-heading presence. A missing image, excerpt or valid HTTP(S) permalink omits that element. Core supplies responsive attachment markup and stored alt text. Category shows the selected filter or the assigned category with lowest term ID. Detailed includes the available date and excerpt, and Compact skips both. A valid card link has one focus stop, with a destination-specific accessible name. Publishing eligible posts changes the grid on subsequent renders without resaving the host page.

### Gutenberg and preview

Insert **Featured Content Grid** and edit heading and description inline with `PlainText`. Content settings contains category, count and order. Featured article contains mode and, when applicable, the article picker. Appearance contains layout and details. Category control reads Core Data taxonomy pages of 100 by ID, including empty terms. A short page ends retrieval. Load/error and unavailable-term states retain the saved choice. The manual picker consumes eligible candidates in original query order. Uniform mode disables promotion controls while preserving their values. Gutenberg owns save/reopen, Undo/Redo and per-instance attribute state.

The editor uses authenticated `POST /wp/v2/block-renderer/vz-blocks/featured-content-grid` with `context=edit`, the current host `post_id`, `vz_featured_grid_editor_preview=1`, and JSON attributes. Existing Core permissions gate the route. Post-permission dispatch checks the route and raw JSON category type and temporarily applies the opted-in context, with cleanup in `finally`. The PHP response includes a hidden JSON ID/title marker and, when populated, a marked article region. Editor navigation is a noninteractive span. Both preview markers are absent from public markup.

Each instance keys results by host and query identity. Changes debounce for 300 ms, while first request on a host and explicit retries run immediately. Cleanup cancels timers and aborts in-flight requests. Generation guards reject late results. The parser validates marker, candidate IDs/count, and the article region before accepting HTML and candidates together, then filters preview elements and attributes. A failed refresh can retain the prior same-host preview, but mismatched-query candidates are withheld. Loading, refreshing, empty, error and retry states remain local to the block. The post remains saveable during preview errors. See the [editor contract and recovery evidence](EDITOR_IMPLEMENTATION.md).

### Excerpts and output

PHP tries the authored excerpt first. Empty or unusable text falls back to stored prose using `WP_Block_Parser` and an allowlist of classic/freeform, prose, quote, list and structural wrapper blocks. Each input path is capped at 32,000 Unicode code points and traversal visits levels 0–11. The extraction strips media and unsafe markup, shortcode syntax and standalone URL lines, normalizes whitespace and returns at most 220 code points including the ellipsis. It makes no shortcode, dynamic-block, content-filter, network or reusable-block resolution calls. Compact bypasses extraction. Escaping is contextual, and Core image markup passes an allowlist.

The PHP fixture checks malformed, nested and encoded input, emoji, combining code points, source/depth/output bounds, and absence of shortcode, dynamic callback and HTTP side effects. Arbitrary malformed or nested shortcode syntax has no universal parsing guarantee. Code-point truncation can split a composed grapheme. [PHP contract](PHP_FOUNDATION.md) · [Test evidence](QUALITY_ASSURANCE.md)

### Visual contract

The shared block stylesheet scopes Grid and logical properties to the named `vz-featured-grid` container. It uses inherited typography, navy `#142B39`, green `#246B57`, mint `#DDEFE7`, surface `#F6F8F7`, white cards, muted `#52636D`, border `#DCE4E1`, and a 12px card radius. Editor-only styling aligns the inline controls and preview. Core registers the domain for all editor handles and the build emits RTL CSS.

| Container | Editorial | Uniform |
| --- | --- | --- |
| <600px | Single column | Single column |
| 600–899px | Featured spans both tracks, supporting cards use two tracks, a lone supporting card spans them | Two columns |
| ≥900px | 3fr/2fr primary when support is present, featured beside up to two stacked supporting cards, later cards in two columns | Three columns, incomplete rows keep their track alignment |

Wide primary supporting cards with images use `clamp(35%, calc(100% - 12rem), 38%)`, 4:3 crop, `object-fit: cover`, 1.5rem card inset, 1rem gap and 0.5rem radius. At 16px root sizing those are 24, 16 and 8px. Image and metadata align at the top, body padding is removed in this variant, and the minmax text track preserves natural wrapping and height. Missing-image cards remain in the normal body layout. Featured and other vertical images retain edge-to-edge 16:9 treatment. Excerpts remain visible without CSS clamping. [Visual record](VISUAL_IMPLEMENTATION.md) · [Measured verification](VERIFICATION.md)

## Source and distribution inventory

Paths in the table are repository-relative. Sources under `src/` are development inputs to generated runtime files. Build output is ignored in Git and distributed from the ZIP.

| File | Responsibility and dependencies | Classification and ZIP |
| --- | --- | --- |
| `custom-gutenberg-blocks.php` | `register_blocks` includes PHP helpers, registers collection on Core init and sets editor translations | Runtime, direct |
| `includes/featured-content-grid.php` | `get_featured_grid_settings/category/query_args/posts/groups`, title/category/image and HTTP URL helpers, excerpt parser, `render_featured_grid_editor_preview`; depends on WP Query, REST, blocks, posts and terms | Runtime, direct, AC04–12, AC19–20 |
| `src/featured-content-grid/block.json` | API v3 contract, nine attributes, render/assets and Core context declarations | Source, generated copy, AC01–02 |
| `src/featured-content-grid/index.js` | Core `registerBlockType`, Edit, null save and styles | Source, bundled editor JS |
| `src/featured-content-grid/edit.js` | `Edit`, Core block props, post-ID selector and PlainText, Inspector and Preview | Source, bundled editor JS, AC02–03 |
| `src/featured-content-grid/section-text.js` | `limitSectionText` bounds editor plain text | Source, bundled editor JS |
| `src/featured-content-grid/inspector.js` | `Inspector`, native panels and controls | Source, bundled editor JS |
| `src/featured-content-grid/category-control.js` | `CategoryControl`, Core Data selectors, category display and retry | Source, bundled editor JS, AC05 |
| `src/featured-content-grid/category-data.js` | `getCategoryRequest`, `readCategoryPages`, bounded page size, deduplication and completion | Source, bundled editor JS |
| `src/featured-content-grid/featured-control.js` | `FeaturedControl`, conditional mode/candidates/unavailable state | Source, bundled editor JS, AC07–10 |
| `src/featured-content-grid/use-featured-grid-preview.js` | `useFeaturedGridPreview`, WP apiFetch/element, result identity, replay and atomic payload | Source, bundled editor JS, AC12 |
| `src/featured-content-grid/preview-request.js` | `getPreviewIdentity`, `getPreviewRequest`, `schedulePreviewRequest`, endpoint and cancellation | Source, bundled editor JS, AC12 |
| `src/featured-content-grid/preview-response.js` | `parseCandidates`, `parsePreviewResponse`, DOM template and allowlists | Source, bundled editor JS, AC12/19 |
| `src/featured-content-grid/preview.js` | `Preview`, accessible state, retry and accepted HTML | Source, bundled editor JS, AC12/18 |
| `src/featured-content-grid/render.php` | Core block template, helper calls, semantic public cards, editor markers and output escaping | Source, generated PHP copy, AC04–20 |
| `src/featured-content-grid/style.scss` | Shared tokens, cards, focus, responsive CSS Grid and logical layout | Source, bundled shared CSS and RTL, AC13–18 |
| `src/featured-content-grid/editor.scss` | Scoped inline inputs and preview layout/state appearance | Source, bundled editor CSS and RTL |
| `languages/custom-gutenberg-blocks.pot` | Catalog for PHP, metadata and editor strings | Runtime catalog, direct |
| `build/blocks-manifest.php` | Generated collection for the four block names | Generated runtime, included |
| `build/featured-content-grid/` | `block.json`, `render.php`, `index.js`, `index.asset.php`, `index.css`, `index-rtl.css`, `style-index.css`, `style-index-rtl.css` | Eight generated runtime files, included |
| `package.json`, `package-lock.json`, `composer.json`, `composer.lock` | Locked tooling, scripts, scoped overrides and PHP standards dependencies | Development, excluded |
| `scripts/package.mjs` | AdmZip allowlist, validates metadata/version, copies generated assets, translations and licenses | Development, excluded, AC23 |
| `.github/workflows/verify.yml`, `.wp-env.test.json`, `.wp-env.package.json`, `playwright.config.js` | CI jobs, separate source/package targets and browser runner | Development, excluded |
| `tests/unit/featured-grid-editor.test.js` | Request, response, category pagination and text helper contracts using wp-scripts/Vitest | Development, excluded, AC12/19/22 |
| `tests/integration/featured-content-grid.php` | WP-CLI fixtures, query, rendering, safety, Core preview permissions and updates | Development, excluded, AC01–20/22–23 |
| `tests/e2e/featured-content-grid.spec.js` | Real editor save/reopen, Undo/Redo, duplication, pagination and preview recovery | Development, excluded, AC01–12/18 |
| `tests/e2e/featured-grid-visual.spec.js` | Real responsive geometry, presets, missing content, axe, keyboard and reflow | Development, excluded, AC13–18 |
| `tests/e2e/blocks.spec.js`, `tests/integration/grid.php`, `tests/unit/link-url.test.js` | Original-block smoke, query and static link compatibility | Development, excluded, AC21–23 |
| `docs/portfolio/project-16/setup-nexora-insights.php`, `articles.json` in the same directory | Guarded fixture lifecycle and eight posts, category and media specifications | Demo only, excluded, AC07/11/24 |
| `docs/portfolio/project-16/insights.blocks.html`, `nexora-template.html`, `nexora-header.html`, `nexora-footer.html`, `nexora.css` in the same directory | Saved host content, dedicated template/parts and scoped demo branding | Demo only, excluded |
| `docs/portfolio/project-16/assets/*.jpg` | Eight images indexed in [ASSET_CREDITS.md](ASSET_CREDITS.md) and `articles.json` | Demo only, excluded |
| `docs/portfolio/project-16/*.md`, `docs/ARCHITECTURE.md` | Requirements traceability, stage records, setup, handover and review guide | Documentation, excluded |

The tracked Project 16 documentation starts at [README](README.md). [PHP foundation](PHP_FOUNDATION.md), [editor implementation](EDITOR_IMPLEMENTATION.md), and [visual implementation](VISUAL_IMPLEMENTATION.md) provide subsystem contracts. [Demo setup](DEMO_SETUP.md) and [asset credits](ASSET_CREDITS.md) cover reproducibility and photo sources. [Visual verification](VERIFICATION.md), [quality assurance](QUALITY_ASSURANCE.md), and the [acceptance matrix](ACCEPTANCE_MATRIX.md) track measurements, suites and requirements. [Security assessment](SECURITY_ASSESSMENT.md), [outstanding conditions](OUTSTANDING_CONDITIONS.md), and [remediation](SECURITY_REMEDIATION.md) retain the staged security and accessibility evidence. The [review brief](STAGE_6_REVIEW_BRIEF.md) is the independent review entry point.

## Nexora and compatibility

[Live Insights](http://localhost:8916/insights/) uses “Latest insights” and “Practical perspectives for ambitious businesses.” It includes all categories, three newest articles, Automatic, Featured editorial and Detailed. Page 31 renders Building a More Resilient Business, Creating Smarter Workflows and Planning Digital Transformation. Seven articles are published across Business Strategy (3), Operations (2) and Technology (2), with eight media attachments and Turning Business Insights into Action retained as the eighth article in draft.

Use the [setup procedure](DEMO_SETUP.md) on a dedicated Docker wp-env site with the local environment marker, Twenty Twenty-Five, plugin build, and the repository fixtures. The installer refuses an unmarked site. It owns the Insights page, posts, media, terms, dedicated template/parts and marked CSS. Repeated apply preserves existing owned records where possible, refuses unexpected owned edits per its guards, and preserves unrelated data. Cleanup drafts owned content and removes the marked CSS, and `apply` restores the demo. Project 16 shares Nexora branding with Project 15 through its own fixtures. The demo discloses the fictional consultancy and credits the [eight photos](ASSET_CREDITS.md).

On an isolated copy use `status`, then `publish-update` to promote Turning Business Insights into Action, followed by Building a More Resilient Business and Creating Smarter Workflows. Compare the host hash and modification time to show the host was never resaved. Run `restore` to draft the update and confirm the original three cards. Stage 5F.2 inspected the live site read-only after restarting its existing containers. The status matched the accepted snapshot, with page SHA-256 `356c1e17d7524132c3956343e88f8a610a03c39c81e1b54c35027fc2e265b29f` and GMT modification time `2026-12-20 13:52:43`.

The collection retains Call to Action, Feature Card, and Dynamic Posts Grid. Stage 5E inserted and saved a legacy fixture using a package rebuilt from the `v0.1.0` source tag. The updated package reopened all three blocks, preserved saved content SHA-256 `7d32ee26736f6fd530ccdee343b68e8a7f6bf08a168789376c23284247dec1b2`, and rendered after deactivation/reactivation. The rebuilt source-tag package is a reproduction and the exact published ZIP was untouched. Stage 5F.1R reopened the retained serialization and verified public output and the original grid query fixture. The isolated Project 15 Services reproduction passed CTA configuration, validation and public layout checks. Its tracked files remain identical to main. [QA history](QUALITY_ASSURANCE.md) · [Post-remediation regression](SECURITY_REMEDIATION.md#local-regression-record)

## Implementation history and diff

The range `6a9fff4..79cf236` contains 18 commits and changes 55 paths, with 47 additions, eight modifications and zero removals. The eight modified paths are the plugin bootstrap, `docs/ARCHITECTURE.md`, the POT, `scripts/package.mjs`, the npm manifest and lock, `.github/workflows/verify.yml`, and `tests/e2e/blocks.spec.js`. Additions are the featured block source/helper, its tests and Project 16 docs and demo fixtures including eight JPEGs. Composer and the original blocks' individual source paths are outside the diff. The shared bootstrap gains the fourth block. The Stage 5F.1R range has zero product-runtime changes against `ff2c0ae`. Stage 5F.2 adds this document and the reviewer brief and updates only Project 16 Markdown references.

| Full SHA | Short | Subject | Stage | Purpose, subsystem and classification |
| --- | --- | --- | --- | --- |
| `d6009023afe39ddb8fc6977ea024f5f62ccaf7bb` | `d600902` | Add Featured Content Grid PHP foundation | 5B | Bootstrap, metadata, renderer and allowlist. Runtime/tooling |
| `a18e36c6e1a4f675aa77bf3f3a5db2821cdf92bc` | `a18e36c` | Verify and document Featured Content Grid foundation | 5B | PHP fixture, command wiring and architecture. Test/tooling/docs |
| `56f95d01a9ed5656a9dccc7b1e1cbe0c8d1a928f` | `56f95d0` | Implement Featured Content Grid editor and Core preview | 5C | Inspector, retriever, preview and contract. Runtime/test |
| `e194bd1e1f45114b7dbf4e8f735e77c8ed43a50c` | `e194bd1` | Verify and document Featured Content Grid editor | 5C | Unit/browser evidence and editor architecture. Test/docs |
| `03ec7aca6f81bc5aaab1fce7f1288b23ac3e003b` | `03ec7ac` | Add safe grid excerpts and accessible article navigation | 5D | Bounded prose, navigation and fixtures. Runtime/test |
| `4a939468eda35e3160ef9ca424a507ea99549a01` | `4a93946` | Style featured and uniform layouts by container width | 5D | Shared/editor styles and responsive tests. Runtime/test |
| `f2d699ba057f2336aa6312f5cde8e147a8ee6777` | `f2d699b` | Add reproducible Nexora Insights demonstration and verification | 5D | Guarded demo, photos, templates and verification. Demo/docs |
| `77eba71087f2b5f391d0f1cae64be1d3a5aed684` | `77eba71` | Refine horizontal supporting card image alignment | 5D | Shared stylesheet padding and alignment. Runtime |
| `ff2c0ae1267e14559dac94381c5e7b315584f833` | `ff2c0ae` | Improve supporting card thumbnail proportions | 5D | Shared 4:3 and flexible image width. Runtime freeze |
| `37668db42da37fd399a493071cc386048cebe68b` | `37668db` | Expand featured grid unit and PHP regression coverage | 5E | Query, permission, excerpt and data edge cases. Test |
| `3d86eaa4fe1b782d89dde88f50775f4936df161c` | `3d86eaa` | Verify featured grid editor and responsive accessibility workflows | 5E | Editor, navigation, responsive and accessibility evidence. Test |
| `d90d523d4be7f5d17e970d5cf35e74a30a715f0a` | `d90d523` | Document Stage 5E verification and dependency assessment | 5E | QA, acceptance and audit. Docs |
| `2ce7f235ab032e8749bcfc7caa54ad5b3aac72f2` | `2ce7f23` | Document outstanding security and accessibility conditions | 5F.1 | Native zoom, risks and candidate fixes. Docs |
| `91494e1f17a0b3516ee9f8f58e1deeafd1abf378` | `91494e1` | Remediate vulnerable ws dependency paths | 5F.1R | Four scoped overrides and lock. Tooling |
| `b2b91d70f1d7fd5e5cab229b3eef166dd06ee8ea` | `b2b91d7` | Harden CI action references and package verification | 5F.1R | Pin Actions, log versions and expand ZIP smoke. Tooling |
| `61cfa2d6e589a7295f34cc61bceb1999e7bf72e0` | `61cfa2d` | Stabilize fresh-site editor smoke setup | 5F.1R | Dismiss native Welcome Guide. Test |
| `1ffa5e81c6e11d4c8d083ed6cc51639af3267679` | `1ffa5e8` | Handle starter patterns before featured grid smoke tests | 5F.1R | Handle Core dialog before insertion. Test |
| `79cf2369a4bed58a274428ced139f311c52bf089` | `79cf236` | Document security remediation and regression evidence | 5F.1R | Remediation and regression handoff. Docs |

## Security disposition and CI

The approved Stage 5F.1R overrides scope `ws@8.23.4` to `@php-wasm/node`, `@php-wasm/xdebug-bridge`, `webpack-dev-server`, and `webpack-dev-middleware`. The lock removed one hoisted `8.21.0` and added four scoped copies. Every other lock entry and the direct versions were preserved. The original advisory cleared from the targeted paths. [Remediation record](SECURITY_REMEDIATION.md)

| npm audit metric | Stage 5F.1R before | Stage 5F.1R after | Stage 5F.2 |
| --- | ---: | ---: | ---: |
| Affected package entries | 25 | 21 | 21 |
| Unique advisories | 13 | 12 | 12 |
| Critical / high / moderate / low | 0 / 5 / 17 / 3 | 0 / 0 / 18 / 3 | 0 / 0 / 18 / 3 |
| Production-only entries | 0 | 0 | 0 |

The remaining moderate Express chain lowered the previous high `@wp-playground/cli` entry to moderate. The four publisher advisories below remain separately applicable to both optional locked copies. Stage 5F.2 matched each publisher's 7.x and 8.x ranges individually.

| Publisher advisory | Lighthouse/Puppeteer `8.23.1` | Bundle analyzer `7.5.14` | First patched 8.x / 7.x |
| --- | --- | --- | --- |
| [GHSA-w7p6-25gg-jppr](https://github.com/websockets/ws/security/advisories/GHSA-w7p6-25gg-jppr) | Affected | Affected | `8.23.2` / `7.5.15` |
| [GHSA-rx28-c24h-x234](https://github.com/websockets/ws/security/advisories/GHSA-rx28-c24h-x234) | Affected | Affected | `8.23.2` / `7.5.15` |
| [GHSA-8862-65x6-997w](https://github.com/websockets/ws/security/advisories/GHSA-8862-65x6-997w) | Affected | Affected | `8.23.4` / `7.5.16` |
| [GHSA-25qv-j4h4-x525](https://github.com/websockets/ws/security/advisories/GHSA-25qv-j4h4-x525) | Affected | Affected | `8.23.4` / `7.5.16` |

The owner temporarily accepts the previously assessed moderate and low set and these four high publisher findings. The two paths are `@wordpress/scripts → @wordpress/e2e-test-utils-playwright → lighthouse → puppeteer-core` and `@wordpress/scripts → webpack-bundle-analyzer`. Availability risk remains if an affected tool connects to an untrusted WebSocket peer. Stage 5F.1R emitted-module and package inspection found no distributed dependency code from these paths or the npm advisory set. Continue using Docker-backed WordPress, keep optional Playground and hot reload away from untrusted networks, avoid invoking the exposed Lighthouse/Puppeteer and analyzer paths, build from reviewed inputs and recheck emitted JS and ZIP contents after tooling changes. Acceptance expires at the mandatory Stage 7 reassessment, or earlier on changes in tooling, exposure, severity or evidence. Newly discovered advisories and changed conditions require their own disposition.

The pending scripts are `core-js@3.51.0`, `core-js-pure@3.51.0`, `fs-ext-extra-prebuilt@2.2.17`, and `@parcel/watcher@2.6.0`. Stage 5F.1R Windows `npm ci` listed all four as pending. The Windows warnings did not establish script suppression. The Linux clean install used `npm ci --ignore-scripts`. Stage 6C applies that command to all three hosted jobs, with execution pending for Stage 7. Stage 5F.2 performed read-only policy and tree verification.

The [verification workflow](../../../.github/workflows/verify.yml) runs on pull requests and pushes to main with `contents: read`. A feature push alone does not trigger it. Quality installs locked npm and Composer packages, runs linters and unit/PHP syntax checks, and builds. The six Docker matrix jobs run PHP fixtures and Chromium and save failure evidence. The package job depends on both groups, creates the ZIP, activates it in an isolated site, runs both fixtures and selects `native blocks insert|featured grid editor saves|featured grid visual layout`. These three workflows cover original blocks, featured editor save/reopen and rendering, and responsive navigation. Artifact upload retains the installable ZIP and applicable failure output. The release remains a separate operation.

| Official Action | Uses | Pin and corresponding release |
| --- | --- | --- |
| [actions/checkout](https://github.com/actions/checkout/releases/tag/v4.4.0) | Quality, WordPress, package | `11d5960a326750d5838078e36cf38b85af677262` v4.4.0 |
| [actions/setup-node](https://github.com/actions/setup-node/releases/tag/v4.4.0) | Quality, WordPress, package | `49933ea5288caeca8642d1e84afbd3f7d6820020` v4.4.0 |
| [shivammathur/setup-php](https://github.com/shivammathur/setup-php/releases/tag/2.41.0) | Quality | `c91f2a269170e088f7ac26baf75b2ed61772ce8a` 2.41.0 |
| [actions/upload-artifact](https://github.com/actions/upload-artifact/releases/tag/v4.6.2) | WordPress results, package ZIP, package failure results | `ea165f8d65b6e75b540449e92b4886f43607fa02` v4.6.2 |

The ten references were verified by upstream tag resolution in Stage 5F.1R. Quality logs runner OS, Node/npm and PHP/Composer. Docker jobs additionally log Docker/Compose, actual Chromium and Playwright, and actual WordPress/PHP from the containers. Hosted verification is pending. When authorized later, push the reviewed branch, create the approved PR against main to trigger verification, inspect quality and all matrix/package jobs and their versions, download and verify the Actions ZIP and its test evidence, then record the run and any failure before a separate release decision.

## Quality evidence and limitations

These are retained results. Stage 5F.2 ran the proportionate checks below.

| Stage and environment | Evidence and scope | Limitation |
| --- | --- | --- |
| 5E, source and ZIP WordPress sites | [QA record](QUALITY_ASSURANCE.md) and local `.local-tools/stage-5e/`: legacy serialization/re-activation, floor/patch/cross-engine coverage, RTL, ZIP audit, scoped axe and demo evidence | Historical toolchain and fixture results |
| 5F.1, Windows Brave and targeted Gutenberg Chromium | [Outstanding conditions](OUTSTANDING_CONDITIONS.md#desktop-accessibility) and local `.local-tools/stage-5f1/`: native 200% zoom, public forward/backward Tab, activation and focus retention during preview | Manual announcements and Inspector remain open |
| 5F.1R, Windows 11 and Debian 12.15, Node 24.18.0/npm 11.16.0 | `windows-unit.log`, `linux-delivery.log`, `windows-lint-delivery.log`, `windows-package.log`, `php-syntax.log`: 65 unit tests per platform, lint and build, 15 PHP syntax checks on host | Linux ran with scripts disabled |
| 5F.1R, six source profiles and installed ZIP | Both PHP fixtures, 140 featured assertions per environment, retained `*-grid.log` and `*-featured-content-grid.log` | Per-profile repeat of the same assertions |
| 5F.1R, floor source and separate ZIP | `floor-final-chromium.log` (9), `floor-firefox.log` (2), `floor-webkit.log` (2), `package-final-browser.log` (3). Playwright 1.65.2, Chromium 159.0.8154.6, Firefox 159.0, WebKit 27.2 | Focused alternate engines and ZIP subset |
| 5F.1R, Docker and two isolated demos | `*-start.log`/`*-stop.log`, `floor-final-pot.log`, `legacy.log`, `project15.log`, `isolation-lifecycle.log`, `isolation-reapply.log`: environment lifecycle, translations, original compatibility and isolated demos | No hosted CI or optional tooling services |

Stage 5F.1R evidence names above live under ignored `.local-tools/stage-5f1r/`. Browser counts are workflows and PHP counts are assertions. Neither is a coverage percentage.

| Source WordPress | PHP observed | Theme | Additional scope |
| --- | --- | --- | --- |
| 6.8 | 8.3.38 | Default Twenty Twenty-Five | Full Chromium, focused Firefox/WebKit |
| 6.8.13 | 8.3.38 | Default Twenty Twenty-Five | Both PHP fixtures |
| 6.8.13 | 8.4.29 | Twenty Twenty-One 2.9 | Both PHP fixtures |
| 7.1.5 | 8.3.38 | Default Twenty Twenty-Five | Both PHP fixtures |
| 7.1.5 | 8.4.29 | Default Twenty Twenty-Five | Both PHP fixtures |
| 7.1.5 | 8.5.14 | Default Twenty Twenty-Five | Both PHP fixtures |
| 6.8 installed ZIP | 8.3.38 | Default Twenty Twenty-Five | Both PHP fixtures and three Chromium workflows |

The default themes follow the source/package setup without the classic override. Patch-level default theme numbers recorded during Stage 5E are in the [historical matrix](QUALITY_ASSURANCE.md#compatibility-rtl-and-package-integrity). Browser testing across every profile and native Safari remain unverified.

Accessibility evidence covers scoped axe, headings, alt text, visible featured status, destination-specific link names, one navigation focus stop per valid card, noninteractive preview, keyboard traversal and visible focus. It also covers 320 CSS pixel reflow, native 200% zoom, enlarged root text and increased text spacing, emulated forced colors/reduced motion, RTL and automated Gutenberg focus retention. On Windows, Playwright WebKit skips even plain links in native sequential focus, while its programmatic focus and tab-index checks passed. The owner passed practical frontend, Inspector and preview retry checks in Stage 7 with Windows Narrator and Edge. [Practical results](OUTSTANDING_CONDITIONS.md#stage-7-practical-accessibility-results)

The [24-row acceptance matrix](ACCEPTANCE_MATRIX.md) is 24 PASS, zero PARTIAL
and zero FAIL. The owner approved all four Stage 8 gallery compositions.
[Screenshot provenance and restoration record](SCREENSHOTS.md)

## Retained package and operator instructions

| Local artifact | Version / files / size | SHA-256 |
| --- | --- | --- |
| `.local-tools/stage-5e/custom-gutenberg-blocks-0.1.0.zip` | 0.1.0 / 37 / 49,073 bytes | `ed719c100540ce1f76d8a310c64de64006967e13a537a5fea1e4ef998d0cccb4` |
| `.local-tools/stage-5f1r/custom-gutenberg-blocks-0.1.0.zip` | 0.1.0 / 37 / 49,073 bytes | `8102aad158db48bb710f5292f3641fc37d986ef42de179819f70b2d21abe1637` |

Stage 5F.2 checked CRC, exact checksums, four block definitions, all member paths and bytes. Zeroing only the local and central entry timestamp fields made the archive bytes equal. Inventory is four sets of metadata, editor JS, dependency PHP and four CSS/RTL assets, two dynamic renderers, the build manifest, the plugin bootstrap, two PHP helpers, POT, license and readme. The allowlist excludes development dependencies, tests, demo photos, screenshots, temporary logs and private material. Installation and activation were verified in Stages 5E and 5F.1R. Neither artifact was regenerated.

On WordPress 6.8+ and PHP 8.3+, upload the ZIP under **Plugins → Add Plugin → Upload Plugin**, activate and insert **Featured Content Grid** into a page or post. Publish standard posts with titles and optional categories, featured images with alt text, and authored excerpts. Select a category or All categories, the article count and sort, and choose editorial or uniform and Detailed or Compact. Manual promotion selects from the eligible bounded results only. Empty sets and missing images omit their elements. Publishing a matching post brings it into the eligible set by the selected sort. Deactivation retains the stored block comments and settings; Featured Content Grid requires activation to render live content again.

For source work use Node 24.18.0, npm 11.16.0 for the locked policy, Composer/PHP and Docker Compose. From the repository root run `npm ci --ignore-scripts`, `composer install --no-interaction --no-progress`, `npm run build`, `npm run lint`, `composer lint` and `npm run test:unit`. For the disposable source site run `npm run wp-env -- start --config=.wp-env.test.json`, `npm run test:integration`, and `npm run test:e2e` with the configured site available. Provision Playwright Chromium with `npx playwright install chromium` as needed, and stop using `npm run wp-env -- stop --config=.wp-env.test.json`. `npm run package` builds and writes the allowlisted ZIP to `dist/`. The workflow shows the separate archive installation and fixture commands. [Repository instructions](../../../README.md) · [Verification workflow](../../../.github/workflows/verify.yml)

Intentional boundaries include standard posts only, direct category membership, seven items maximum, and no grid pagination, CPT selectors, external API, custom REST endpoint, frontend application, ACF, or arbitrary query builder. Surrounding page typography and behavior depend on the theme. Excerpt, browser, accessibility, temporary tooling-risk and hosted-CI limitations are recorded above.

## Stage 5F.2 verification

These December 21, 2026 checks used Windows, Node 24.18.0, npm 11.16.0, PHP 8.4.10, Composer 2.11.4, Docker 29.10.2 and Compose 5.8.1. The audit ID set matched Stage 5F.1R.

| Command | Exit and actual result |
| --- | --- |
| `git status --short --branch`, `git log --reverse main..HEAD`, `git diff --name-status main HEAD` | 0. Expected clean starting branch, 18 implementation commits and 55 pre-handover paths. |
| `git fetch origin`, `git ls-remote origin refs/heads/main refs/heads/feature/featured-content-grid refs/tags/v0.1.0 'refs/tags/v0.1.0^{}'` | 0. Main identical locally and remotely, remote feature absent and published tag unchanged. |
| `git diff --exit-code ff2c0ae HEAD -- src includes custom-gutenberg-blocks.php languages`, `git diff --exit-code main HEAD -- docs/portfolio/project-15` | 0 with no differences. |
| `Get-Command composer,php`, `composer --version`, `php -v` | 0. ComposerSetup launcher at `C:\ProgramData\ComposerSetup\bin\composer.bat`, Composer 2.11.4, host PHP 8.4.10. The launcher invokes the adjacent PHAR. |
| `Get-FileHash 'C:/ProgramData/ComposerSetup/bin/composer.phar' -Algorithm SHA256` | 0. Matches publisher SHA-256 `564e8ef1c09f08d3e3244b652e61379ee5153a8ea014debce0490ac9f81ec8de`. The updated executable includes the relevant published fixes. [Official checksum](https://getcomposer.org/download/) · [Composer advisories](https://github.com/composer/composer/security/advisories) |
| `composer audit --format=json` | 0. Zero package findings and zero abandoned packages. |
| `composer show --format=json`, `composer show --locked --format=json` | Both 0. All five installed PHP package names and versions match the lock. |
| `composer lint` | 2 in the Windows checkout from CRLF in two unchanged original PHP files. Exit 0 using the same installed PHPCS dependencies and exact committed PHP blobs materialized with `git cat-file blob HEAD:<path>` in an isolated copy. No tracked change or new Composer maintenance. |
| `npm audit --json`, `npm audit --omit=dev --json` | 1 and 0 respectively. 21 entries, 12 IDs, zero production findings. |
| `npm ls ws --all`, `npm explain ws` | 0 in the retained remediated Windows installation. Four 8.23.4 copies and two separate older copies confirmed. |
| `npm config get ignore-scripts`, `npm config get dangerously-allow-all-scripts`, `npm config get strict-allow-scripts` | 0. No unrestricted execution enabled. Manifest has no `allowScripts` allowlist, and the unchanged lock and retained npm CI warning identify all four pending scripts. |
| `python .local-tools/stage-5f2/verify-packages.py` | 0. Expected hashes, CRC, inventory, 37 equal member byte streams and timestamp-only ZIP difference. |
| `wp eval-file /var/www/html/wp-content/plugins/custom-gutenberg-blocks/docs/portfolio/project-16/setup-nexora-insights.php status`, `wp term list category --hide_empty=1 --fields=name,count --format=json`, `wp post list --post_type=attachment --format=count`, `wp post get 31 --field=post_content` via Docker CLI | 0 after starting retained containers. Status equality, exact default attributes, 3/2/2 category counts and eight attachments confirmed. |
| `node stage-5d-demo-smoke.cjs` in the retained demo workspace | 0. Approved three cards and article destination passed. |
| `node .local-tools/stage-5f1r/validate-workflow.cjs` | 0. All ten SHA references, YAML structure and shell syntax verified locally. |
| `git diff --check`, `python .local-tools/stage-5f2/check-docs.py` | 0. Scope, 24 acceptance rows, 18 implementation SHAs, relative links and whitespace verified. |

The host Composer maintenance condition is closed. Historical logs remain under `.local-tools/stage-5e/`, `.local-tools/stage-5f1/` and `.local-tools/stage-5f1r/`. Fresh Stage 5F.2 diagnostics are local-only under `.local-tools/stage-5f2/`. Some historical portfolio engineering paths are machine-local. All references needed for review are tracked documents.

**READY FOR STAGE 6.** The baseline, installation artifact, live demo and handover reconcile. Review can begin after explicit authorization. The owner-assisted accessibility checks, hosted CI, mandatory Stage 7 reassessment, native Safari limitation and Stage 8 evidence remain visible review or release conditions.
