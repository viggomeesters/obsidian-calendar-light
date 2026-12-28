# Releasing

A release is made only by the maintainer, or by an agent the maintainer asked to release.

GitHub Actions is not in use, so a release is built locally from a clean clone of `origin/main`:

1. Set the same version in `manifest.json` and `package.json`, add it to `versions.json` with its `minAppVersion`, and move the `[Unreleased]` notes in `CHANGELOG.md` under the new version and date.
2. Run `./scripts/check.sh` and merge the change through a pull request with a green `ci/local` status (see [CONTRIBUTING.md](CONTRIBUTING.md)).
3. Release:

```bash
./scripts/release-local.sh 0.1.0 --dry-run   # everything except tagging and publishing
./scripts/release-local.sh 0.1.0
```

The script clones `origin/main` into `~/.cache/obsidian-calendar-light/release/`, checks that `manifest.json` has that version and `CHANGELOG.md` a section for it, runs `scripts/check.sh`, writes `SHA256SUMS.txt`, tags (exactly the version, no `v`) and pushes the tag, creates the release with `main.js`, `manifest.json`, `styles.css` and the checksums, and reads it back with `scripts/check.sh --release`. Nothing from your working tree is published, and there is no build attestation. If publishing fails after the tag was pushed, the script removes the tag and any draft, so it can be run again. It never removes a release that is already public, or one whose state it cannot read; once a release exists it stays as it is and a fix gets a new version.

Verify downloaded assets with `shasum -a 256 -c SHA256SUMS.txt`.

## Community plugins

The plugin is in the [community directory](https://community.obsidian.md/plugins/calendar-light) under the id `calendar-light`. Obsidian offers a new version to users from its GitHub release and the `manifest.json` on `main`, so check each release with `./scripts/check.sh --release`.
