# Release procedure

## Stable releases

Publish stable NL Radio releases in the same commit-driven way as Top 2000.
After the changes have been tested, update the manifest, exact-version test,
documentation and changelog. Create or update `.github/stable-release.md`:

```markdown
# vX.Y.Z

**Korte Nederlandse titel / Short English title**

## Nederlands

- Nederlandse wijzigingen.

## English

- English changes.
```

Include the release notes file and version changes in **one commit** on `main`
with the exact commit message `Publish stable vX.Y.Z`. Pushing that commit
automatically starts **Stable publiceren**. The workflow verifies the commit
message, manifest version and notes heading, runs the existing full test
workflow, then builds and publishes the HACS ZIP as `nl_radio.zip`.
It refuses to reuse an existing release or tag and refreshes download statistics
after publication. Ordinary commits do not publish releases.

Wait for the publish job to succeed and verify that the release is marked latest,
is not a draft or prerelease, and includes the ZIP. Verify HACS
installation/update on actual hardware where possible.

## Prereleases and manual recovery

The existing **Publish release with HACS ZIP** workflow on `main` remains
available for explicitly requested prereleases and recovery of an unpublished
version. Never dispatch it for a version already being published automatically.
Both workflows share a concurrency group; neither may replace an existing
release or tag. Do not edit historical tags.

Daily download snapshots are retained for 90 days; the Home Assistant Analytics
report remains separate and opt-in. Downloads include repeat downloads and
updates, not unique installations. Source-only releases predating v1.1.1 cannot
be measured. Verify downgrade in HACS, especially older releases without the asset.
