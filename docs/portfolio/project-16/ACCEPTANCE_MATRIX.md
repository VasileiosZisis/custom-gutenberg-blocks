# Project 16 acceptance traceability

Stage 5E used current source, a separate verification ZIP, and isolated Nexora sites. The [QA record](QUALITY_ASSURANCE.md) names the test runs and evidence directory. `PARTIAL` marks specific remaining work. The matrix has no aggregate coverage score.

The [Stage 5F.1R remediation record](SECURITY_REMEDIATION.md) adds evidence
from the fresh source and installed-package environments. Security and
workflow conditions are tracked there as release-readiness conditions.

| ID | Requirement | Test and environment | Result | Evidence and limitations |
| --- | --- | --- | --- | --- |
| AC01 | Registration and inserter availability | PHP registration fixture and editor save/reopen, source and ZIP | PASS | `tests/integration/featured-content-grid.php`, Chromium browser logs |
| AC02 | Saved attribute persistence | Editor save/reopen, floor Chromium, Firefox, WebKit and ZIP | PASS | `tests/e2e/featured-content-grid.spec.js` |
| AC03 | Independent instances | Native duplicate/edit/remove, concurrent preview, and PHP two-instance query check | PASS | Editor and PHP fixtures on source floor |
| AC04 | Published eligible posts only | Instrumented query, all excluded status and content-type cases | PASS | PHP fixture on floor and ZIP |
| AC05 | Direct category membership | PHP direct membership and editor category pagination/deletion | PASS | PHP fixture and Chromium browser logs |
| AC06 | Count and deterministic order | 3, 5, and 7 in both directions, including publication ties | PASS | PHP fixture and visual browser log |
| AC07 | Automatic feature | PHP first eligible article and real Nexora draft publication | PASS | PHP fixture, `demo-{before,update,restored}.txt` |
| AC08 | Manual feature | Bounded PHP promotion and editor preview/save | PASS | PHP and Featured Content Grid editor fixtures |
| AC09 | No duplicate featured card | Exact rendered permalink sequence for all counts and both orders | PASS | PHP fixture, 6 manual promotion cases |
| AC10 | Unavailable manual selection falls back | Draft/deleted/out-of-category cases, editor restores stored manual ID | PASS | PHP fixture and editor save/reopen |
| AC11 | Content changes without page save | PHP saved-host edits and real Nexora update/restore | PASS | Host hash and modification time in fixture checks and demo evidence |
| AC12 | Accurate editor preview | Core permissions, preview parity, malformed response recovery and stale responses | PASS | PHP fixture, editor workflows and unit tests |
| AC13 | Both layouts | Actual container geometry, image proportions and article groups | PASS | Visual fixture, desktop and editor captures |
| AC14 | Both presets | Dates and excerpts in detailed mode, compact omission, and native undo/redo | PASS | PHP and Chromium browser fixtures |
| AC15 | Missing images and excerpts | Mixed image fixtures and safe fallback/empty excerpt coverage | PASS | Visual and PHP fixtures |
| AC16 | Empty and partial result sets | 0–5 and 7 in focused browser cases, plus 6 in PHP | PASS | Visual and PHP fixtures |
| AC17 | Reflow at 320 CSS pixels | Natural page width, overflow and text-spacing overrides | PASS | Visual fixture and Nexora scans |
| AC18 | Keyboard and accessibility | Stage 5E scoped axe, focus and reflow, plus Stage 5F.1 native Brave 200% zoom, public keyboard traversal and a targeted Gutenberg focus check | PARTIAL | Both desktop layouts passed. Practical screen-reader and manual Gutenberg checks remain open. Windows Playwright WebKit skips even plain links during sequential focus. [Stage 5F.1 evidence](OUTSTANDING_CONDITIONS.md) |
| AC19 | Safe attributes and content | Strict normalized types, bounded excerpts, output and Core permissions checks | PASS | PHP and unit fixtures. Coverage is limited to tested input classes. |
| AC20 | One bounded content query | `pre_get_posts` instruments one query per valid block and zero for invalid category | PASS | PHP fixture. Counts `WP_Query` calls, not SQL statements. |
| AC21 | Original three blocks | Source and package browser workflows, released source comparison, Project 15 reproduction | PASS | Original fixtures and `project-15-regression.json` |
| AC22 | Quality commands | Locked unit suite, lint, PHP syntax, integration, and production build | PASS | QA command results and Chromium suite |
| AC23 | Installable ZIP | ZIP allowlist, activation, PHP fixtures, and browser workflows | PASS | ZIP checksum and installed-package logs |
| AC24 | Documentation and genuine portfolio evidence | Technical handoff and genuine WordPress engineering evidence | PARTIAL | Stage 8 final Fiverr gallery assets remain pending |
