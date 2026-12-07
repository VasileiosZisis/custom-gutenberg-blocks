# Known limitations

## Compatibility and release coverage

The declared minimums are WordPress 6.8 and PHP 8.3. The
[QA report](QA_REPORT.md) lists the exact tested Core/PHP pairs, themes, and
browser engines. WordPress Core's compatibility table excludes PHP 8.5 for
the WordPress 6.8 branch. The current coverage targets single-site WordPress
and its built-in block editor. Multisite, headless output, standalone
Gutenberg, other theme combinations, and other Core/PHP versions require
separate verification. [WordPress Core PHP matrix](https://make.wordpress.org/core/handbook/references/php-compatibility-and-wordpress-versions/).

The final candidate's below-minimum checks confirmed normal Core activation
rejection on WordPress 6.7.12 with PHP 8.3.37 and on WordPress 7.1.5 with
PHP 8.2.36. These checks cover separate isolated activation attempts.
[Remediation QA](QA_REPORT.md#below-minimum-activation).

## Accessibility

The browser suite checks the rendered plugin blocks and several keyboard
interactions. Browser inspection also verifies that preview messages reach
WordPress's polite live region. **Requires Manual Verification** covers spoken
announcements, screen-reader reading order, and a complete keyboard walkthrough
of Core's editor and Media Library with assistive technology. Automated axe
results provide rule-level evidence for the tested content and theme.

Site authors choose heading levels, meaningful links, and image descriptions.
They also control custom colors through WordPress, so contrast needs checking
when choosing new colors or switching themes. The plugin's confirmed contrast
results cover its predefined appearances and the QA fixture colors.

## Dynamic content

Dynamic Posts Grid includes only eligible public post types and published,
password-free records. Sites with membership, paywall, or content-restriction
plugins must verify whether those plugins impose access rules beyond Core
post visibility. Test each intended source in both the editor and an anonymous
session. Page or object caches can delay updates after posts change.

## Development environment

On the Windows QA host, wp-env's Node DNS probe for WordPress.org returned
`ECONNREFUSED` even though Windows resolution and HTTPS succeeded. The QA runs
used the workspace-local system-resolver fallback described in the
[implementation handoff](IMPLEMENTATION_PLAN.md#verification-run). The release
ZIP requires only WordPress and PHP. Local tooling, test fixtures, and captures
stay outside it.

The npm advisory scan applies to the locked tools used to build and test
the plugin. The shipped ZIP relies on WordPress-provided runtime packages and
contains neither the npm nor Composer dependency tree. Limit development
servers and debugger interfaces to trusted local use and avoid running the
toolchain on untrusted sources. See the [remediation QA record](QA_REPORT.md#release-remediation)
for affected paths and update considerations.
