# Calendar Light

A month calendar for your daily and weekly notes that opens instantly, however large your vault is.

<p align="center">
  <a href="https://github.com/viggomeesters/obsidian-calendar-light/releases/latest"><strong>Download the latest release</strong></a> · <a href="#get-started">Get started</a> · <a href="docs/how-it-works.md">How it works</a> · <a href="LICENSE">MIT license</a>
</p>

![The calendar in the sidebar of a dark theme: December 2026 with week numbers, the current day highlighted and dots under the days that have a daily note](docs/images/calendar-dark.png)

> Needs Obsidian 1.8.7 or later. Tested on desktop (macOS).

## See it

![The same calendar in a light theme](docs/images/calendar-light.png)

Click a day to open its daily note. A dot marks the days that already have one.

![The question the calendar asks before it creates a daily note that does not exist yet](docs/images/confirm-dark.png)

A day without a note asks first, then creates the note from your daily note template.

## Who it is for

You keep daily notes and want a small calendar in the sidebar to move between them. In a large vault, a calendar that reads every note makes Obsidian slow to start. Calendar Light only looks up the days on screen, so it costs a few milliseconds in a vault of any size.

- **Always there.** A month grid in the sidebar with previous month, next month and Today.
- **Your week.** The week starts on the day your system language uses, with week numbers.
- **Your daily notes.** It follows the format, folder and template of the core Daily notes plugin; there is nothing to set up twice.
- **Weekly notes.** Click a week number to open or create the note of that week.

## Get started

1. In Obsidian, open *Settings → Community plugins* and turn on community plugins if they are off.
2. Choose **Browse** and search for "Calendar Light", or open its [page in the community directory](https://community.obsidian.md/plugins/calendar-light).
3. Choose **Install**, then **Enable**. The calendar opens in the right sidebar; drag it where you want it.

By hand instead: put `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/viggomeesters/obsidian-calendar-light/releases/latest) in `<your vault>/.obsidian/plugins/calendar-light/` (`.obsidian` is a hidden folder), reload the list of installed plugins and turn on **Calendar Light**. To build it yourself: `npm ci && npm run build`.

Then:

| You do | It does |
| --- | --- |
| Click a day | Opens the daily note, or asks to create it |
| Click a week number | Opens the weekly note, or asks to create it |
| Ctrl/Cmd-click or middle-click | Opens the note in a new tab |
| Right-click a day with a note | Shows the file menu |
| Hold Ctrl/Cmd and hover a day with a note | Shows a page preview |

Commands: **Open calendar**, **Open this week's note** and **Show the active daily note in the calendar**.

## Under the hood

Opening the calendar does one path lookup per visible day and week number (48 at most). It never lists a folder, never reads a note and does not count words. After that it updates a single dot when a note in view is created, renamed or deleted.

- [How it works and what it reads](docs/how-it-works.md)
- [Settings and template variables](docs/settings.md)
- [Development and screenshots](CONTRIBUTING.md)

## Status and privacy

See the [changelog](CHANGELOG.md) for what each version brought. Coming from the Calendar plugin: the dots here mean "has a note", not a word count, and the week start always follows your system language.

No network access and no telemetry. The plugin reads the settings of the core Daily notes plugin and your note templates, and writes only the notes you ask it to create.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [MIT license](LICENSE)
