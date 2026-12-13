# Agent notes

- Obsidian plugin in TypeScript, bundled with esbuild into `main.js` (not tracked).
- The one check: `./scripts/check.sh` (shared `check-obsidian.sh`: manifest, versions, build, `node --test`, official lint). The pre-push hook runs it too.
- The point of this plugin is speed: opening the view does path lookups for the visible days and weeks only. Never add a vault or folder listing, a note read or an index to the open path; see `docs/how-it-works.md`.
- Date rules live in `src/grid.ts`, free of Obsidian, and are tested in `test/`.
- Do not name a view method after an internal method of Obsidian's `View` (`open`, `close`, `load`).
- UI text in English. No network access, no telemetry.
- Work goes Issue → branch → pull request → merge. GitHub Actions is not in use: push the branch and run `./scripts/ci-local.sh`, which reports the `ci/local` status; merge on green. Add no workflows.
- Releases and the community submission only on the maintainer's instruction: `RELEASING.md`.
