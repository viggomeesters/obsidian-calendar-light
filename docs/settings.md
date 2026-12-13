# Settings

| Setting | Default | Meaning |
| --- | --- | --- |
| Confirm before creating a note | On | Ask before a click on a day or week without a note creates it. |
| Week numbers | On | Show the week number column. |
| Weekly notes: Format | `gggg-[W]ww` | Name of a weekly note as a [Moment.js format](https://momentjs.com/docs/#/displaying/format/), for example `2026-W50`. |
| Weekly notes: Folder | empty | Folder of the weekly notes; empty is the vault root. |
| Weekly notes: Template | empty | Path of the note a new weekly note starts from. |

Daily notes use the format, folder and template of the core Daily notes plugin (*Settings → Daily notes*). A format may contain folders, such as `YYYY/MM/YYYY-MM-DD`; missing folders are created with the note.

## Template variables

A new note is its template with these variables filled in:

| Variable | Becomes |
| --- | --- |
| `{{title}}`, `{{date}}` | The note name, for example `2026-12-13` |
| `{{time}}` | The time now, `HH:mm` |
| `{{date:FORMAT}}`, `{{time:FORMAT}}` | The note's date with the time now, in a Moment.js format |
| `{{date+1d:FORMAT}}`, `{{date-1w}}` | The same, shifted; units `y` years, `q` quarters, `M` months, `w` weeks, `d` days, `h` hours, `m` minutes, `s` seconds |
| `{{yesterday}}`, `{{tomorrow}}` | The day before and after, in the note's format |
| `{{monday:FORMAT}}` … `{{sunday:FORMAT}}` | That day of the week, for weekly notes |

These are the variables of the Calendar plugin. One difference with the core Daily notes command: `{{date}}` is the date of the note in the note's own format, also for a note you create for another day. The plugin does not run Templater itself; a template plugin that acts on every new note still sees this one.
