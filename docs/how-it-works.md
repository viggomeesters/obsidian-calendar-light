# How it works

## What opening costs

The view draws six weeks. For each of the 42 days and 6 week numbers it builds the path the note would have (`daily/2026-12-13.md`) and asks Obsidian whether that path exists (`vault.getAbstractFileByPath`, a lookup in a map). That is the whole cost: at most 48 lookups, whatever the size of the vault.

It does not:

- list the vault or the daily notes folder;
- read notes, count words or tasks;
- keep an index of its own.

Measured on 13 December 2026 in a vault of 101,400 files (Obsidian 1.12.7, macOS), as the time of `leaf.setViewState({ type: "calendar-light" })` on a sidebar tab: 22 ms the first time and about 4 ms after that; drawing a month again takes under 1 ms. The Calendar plugin 1.5.10 took 607 ms in the same tab.

```js
// In the developer console, with the calendar open:
const leaf = app.workspace.getLeavesOfType("calendar-light")[0];
await leaf.setViewState({ type: "empty" });
const start = performance.now();
await leaf.setViewState({ type: "calendar-light" });
performance.now() - start;
```

## Staying up to date

| Event | What happens |
| --- | --- |
| A note is created, renamed or deleted | If its path belongs to a day or week on screen, that one dot changes. Other files cost one map lookup. |
| Another note is opened | The cell of the active note gets its outline. |
| Once a minute | If the date or the Daily notes settings changed, the grid is drawn again. |

Vault events during start-up are Obsidian loading the existing files; the view only starts listening when the layout is ready.

## Week start and week numbers

The calendar uses the Moment.js locale that matches your system language (for example `en-GB`: weeks start on Monday, ISO week numbers), without changing Obsidian's own locale. Weekly note names are formatted in that same locale, so the number in the file name is the number in the grid. This follows the device: on a device with another system language (for example `en-US`, where weeks start on Sunday) the same week can get another number, and so another weekly note. Use one system language on the devices that share a vault. Daily note names are formatted in Obsidian's locale, as the core Daily notes plugin does.

## Daily notes settings

Format, folder and template come from the core Daily notes plugin. Obsidian has no public API for them: while the core plugin is on, the calendar reads its live settings; while it is off, it reads `daily-notes.json` in the configuration folder once at start-up. If neither is there it uses `YYYY-MM-DD` in the vault root without a template.

## Source

| File | Holds |
| --- | --- |
| `src/grid.ts` | Date rules without Obsidian: the six weeks, locale choice, note paths, template variables. Tested in `test/`. |
| `src/notes.ts` | Daily notes settings and creating a note from its template. |
| `src/view.ts` | The sidebar view. |
| `src/confirm.ts` | The question before a note is created. |
| `src/settings.ts` | The settings tab. |
