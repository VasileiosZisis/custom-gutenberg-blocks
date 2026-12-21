# Recreate Nexora Insights & Resources

Use a fresh disposable wp-env site with Docker Desktop, Node.js 24.18.0,
the committed npm lockfile, and sufficient space for eight local JPEG uploads.
The verification baseline is WordPress 6.8, PHP 8.3, and the bundled
Twenty Twenty-Five theme. The installer requires WP-CLI, a loopback home URL,
`WP_ENVIRONMENT_TYPE=local`, and the explicit `NEXORA_PROJECT_16` marker.
Use a unique configuration, environment home, and port for this site.

## Start the isolated demo

Run in PowerShell from the repository root.

```powershell
npm ci --ignore-scripts
npm run build
New-Item -ItemType Directory -Force .local-tools | Out-Null
$insightsConfig = Get-Content .wp-env.test.json -Raw | ConvertFrom-Json
$insightsConfig.port = 8916
$insightsConfig.config | Add-Member -NotePropertyName WP_ENVIRONMENT_TYPE -NotePropertyValue 'local'
$insightsConfig.config | Add-Member -NotePropertyName NEXORA_PROJECT_16 -NotePropertyValue $true
$insightsConfigPath = Join-Path (Get-Location) '.local-tools/nexora-insights.json'
[IO.File]::WriteAllText($insightsConfigPath, ($insightsConfig | ConvertTo-Json -Depth 6))
$env:WP_ENV_HOME = Join-Path (Get-Location) '.local-tools/nexora-insights-wp-env'
npm run wp-env -- start --config=.local-tools/nexora-insights.json
npm run wp-env -- run cli --config=.local-tools/nexora-insights.json wp theme activate twentytwentyfive
npm run wp-env -- run cli --config=.local-tools/nexora-insights.json wp post list --post_type=post --post_status=publish --fields=ID,post_title,post_name
```

The grid's default source is All categories. On a freshly provisioned
demo site, check that post 1 is the automatically generated, unedited
`hello-world` sample. Draft that sample so the default query shows the
Nexora article set. If you see existing authored content, use a fresh site.
The fixture importer leaves the starter post and unrelated records alone.

```powershell
npm run wp-env -- run cli --config=.local-tools/nexora-insights.json wp post get 1 --fields=ID,post_name,post_status,post_content --format=json
npm run wp-env -- run cli --config=.local-tools/nexora-insights.json wp post update 1 --post_status=draft
npm run wp-env -- run cli --config=.local-tools/nexora-insights.json --env-cwd=wp-content/plugins/custom-gutenberg-blocks wp eval-file docs/portfolio/project-16/setup-nexora-insights.php apply
```

Open [Insights & Resources](http://localhost:8916/insights/). The installer
prints the page permalink and ID, which also work when the site's permalink
structure differs. Use **Pages → Insights & Resources → Edit** to inspect
the dynamic block and **Appearance → Editor → Templates → Nexora Insights**
to inspect the page template. The verification site's page ID is 31.

The header's Home, Services, Insights, and Contact destinations are on-page
anchors. Home returns to the introduction. Services and Contact point to the
footer's practice summary and disclosure. The demo has no separate home,
service, or contact destination.

## Repeat and restore

The importer identifies its posts, media, template records, page, and terms
by Project 16 slug and ownership metadata. Repeating `apply` reuses the
owned IDs and existing content. It republishes the seven default articles
and page if they are in draft. It preserves any unrelated custom CSS and
adds its own scoped section once. A collision with an unowned fixture slug
reports an error.

The articles use the dates in `articles.json` at noon in the site timezone,
with matching GMT dates. A write-scoped status filter ensures the fictional
published dates stay published when reproducing the fixture before those
dates. The eighth article starts as a draft. Use the same configuration
filename and `WP_ENV_HOME` on every command.

```powershell
$insightsFixture = 'docs/portfolio/project-16/setup-nexora-insights.php'
$insightsCli = @('run', 'cli', '--config=.local-tools/nexora-insights.json',
  '--env-cwd=wp-content/plugins/custom-gutenberg-blocks', 'wp', 'eval-file', $insightsFixture)
npm run wp-env -- @insightsCli status
npm run wp-env -- @insightsCli apply
```

To demonstrate an article update:

1. Run `status` and record `page.id`, `page.content_hash`, and
   `page.modified_gmt`. Open the public page and confirm the default three
   cards and **Building a More Resilient Business** as the featured article.
2. Run `npm run wp-env -- @insightsCli publish-update` to publish **Turning
   Business Insights into Action** at its fixed December 19 date.
3. Reload the public URL. The new article should be featured, followed by
   **Building a More Resilient Business** and **Creating Smarter Workflows**.
   Run `status` again and compare the page fields before and after.
4. Run `npm run wp-env -- @insightsCli restore` and reload. The update
   article is now a draft and the original three-card selection is restored.

`npm run wp-env -- @insightsCli cleanup` drafts the owned page and articles
and removes the marked custom CSS section. It retains template records,
attachments, and categories for reuse, including media or categories that
might be referenced elsewhere. Re-run `apply` to restore the page. Stop only
this environment with `npm run wp-env -- stop --config=.local-tools/nexora-insights.json`.

The Stage 5D checks used an LF-preserving source snapshot and its root
`.wp-env.nexora-insights.json`. On the Windows host, the existing
WordPress.org DNS fallback was loaded through `NODE_OPTIONS` as described in
the repository's [implementation workflow](../../IMPLEMENTATION_PLAN.md#verification-run).
