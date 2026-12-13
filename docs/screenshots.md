# Screenshots

The images in `docs/images/` are captures of the running plugin in a test vault, never of a personal vault.

| Image | Shows |
| --- | --- |
| `calendar-dark.png`, `calendar-light.png` | The view at 300 px wide, December 2026, in the default dark and light theme |
| `confirm-dark.png` | The question before a daily note is created |

## Make them again

1. Build the plugin, copy `main.js`, `manifest.json` and `styles.css` into the test vault's `.obsidian/plugins/calendar-light/` and enable it there. The vault needs the core Daily notes plugin with a folder set.
2. With that vault open in Obsidian (1.12 or later, command line interface enabled) run:

```bash
./scripts/screenshots.sh <vault name>
```

The script adds empty daily notes for ten days of December 2026 where none exists, captures the three images through the Obsidian CLI, and then removes the notes it made and restores the theme. Look at the images before committing them.
