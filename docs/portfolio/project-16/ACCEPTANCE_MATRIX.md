# Project 16 acceptance traceability

Stage 5E used current source, a separate verification ZIP, and isolated Nexora sites. The [QA record](QUALITY_ASSURANCE.md) names the test runs and evidence directory. `PARTIAL` marks specific remaining work. The matrix has no aggregate coverage score.

The [Stage 5F.1R remediation record](SECURITY_REMEDIATION.md) adds evidence
from the fresh source and installed-package environments. Security and
workflow conditions are tracked there as release-readiness conditions.

Stage 5F.2 reconciled all 24 rows against the actual implementation and retained evidence. File names for the featured editor resolve under `src/featured-content-grid/`, and PHP helper symbols resolve in `includes/featured-content-grid.php`. Unless a row identifies a narrower environment, the feature PHP fixture ran on all six source profiles and the installed ZIP. Editor and visual evidence is primarily at WordPress 6.8/PHP 8.3.38, with focused cross-engine and installed-package coverage specified in the [compatibility table](IMPLEMENTATION_HANDOVER.md#quality-evidence-and-limitations). Results cover the stated fixtures and environments.

Stage 6C rechecked the corrections on WordPress 6.8 and PHP 8.3.38.
The [Stage 6C regression record](QUALITY_ASSURANCE.md#stage-6c-local-regression)
adds current evidence for AC12, AC15, AC18, AC19, AC22, and AC23. The totals
remain **22 PASS, 2 PARTIAL, and 0 FAIL**.

Stage 7 repeated the floor package checks with the local v0.2.0 candidate.
The [Stage 7 QA record](QUALITY_ASSURANCE.md#stage-7-release-candidate)
updates AC01, AC02, AC12, AC13, AC17, and AC21–23 evidence. The owner’s practical
accessibility checks complete AC18. The owner approved the four Stage 8
[gallery masters](SCREENSHOTS.md), completing AC24. The current totals are
**24 PASS, 0 PARTIAL, and 0 FAIL**.

| ID | Requirement | Implementation | Test and environment | Result | Evidence and limitations |
| --- | --- | --- | --- | --- | --- |
| AC01 | Registration and inserter availability | block.json, index.js, plugin bootstrap | PHP registration fixture and editor save/reopen, source and ZIP | PASS | `tests/integration/featured-content-grid.php`, Chromium browser logs |
| AC02 | Saved attribute persistence | block.json, edit.js, inspector.js | Editor save/reopen, floor Chromium, Firefox, WebKit and ZIP | PASS | `tests/e2e/featured-content-grid.spec.js` |
| AC03 | Independent instances | edit.js, use-featured-grid-preview.js, PHP renderer | Native duplicate/edit/remove, concurrent preview, and PHP two-instance query check | PASS | Editor and PHP fixtures on source floor |
| AC04 | Published eligible posts only | PHP query helpers and render.php | Instrumented query, all excluded status and content-type cases | PASS | PHP fixture on floor and ZIP |
| AC05 | Direct category membership | category-data.js, category-control.js, PHP category helpers | PHP direct membership and editor category pagination/deletion | PASS | PHP fixture and Chromium browser logs |
| AC06 | Count and deterministic order | inspector.js and PHP query helpers | 3, 5, and 7 in both directions, including publication ties | PASS | PHP fixture and visual browser log |
| AC07 | Automatic feature | get_featured_grid_groups, Nexora fixture | PHP first eligible article and real Nexora draft publication | PASS | PHP fixture, `demo-{before,update,restored}.txt` |
| AC08 | Manual feature | featured-control.js, get_featured_grid_groups | Bounded PHP promotion and editor preview/save | PASS | PHP and Featured Content Grid editor fixtures |
| AC09 | No duplicate featured card | get_featured_grid_posts and get_featured_grid_groups | Exact rendered permalink sequence for all counts and both orders | PASS | PHP fixture, 6 manual promotion cases |
| AC10 | Unavailable manual selection falls back | featured-control.js, get_featured_grid_groups | Draft/deleted/out-of-category cases, editor restores stored manual ID | PASS | PHP fixture and editor save/reopen |
| AC11 | Content changes without page save | render.php and Nexora fixture | PHP saved-host edits and real Nexora update/restore | PASS | Host hash and modification time in fixture checks and demo evidence |
| AC12 | Accurate editor preview | preview request/response/hook, PHP dispatch/render | Core permissions, preview parity, malformed response recovery, stale responses, and keyboard retry | PASS | PHP fixture, editor workflows and unit tests |
| AC13 | Both layouts | style.scss and render.php | Actual container geometry, image proportions and article groups | PASS | Visual fixture, desktop and editor captures |
| AC14 | Both presets | inspector.js, render.php, excerpt helpers | Dates and excerpts in detailed mode, compact omission, and native undo/redo | PASS | PHP and Chromium browser fixtures |
| AC15 | Missing images and excerpts | render.php, image and excerpt helpers | Mixed image fixtures, safe fallback, and native Quote order and truncation | PASS | Visual and PHP fixtures, plus HTTP output from the corrected ZIP |
| AC16 | Empty and partial result sets | render.php and get_featured_grid_groups | 0–5 and 7 in focused browser cases, plus 6 in PHP | PASS | Visual and PHP fixtures |
| AC17 | Reflow at 320 CSS pixels | style.scss and editor.scss | Natural page width, overflow and text-spacing overrides | PASS | Visual fixture and Nexora scans |
| AC18 | Keyboard and accessibility | render.php, preview.js and shared/editor styles | Stage 5E scoped axe, focus and reflow, Stage 5F.1 native Brave 200% zoom and public keyboard traversal, Stage 6C keyboard retry, and Stage 7 Windows Narrator with Edge | PASS | The owner passed frontend navigation, Gutenberg Inspector controls, and preview retry. Native Safari remains untested. Windows Playwright WebKit skips even plain links during sequential focus. [Stage 7 practical results](OUTSTANDING_CONDITIONS.md#stage-7-practical-accessibility-results) |
| AC19 | Safe attributes and content | get_featured_grid_settings, excerpt and URL helpers, preview-response.js | Strict normalized types, bounded excerpts, output and Core permissions checks | PASS | PHP and unit fixtures. Stage 6C verifies the rejected Core view context and successful edit response shape separately. |
| AC20 | One bounded content query | get_featured_grid_query_args/posts | `pre_get_posts` instruments one query per valid block and zero for invalid category | PASS | PHP fixture. Counts `WP_Query` calls, not SQL statements. |
| AC21 | Original three blocks | Original block sources and shared bootstrap | Source and package browser workflows, released source comparison, Project 15 reproduction | PASS | Original fixtures and `project-15-regression.json` |
| AC22 | Quality commands | package.json, composer.json, .gitattributes, test fixtures and verify.yml | Locked unit suite, lint, PHP syntax, integration, and production build | PASS | Stage 6C controlled Windows PHP LF checkout and local regression. Hosted CI verification remains pending. |
| AC23 | Installable ZIP | scripts/package.mjs and .wp-env.package.json | ZIP allowlist, activation, PHP fixtures, and browser workflows | PASS | Stage 6C corrected ZIP verified in a fresh installation with no source plugin mount. |
| AC24 | Documentation and genuine portfolio evidence | Project 16 docs and setup-nexora-insights.php | Four owner-approved Stage 8 compositions from the published v0.2.0 plugin on a disposable Nexora copy | PASS | [Gallery masters, capture provenance, and exact demo restoration](SCREENSHOTS.md) |
