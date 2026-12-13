# Contributing

Open an issue first for anything larger than a small fix, so we can agree on the approach.

## Check

One command runs everything a change must pass: the manifest and version rules, the build, the tests and the official Obsidian lint.

```bash
npm ci
./scripts/check.sh
```

Enable the pre-push hook once per clone so the check runs before every push:

```bash
git config core.hooksPath .githooks
```

GitHub Actions is not in use for this repository. After pushing a branch, the maintainer runs:

```bash
./scripts/ci-local.sh
```

It clones the pushed commit into `~/.cache/obsidian-calendar-light/ci/`, runs `./scripts/check.sh` there and reports the result on the commit as the status `ci/local`. A pull request merges only when its head commit has that status green. The script runs the commit's own code on the maintainer's machine, so it only accepts the head of a branch in this repository.

## Rules

- Opening the view must stay free of vault and folder listings and of note reads: only path lookups for what is on screen (see [how it works](docs/how-it-works.md)).
- Date rules live in `src/grid.ts`, free of Obsidian, with tests in `test/`.
- UI text is English. No network access, no telemetry.
- Do not name a view method after an internal one of Obsidian's `View` (`open`, `close`, `load`): it silently replaces it.

## Screenshots

The images in `docs/images/` are real captures from a test vault with made-up notes; see [docs/screenshots.md](docs/screenshots.md) to make them again.
