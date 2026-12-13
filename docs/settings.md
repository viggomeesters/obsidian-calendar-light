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
| `{{date+1d:FORMAT}}`, `{{date-1w}}` | The same, shifted; units `y q m w d h s` |
| `{{yesterday}}`, `{{tomorrow}}` | The day before and after, in the note's format |
| `{{monday:FORMAT}}` … `{{sunday:FORMAT}}` | That day of the week, for weekly notes |

Templater and other template plugins are not run.
