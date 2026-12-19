# Recreate the Nexora services demo

Use a dedicated local wp-env site with Docker Compose, Node.js 24.18.0, and the locked npm dependencies. The repository configuration pins WordPress 7.1.5 and PHP 8.3. The theme is Twenty Twenty-Five.

## Start the isolated environment

Run from the repository root in PowerShell. Use another unused port and a distinct config filename and environment home if running a second reproduction alongside the original. The plugin mount is resolved from the repository root.

```powershell
npm ci
npm run build
New-Item -ItemType Directory -Force .local-tools | Out-Null
$demoConfig = Get-Content .wp-env.json -Raw | ConvertFrom-Json
$demoConfig.port = 8901
$demoConfig.config | Add-Member -NotePropertyName NEXORA_PROJECT_15 -NotePropertyValue $true
$demoConfig | ConvertTo-Json -Depth 8 | Set-Content .local-tools/project-15-env.json
$env:WP_ENV_HOME = Join-Path (Get-Location) '.local-tools/project-15-wp-env'
npm run wp-env -- start --config=.local-tools/project-15-env.json
npm run wp-env -- run cli --config=.local-tools/project-15-env.json wp theme activate twentytwentyfive
npm run wp-env -- run cli --config=.local-tools/project-15-env.json wp plugin status custom-gutenberg-blocks
npm run wp-env -- run cli --config=.local-tools/project-15-env.json wp rewrite structure '/%postname%/'
```

The config filename keeps the Docker project separate from the Field Guide. Keep the same environment home for subsequent commands. If necessary, consult the [Windows wp-env troubleshooting notes](../../IMPLEMENTATION_PLAN.md#verification-run). The dedicated site should use **English (United States)**. The rewrite command establishes the friendly frontend URL on a fresh install.

## Apply the demo

```powershell
npm run wp-env -- run cli --config=.local-tools/project-15-env.json --env-cwd=wp-content/plugins/custom-gutenberg-blocks wp eval-file docs/portfolio/project-15/setup-nexora.php apply
```

The importer checks the local environment marker, active theme and CTA registration. It checks for existing content before importing. A fresh site receives one published **Our Services** page at `our-services`. With the original Stage 4 fixture it preserves the page ID. On subsequent runs it requires the owned page and its installed content hash. If you have edited the demo since importing it, save a copy of your edits before reconciling and reapplying.

The fixtures contain the complete header, footer, template, and Gutenberg page content. The installer stores each template as a database customization for Twenty Twenty-Five and assigns the Nexora Services template to this page. The navigation links are nested in the header and footer blocks and point to `#top`, `#services`, `#approach`, or `#contact`. It changes the local site title to **Nexora** and adds a delimited section of custom CSS scoped to the Nexora classes. No style variation selection is required.

The importer uploads the two [bundled photos](ASSET_CREDITS.md) to the local Media Library and substitutes their actual attachment IDs and URLs into the native Image blocks. The CSS contains the six decorative line icons. No additional plugin or external asset URL is needed.

### Reproduce with the production ZIP

For acceptance, use a separate config filename, environment home, and unused
port. Derive the config from `.wp-env.package.json`, keep its empty
`plugins` array, use `.wp-env.json`'s current Core URL, add
`NEXORA_PROJECT_15: true` to `config`, and add
`"project-15-demo": "./docs/portfolio/project-15"` to `mappings`. Start that
config before uploading the ZIP through **Plugins → Add Plugin → Upload Plugin**.
Activate it and set the permalink structure to `/%postname%/`. Run
`wp eval-file /var/www/html/project-15-demo/setup-nexora.php apply` with
`wp-env run cli` and that config. After publishing, the installer prints
the current page permalink. With `/%postname%/` enabled, it ends in
`/our-services/`, including after reimport from draft. Use the same
command with `rollback` only on the disposable site during acceptance testing.

## Inspect the composition

- **Our Services** is the administrative page title. The displayed H1 is **Solutions built for your next chapter.** The Nexora Services template contains the header, main content, and footer and uses no Post Title block.
- The six service cards appear before the primary CTA. The approach area follows it and leads to the secondary CTA and contact section.
- The primary CTA stays centered with the default gradient and text. Its **Request a quote** link points to `#contact`.
- The secondary CTA stays left-aligned with `#EDF4F1` background and `#193E36` text. Its **Get in touch** link points to the same contact section.

Open [Our Services](http://localhost:8901/our-services/) in a logged-out window. In the dashboard open **Pages → Our Services → Edit**, then select each CTA in List View to inspect **Settings → Link**, **Styles → Color**, and the alignment toolbar. On the original local site the [editor is page 7](http://localhost:8901/wp-admin/post.php?post=7&action=edit). Fresh sites assign their own ID. Open **Appearance → Editor → Templates → Nexora Services** to inspect the layout and its two Nexora template parts. The shared Twenty Twenty-Five header and footer are separate.

On WordPress 7.1.5, the native Color controls may start hidden. Open the
CTA’s **Styles** tab, then **Background options → Show Color** for the
background or **Typography options → Show Color** for text. Use each
panel’s own **Color** control and **Reset** action.

## Roll back

The importer records the original page content, status, template assignment, and site title in the local database before applying the redesign. It leaves the original default theme template parts available. To return to the original page, use:

```powershell
npm run wp-env -- run cli --config=.local-tools/project-15-env.json --env-cwd=wp-content/plugins/custom-gutenberg-blocks wp eval-file docs/portfolio/project-15/setup-nexora.php rollback
```

On a fresh site this restores the imported page to its initial draft. On the existing site it restores the prior published page. It removes the marked Nexora CSS and restores the original title if the site still uses Nexora. The importer keeps its unused templates and media for reuse. It stops before restoring a page edited since import, so export that page content before reconciling any conflicting changes.
