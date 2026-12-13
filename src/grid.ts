// Date rules, free of Obsidian so they run under node --test.
import type { Moment } from "moment";

export const WEEKS_SHOWN = 6;

export interface GridWeek {
	/** First day of the week in the month's locale. */
	start: Moment;
	days: Moment[];
}

/** Six locale weeks that cover the month of `month`; always six, so the view keeps its height. */
export function monthGrid(month: Moment): GridWeek[] {
	const first = month.clone().startOf("month").startOf("week");
	const weeks: GridWeek[] = [];
	for (let w = 0; w < WEEKS_SHOWN; w++) {
		const start = first.clone().add(w, "weeks");
		const days: Moment[] = [];
		for (let d = 0; d < 7; d++) days.push(start.clone().add(d, "days"));
		weeks.push({ start, days });
	}
	return weeks;
}

/**
 * The locale that decides week start and week numbers: the first candidate
 * (for example the system language "en-GB", then "en") that moment has loaded.
 */
export function pickLocale(
	candidates: readonly string[],
	available: readonly string[],
	fallback: string,
): string {
	const known = new Set(available);
	for (const candidate of candidates) {
		const full = candidate.toLowerCase();
		if (known.has(full)) return full;
		const base = full.split("-")[0];
		if (base && known.has(base)) return base;
	}
	return fallback;
}

/** `folder/name.md`, without doubled or leading slashes; the name may hold folders of its own. */
export function notePath(folder: string, name: string): string {
	const parts = `${folder}/${name}`
		.split("/")
		.filter((part) => part.trim() !== "");
	return `${parts.join("/")}.md`;
}

/** The file name without folders, as the note title. */
export function noteTitle(name: string): string {
	return name.slice(name.lastIndexOf("/") + 1);
}

const WEEKDAYS = [
	"sunday",
	"monday",
	"tuesday",
	"wednesday",
	"thursday",
	"friday",
	"saturday",
];

/**
 * Fills a note template with the variables of the Calendar plugin, a superset
 * of the core Daily notes ones: {{date}}, {{time}}, {{title}}, {{date:FORMAT}},
 * {{date+1d:FORMAT}}, {{yesterday}}, {{tomorrow}} and, for weekly notes,
 * {{monday:FORMAT}} and so on. Unlike core, {{date}} is the note's own date in
 * the note's format, also when the note is made for another day than today.
 * `date` is the day (or first day of the week) of the note, `now` the clock.
 */
export function fillTemplate(
	template: string,
	title: string,
	date: Moment,
	format: string,
	now: Moment,
): string {
	const stamped = date
		.clone()
		.set({ hour: now.hour(), minute: now.minute(), second: now.second() });
	return template
		.replace(/{{\s*date\s*}}/gi, title)
		.replace(/{{\s*time\s*}}/gi, now.format("HH:mm"))
		.replace(/{{\s*title\s*}}/gi, title)
		.replace(
			/{{\s*(?:date|time)\s*(?:([+-]\d+)([yqmMwdhs]))?\s*(?::(.+?))?}}/gi,
			(_match, delta?: string, unit?: string, custom?: string) => {
				const shifted = stamped.clone();
				if (delta && unit) shifted.add(parseInt(delta, 10), toUnit(unit));
				return shifted.format(custom ? custom.trim() : format);
			},
		)
		.replace(
			/{{\s*yesterday\s*}}/gi,
			date.clone().subtract(1, "day").format(format),
		)
		.replace(/{{\s*tomorrow\s*}}/gi, date.clone().add(1, "day").format(format))
		.replace(
			/{{\s*(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\s*:(.*?)}}/gi,
			(_match, day: string, custom: string) => {
				const offset =
					(WEEKDAYS.indexOf(day.toLowerCase()) - date.day() + 7) % 7;
				return date.clone().add(offset, "days").format(custom.trim());
			},
		);
}

type Unit = "years" | "quarters" | "months" | "weeks" | "days" | "hours" | "minutes" | "seconds";

/** As in Moment.js: `M` is months, `m` minutes. */
function toUnit(letter: string): Unit {
	switch (letter) {
		case "y":
			return "years";
		case "q":
			return "quarters";
		case "M":
			return "months";
		case "w":
			return "weeks";
		case "h":
			return "hours";
		case "m":
			return "minutes";
		case "s":
			return "seconds";
		default:
			return "days";
	}
}

/**
 * The day a note path stands for, or null: strips the folder and ".md" and
 * parses the rest strictly with the format.
 */
export function dateOfPath(
	path: string,
	folder: string,
	format: string,
	parse: (text: string, format: string) => Moment,
): Moment | null {
	const prefix = notePath(folder, "x").slice(0, -"x.md".length);
	if (!path.endsWith(".md") || !path.startsWith(prefix)) return null;
	const parsed = parse(path.slice(prefix.length, -".md".length), format);
	return parsed.isValid() ? parsed : null;
}
