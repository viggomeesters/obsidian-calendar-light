# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.2] - 2026-12-23

### Fixed

- On Obsidian 1.16 and later the day and week context menu no longer shows "Open in new tab" twice: the calendar's own item sits in the menu's open section, so Obsidian adds no second copy (#22).

## [0.1.1] - 2026-12-15

### Changed

- The README installs from the community plugin catalog first; the manual install is the alternative (#15).

### Fixed

- Calls to Obsidian's `moment` are typed with or without `esModuleInterop`, which clears the type-safety warnings of the community review; no change in behaviour (#15).

## [0.1.0] - 2026-12-14

### Added

- Month calendar in the sidebar with previous month, next month and Today; the week starts by the system language and shows week numbers (#1).
- Click a day to open its daily note, or create it after confirmation, with the format, folder and template of the core Daily notes plugin; a dot marks days that have a note (#1).
- Click a week number to open or create the weekly note (`gggg-[W]ww` by default) (#1).
- New tab on Ctrl/Cmd-click or middle-click, the file menu on right-click and a page preview on hover (#1).
- Commands **Open calendar**, **Open this week's note** and **Show the active daily note in the calendar** (#1).
