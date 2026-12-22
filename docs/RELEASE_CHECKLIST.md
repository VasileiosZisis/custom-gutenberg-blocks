# Release checklist

## v0.2.0 publication gates

1. The owner approved the WebSocket remediation and accepted the remaining
   17 moderate and 3 low development findings for v0.2.0 under the documented
   exposure restrictions. The owner passed the practical accessibility checks
   with Windows Narrator and Edge, approved AC18 as PASS, and accepted the
   completed Stage 7 local release preparation. See the
   [security decision](portfolio/project-16/SECURITY_REMEDIATION.md#stage-7-release-reassessment)
   and [acceptance matrix](portfolio/project-16/ACCEPTANCE_MATRIX.md).
2. After remote authorization, push the prepared feature branch and open a
   pull request against main. Verify the quality, six WordPress profiles,
   and installed-package jobs. Review the final diff and obtain merge approval.
3. After merge, verify main and the final release commit. Use the original
   inner plugin ZIP from a successful verification run for that commit.
   The workflow produces a tested artifact. GitHub release publication and
   asset upload are manual. Compare the inner ZIP's inventory and member
   bytes with the local candidate and investigate any unexpected difference.
   Generate `SHA256SUMS.txt` from the exact ZIP being attached.
4. After tag and release approval, create the annotated `v0.2.0` tag at
   the verified release commit. Draft the GitHub release with
   [v0.2.0 notes](RELEASE_NOTES.md#v020--featured-content-grid), attach the
   verified ZIP and checksum, then publish when approved.
5. Verify the public release page, installed plugin download and checksum.
   Synchronize local refs and main. Preserve the published v0.1.0 tag.

## v0.1.0 historical record

## Verified inputs

- [x] Release metadata, block metadata, and the changelog agree on `0.1.0`.
- [x] Implementation commit `85129118857f65ffa8599ed03a117bf870443c94`
  passed all eight jobs. [CI run 47907378506](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/runs/47907378506).
- [x] The original inner `custom-gutenberg-blocks-0.1.0.zip` from artifact
  `16101040098` passed both supported-stack installation and lifecycle checks.
  [Artifact](https://github.com/VasileiosZisis/custom-gutenberg-blocks/actions/runs/47907378506/artifacts/16101040098) ·
  [QA record](QA_REPORT.md#exact-ci-artifact-verification).
- [x] The ZIP SHA-256 matches [SHA256SUMS.txt](../SHA256SUMS.txt).
- [x] Portfolio captures and artwork credits are recorded in the
  [screenshot guide](SCREENSHOT_GUIDE.md).
- [x] Publication checks covered repository files and reachable Git history
  for credential patterns and personal filesystem paths, plus a visual
  review of all five screenshots. The separate Git metadata gate remains open.
- [ ] Confirm the historical author email may be disclosed before switching
  visibility. Existing commits reachable from `main` and the pull request
  include a personal address in Git metadata. GitHub makes history and
  Actions logs visible when a repository goes public. If the address should
  remain private, pause publication and decide on a separate history and
  provenance plan. Changing the email for future commits leaves historical
  addresses intact. [GitHub visibility guidance](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility) ·
  [Commit email guidance](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address).

## Publication steps after approval

1. Open [PR #1](https://github.com/VasileiosZisis/custom-gutenberg-blocks/pull/1).
   Confirm it targets `main`, the latest documentation commit is present,
   and required checks and reviews are satisfied. Choose **Create a merge
   commit** if available, then **Merge pull request → Confirm merge**. This
   preserves the verified implementation commit in the history.
   [GitHub merge instructions](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/merging-a-pull-request).
2. Fetch the merged source and confirm that the tag target contains the
   intended portfolio files and has no production or packaging difference
   from the verified implementation. Run these commands in PowerShell
   from the repository root.

   ```powershell
   git fetch origin main
   $releaseCommit = git rev-parse origin/main
   $verifiedCommit = '85129118857f65ffa8599ed03a117bf870443c94'
   git diff --name-status $verifiedCommit $releaseCommit
   git diff --exit-code $verifiedCommit $releaseCommit -- . ':(exclude)docs/**' ':(exclude)README.md' ':(exclude)CHANGELOG.md' ':(exclude)SHA256SUMS.txt'
   if ($LASTEXITCODE -ne 0) { throw 'Release inputs differ from the verified implementation' }
   ```

3. After the history privacy decision, open **Settings → General → Danger
   Zone → Change repository visibility**. Select **Make public**, confirm
   the repository name, review the effects, and confirm the visibility change.
   Check the repository and README in a signed-out browser.
   [GitHub visibility instructions](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility).
4. Confirm the ZIP beside the checksum file before creating the tag. The
   verified local ZIP is under `dist/ci/`. To restore it, download artifact
   `16101040098` and extract its original inner ZIP. Attach that inner ZIP
   to the release. The Actions wrapper and GitHub source archives serve
   different purposes.

   ```powershell
   $releaseZip = 'dist/ci/custom-gutenberg-blocks-0.1.0.zip'
   $expectedHash = (Get-Content SHA256SUMS.txt -Raw).Trim().Split()[0]
   if ((Get-FileHash $releaseZip -Algorithm SHA256).Hash -ne $expectedHash) {
       throw 'The installable ZIP does not match the verified checksum'
   }
   git ls-remote --tags origin refs/tags/v0.1.0
   ```

   If the remote tag already exists, confirm its target before continuing.
   For a new tag, use the exact merge commit inspected in step 2.

   ```powershell
   git tag -a v0.1.0 $releaseCommit -m 'Custom Gutenberg Blocks v0.1.0'
   git push origin refs/tags/v0.1.0
   ```

5. Open **Releases → Draft a new release → Choose a tag**, then select
   `v0.1.0`. Use the title **Custom Gutenberg Blocks v0.1.0 — Initial Release**.
   Paste the body of the [release notes](RELEASE_NOTES.md) and attach
   `custom-gutenberg-blocks-0.1.0.zip` and `SHA256SUMS.txt`. Review the draft,
   publish it as the latest stable release, and check the download from the
   published Assets section against the checksum.
   [GitHub release instructions](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository).

## Repository presentation

**Description**

A WordPress plugin with native Call to Action and Feature Card blocks and a server-rendered Posts Grid.

**Suggested topics**

`wordpress`, `gutenberg`, `wordpress-plugin`, `block-editor`, `php`, `scss`,
`portfolio`
