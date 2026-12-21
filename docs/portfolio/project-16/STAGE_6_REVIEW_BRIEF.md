# Stage 6 independent review brief

Review the native WordPress **Featured Content Grid** (`vz-blocks/featured-content-grid`) as the Premium Dynamic Block portfolio demonstration. It lists 3, 5 or 7 standard published public posts, supports direct categories and deterministic sorting, offers automatic/manual editorial promotion or uniform layout, and uses the Core Gutenberg editor and dynamic PHP. The approved requirements, actual source inventory, 18 implementation commits and test results are in the [implementation handover](IMPLEMENTATION_HANDOVER.md) and [24-row acceptance matrix](ACCEPTANCE_MATRIX.md).

## Starting point

- Review `feature/featured-content-grid` relative to `6a9fff45365ad94fcec7c424f87c55367c4b5d73` (accepted main). `79cf2369a4bed58a274428ced139f311c52bf089` is the accepted implementation/tooling and QA baseline. The Stage 5F.2 documentation commit is identifiable by `Consolidate featured grid implementation handover`.
- `ff2c0ae1267e14559dac94381c5e7b315584f833` freezes runtime. The pre-handover branch diff has 47 additions, eight modified paths and zero removals. It adds the featured block, tests, docs and Nexora fixtures. It changes the bootstrap, catalog, package tooling and CI, with Project 15 unchanged.
- Version 0.1.0, WordPress minimum 6.8 and PHP minimum 8.3. Stage 7 owns the proposed 0.2.0 release. Four blocks remain registered. The [exact attribute contract](IMPLEMENTATION_HANDOVER.md#persisted-attributes) has nine stored properties.
- Build produces Core metadata and editor assets. Core init registers them. The editor uses Core Data for categories and its authenticated block-renderer for preview. The PHP renderer normalizes stored input and performs one bounded content query, then renders a public section or noninteractive editor region. The [diagram](IMPLEMENTATION_HANDOVER.md#architecture) provides the data flow.
- Use the already retained Stage 5F.1R ZIP for the first installed-package comparison. It is local-only, **37 files**, **49,073 bytes**, SHA-256 `8102aad158db48bb710f5292f3641fc37d986ef42de179819f70b2d21abe1637`. All runtime members match Stage 5E. [Package inventory and prior activation](IMPLEMENTATION_HANDOVER.md#retained-package-and-operator-instructions)

## Priority review map

In this table, `src/` paths abbreviated as `FCG/` refer to `src/featured-content-grid/`. The feature PHP fixture is `tests/integration/featured-content-grid.php` and the feature editor and visual suites are `tests/e2e/featured-content-grid.spec.js` and `tests/e2e/featured-grid-visual.spec.js`.

| Review area | Start here | Existing tests or evidence |
| --- | --- | --- |
| 1. Normalization and malformed input | `FCG/block.json`, `FCG/render.php`, `get_featured_grid_settings` in `includes/featured-content-grid.php` | Feature PHP input fixtures and `tests/unit/featured-grid-editor.test.js` |
| 2. Eligibility and bound | `get_featured_grid_category/query_args/posts` | Feature PHP query arguments, post statuses, category hierarchy and counts |
| 3. Selection and fallback | `get_featured_grid_groups`, `FCG/featured-control.js` | Feature PHP/manual promotion and editor unavailable choice fixtures |
| 4. Global state | `get_featured_grid_posts`, `FCG/render.php` | Feature PHP main query/global post and two-instance checks |
| 5. Escaping and permalinks | `FCG/render.php`, `get_featured_grid_http_url/image/title` | Feature PHP URL, display title and output cases and visual link semantics |
| 6. Excerpt safety | `get_featured_grid_prose/excerpt_text/excerpt` | Feature PHP callback/HTTP absence, authored priority, traversal and Unicode |
| 7. Core preview permissions | `render_featured_grid_editor_preview`, `FCG/preview-request.js`, `FCG/render.php` | Feature PHP anonymous/subscriber and flag/host checks, editor public parity |
| 8. Preview races and recovery | `FCG/use-featured-grid-preview.js`, `preview-request.js`, `preview-response.js` | Featured editor unit and stale/retry/invalid-response browser coverage |
| 9. Persistence and multi-instance editing | `FCG/index.js`, `edit.js`, `inspector.js`, `category-control.js`, `category-data.js` | Featured browser save/reopen, Undo/Redo, duplication and pagination |
| 10. Responsive and accessibility | `FCG/style.scss`, `editor.scss`, `render.php`, `preview.js` | Visual fixture, scoped axe, native zoom and keyboard evidence, AC17–18 |
| 11. Internationalization and RTL | Bootstrap, `languages/custom-gutenberg-blocks.pot`, logical styles and generated RTL | Stage 5E RTL, 5F.1R POT and installed editor translation binding |
| 12. Original-block compatibility | Original three source directories, `includes/posts-grid.php`, bootstrap | `tests/e2e/blocks.spec.js`, `tests/integration/grid.php`, legacy fixture and Project 15 |
| 13. Supply chain | `package.json`, npm and Composer locks, generated assets | [Remediation record](SECURITY_REMEDIATION.md), emitted-module check and present [risk disposition](IMPLEMENTATION_HANDOVER.md#security-disposition-and-ci) |
| 14. CI | `.github/workflows/verify.yml`, disposable source/package configs | 10 upstream pins, preserved triggers/matrix, YAML and Bash validation, exact package filter |
| 15. Package integrity | `scripts/package.mjs`, built manifest and runtime inventory | Both retained ZIPs, install/activate, both fixtures and three browser workflows |
| 16. Demo isolation | `setup-nexora-insights.php`, `articles.json`, template and page fixtures in Project 16 docs | Guard, lifecycle, unrelated sentinel, asset credits and accepted live snapshot |

## Proposed verification for the independent reviewer

Run these after separate Stage 6 authorization in a disposable, LF-preserving copy. First inspect the full branch diff and frozen files. Use the checklist to report findings with severity, file, observed behavior, reproducible evidence, and separate proposed corrections. The current handover contains implementation verification and precedes independent review.

```sh
git log --reverse --oneline 6a9fff4..HEAD
git diff --stat 6a9fff4 HEAD
git diff --exit-code ff2c0ae HEAD -- src includes custom-gutenberg-blocks.php languages
git diff --exit-code 6a9fff4 HEAD -- docs/portfolio/project-15
npm ci --ignore-scripts
composer install --no-interaction --no-progress
npm run lint
composer lint
npm run test:unit
npm run build
npm run wp-env -- start --config=.wp-env.test.json
npm run test:integration
npm run test:e2e -- --browser=chromium
npm run wp-env -- stop --config=.wp-env.test.json
npm audit --json
npm audit --omit=dev --json
composer audit --format=json
npm ls ws --all
```

For archive verification use `.wp-env.package.json` with its separate mounted artifact and fixture directories. Use the package workflow's install and test commands on that site. Inspect the existing ZIP before generating a new one. Use the [Nexora setup guide](DEMO_SETUP.md) for a disposable repeat and preserve the owner’s live site at `http://localhost:8916/insights/`. For manual accessibility use the [owner-assisted checklist](OUTSTANDING_CONDITIONS.md#owner-assisted-verification) with an existing reader. The Windows WebKit native sequential-focus limitation and untested native Safari remain open.

## Review and release boundaries

Composer 2.11.4 is verified. The accepted npm moderate/low findings and four separate publisher high advisories stay temporary under the [documented controls](IMPLEMENTATION_HANDOVER.md#security-disposition-and-ci), subject to early reassessment and mandatory expiration at Stage 7. Four install scripts remain blocked. AC18 and AC24 stay partial. Hosted CI remains pending and requires separate authorization for remote operations. No known verification condition prevents independent review.

Stage 6 reviews implementation and reports defects, with corrections separately authorized. Stage 7 owns release docs, risk reassessment, verification, package/version and separately authorized publication. Stage 8 owns four genuine assets from working WordPress: **Dynamic Gutenberg Content Block**, **Configure Directly in Gutenberg**, **Real WordPress Data, Dynamic Results**, and **Built for Every Screen**. Stage 9 prepares the portfolio listing and gallery. Stage 10 publishes and verifies after explicit authorization.
