import assert from "node:assert/strict";
import test from "node:test";
import moment from "moment";
import "moment/locale/en-gb.js";
import "moment/locale/nl.js";
import { dateOfPath, fillTemplate, monthGrid, notePath, noteTitle, pickLocale } from "../src/grid.ts";

const day = (iso: string, locale: string) => moment(iso, "YYYY-MM-DD", true).locale(locale);

test("monthGrid: six weeks from Monday in a Monday locale", () => {
	const weeks = monthGrid(day("2026-12-13", "en-gb"));
	assert.equal(weeks.length, 6);
	assert.equal(weeks[0]?.days[0]?.format("YYYY-MM-DD"), "2026-11-30");
	assert.equal(weeks[5]?.days[6]?.format("YYYY-MM-DD"), "2027-01-10");
	assert.deepEqual(
		weeks.map((week) => week.start.week()),
		[49, 50, 51, 52, 53, 1],
	);
});

test("monthGrid: from Sunday in a Sunday locale", () => {
	const weeks = monthGrid(day("2026-12-13", "en"));
	assert.equal(weeks[0]?.days[0]?.format("YYYY-MM-DD dddd"), "2026-11-29 Sunday");
});

test("monthGrid: a month that starts on the first weekday starts in its first row", () => {
	const weeks = monthGrid(day("2026-06-15", "en-gb"));
	assert.equal(weeks[0]?.days[0]?.format("YYYY-MM-DD"), "2026-06-01");
});

test("weekly note name follows the locale week, also across the year end", () => {
	const weeks = monthGrid(day("2026-12-13", "en-gb"));
	assert.equal(weeks[4]?.start.format("gggg-[W]ww"), "2026-W53");
	assert.equal(weeks[5]?.start.format("gggg-[W]ww"), "2027-W01");
});

test("pickLocale: full tag, then base language, then fallback", () => {
	const available = ["en", "en-gb", "nl"];
	assert.equal(pickLocale(["en-GB"], available, "en"), "en-gb");
	assert.equal(pickLocale(["nl-NL"], available, "en"), "nl");
	assert.equal(pickLocale(["xx-YY"], available, "en"), "en");
});

test("notePath: folder, nested names and the vault root", () => {
	assert.equal(notePath("daily", "2026-12-13"), "daily/2026-12-13.md");
	assert.equal(notePath("", "2026-W50"), "2026-W50.md");
	assert.equal(notePath("/journal/", "2026/12/2026-12-13"), "journal/2026/12/2026-12-13.md");
	assert.equal(noteTitle("2026/12/2026-12-13"), "2026-12-13");
});

test("fillTemplate: date, title, formats, offsets, yesterday and tomorrow", () => {
	const date = day("2026-12-13", "en-gb");
	const now = moment("2026-12-20T09:05:00");
	const fill = (template: string) => fillTemplate(template, "2026-12-13", date, "YYYY-MM-DD", now);
	assert.equal(fill('created: "{{date:YYYY-MM-DD}}"'), 'created: "2026-12-13"');
	assert.equal(fill("# {{title}} / {{date}}"), "# 2026-12-13 / 2026-12-13");
	assert.equal(fill("{{time}} {{time:HH.mm}}"), "09:05 09.05");
	assert.equal(fill("{{date+1d:YYYY-MM-DD}} {{date-1w}}"), "2026-12-14 2026-12-06");
	assert.equal(fill("{{yesterday}} {{tomorrow}}"), "2026-12-12 2026-12-14");
	assert.equal(fill("{{time+30m:HH:mm}} {{date+1M:YYYY-MM-DD}}"), "09:35 2027-01-13");
	assert.equal(fill("{{ date : dddd }}"), "Sunday");
});

test("fillTemplate: weekday tokens for a weekly note", () => {
	const monday = day("2026-12-07", "en-gb");
	const fill = (template: string) => fillTemplate(template, "2026-W50", monday, "gggg-[W]ww", moment());
	assert.equal(fill("{{monday:YYYY-MM-DD}} {{sunday:YYYY-MM-DD}}"), "2026-12-07 2026-12-13");
	assert.equal(fill("{{title}}"), "2026-W50");
});

test("dateOfPath: only notes in the folder that match the format", () => {
	const parse = (text: string, format: string) => moment(text, format, true);
	assert.equal(dateOfPath("daily/2026-12-13.md", "daily", "YYYY-MM-DD", parse)?.format("YYYYMMDD"), "20261213");
	assert.equal(dateOfPath("2026-12-13.md", "", "YYYY-MM-DD", parse)?.format("YYYYMMDD"), "20261213");
	assert.equal(dateOfPath("daily/daily.md", "daily", "YYYY-MM-DD", parse), null);
	assert.equal(dateOfPath("other/2026-12-13.md", "daily", "YYYY-MM-DD", parse), null);
	assert.equal(dateOfPath("daily/2026-12-13.canvas", "daily", "YYYY-MM-DD", parse), null);
});
