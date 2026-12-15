// Obsidian's moment, typed so that it can be called with or without esModuleInterop.
// obsidian.d.ts declares it as the type of `import * as Moment`, which
// TypeScript only treats as a function without that option. With it on, as in
// the community review, every moment(...) call has an unresolved type.
// So the calls this plugin makes are spelled out here.
import { moment as obsidianMoment } from "obsidian";
import type { Moment } from "moment";

interface MomentFactory {
	/** Now. */
	(): Moment;
	/** `text` read as `format`; with `strict`, invalid unless it matches exactly. */
	(text: string, format: string, strict: boolean): Moment;
	/** The locale Obsidian runs in. */
	locale(): string;
	/** The locales moment has loaded. */
	locales(): string[];
}

function isMomentFactory(value: unknown): value is MomentFactory {
	return typeof value === "function";
}

const candidate: unknown = obsidianMoment;
if (!isMomentFactory(candidate)) {
	throw new Error("Calendar Light: Obsidian's moment is not available.");
}

export const moment: MomentFactory = candidate;
