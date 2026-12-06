# Custom Gutenberg Blocks contributor instructions

Custom Gutenberg Blocks is a native WordPress block plugin by Vasilis Zisis. Use
`custom-gutenberg-blocks` for the plugin slug and text domain, `vz-blocks` for
block names, `VZ_Blocks` for PHP code that needs a namespace, and
`GPL-2.0-or-later` for the project license.

## Scope and build targets

- Read [the specification](docs/PROJECT_SPEC.md), [architecture](docs/ARCHITECTURE.md),
  [implementation plan](docs/IMPLEMENTATION_PLAN.md), and [test plan](docs/TEST_PLAN.md)
  before changing block behavior, dependencies, version floors, or release contents.
- The initial scope covers Call to Action, Feature Card, and Dynamic Posts Grid.
  Keep additions within the requested task and use WordPress core APIs and UI.
- Treat WordPress 7.0 and PHP 8.3 as the proposed minimums until reviewed. Code
  against the adopted floors and report actual tested versions separately.
- Use JavaScript, PHP, SCSS, and the project's locked `@wordpress/scripts`
  toolchain. WordPress supplies React and the editor packages at runtime.

## Architecture and coding standards

- Keep each block in `src/<block-slug>/` with its own API version 3 `block.json`.
  Edit source and regenerate `build/`. Register the generated collection once on
  `init` using `wp_register_block_types_from_metadata_collection()`.
- Use `useBlockProps()` in the editor, `useBlockProps.save()` for static
  serialization, and `get_block_wrapper_attributes()` for PHP-rendered markup.
  Keep editor-only styles separate from shared block styles.
- Treat block names, attribute defaults and selectors, and static saved markup as
  persisted contracts. Preserve published fixtures and add block deprecations
  with migrations when a static save change requires them.
- Follow WordPress coding standards with the project linters. Prefer descriptive
  names, native editor controls, and small functions close to their callers.
  Keep styles scoped to the block and support keyboard input, visible focus,
  logical reading order, RTL, and narrow containers.
- Translate interface and fallback strings in JS, PHP, and metadata with the
  project text domain. Preserve user-authored text as content.
- Maintain the package lockfiles and review dependency changes for the supported
  WordPress/PHP floors. Keep build, lint, test, and release dependencies on
  development machines and CI.

## Security and data handling

- Treat stored block attributes as untrusted. Validate choices against explicit
  allowlists, normalize types, and bound numeric inputs in PHP before querying
  or rendering. Use context-appropriate escaping at output and WordPress's
  approved HTML helpers for generated markup.
- Build the grid from registered, eligible post types and published,
  password-free records. Recheck eligibility at render time. Pass explicit query
  arguments to `WP_Query` and avoid changing the global post or main query.
- Validate static link and media URLs in editor input and saved markup. Preserve
  authoring values as specified. Keep RichText formats limited and use WordPress
  serialization and its normal content permissions.
- Reuse core permissions for editor preview requests. Any future write endpoint
  requires its own authorization check and applicable nonce handling.

## Verification

- Follow [the test plan](docs/TEST_PLAN.md) and run the relevant checks from the
  [implementation workflow](docs/IMPLEMENTATION_PLAN.md). Exercise static
  insert/save/reopen and rendered frontend behavior when a block changes.
- Confirm generated metadata, assets, and PHP templates agree after a clean
  build. Test the distributable archive on a separate WordPress instance for
  release work.
- Record commands, versions, results, and blockers in the handoff. Treat checks
  as pending until they run successfully. Use disposable environments for
  database resets, integration suites, and packaging smoke tests.
