// Where daily and weekly notes live, and how one is made.
import { normalizePath, Notice, TFile, type App } from "obsidian";
import type { Moment } from "moment";
import { fillTemplate, notePath, noteTitle } from "./grid.ts";
import { moment } from "./moment.ts";

export interface PeriodSettings {
	format: string;
	folder: string;
	template: string;
}

export const DAILY_DEFAULTS: PeriodSettings = {
	format: "YYYY-MM-DD",
	folder: "",
	template: "",
};

function text(value: unknown, fallback: string): string {
	return typeof value === "string" && value.trim() !== ""
		? value.trim()
		: fallback;
}

function toPeriod(raw: unknown): PeriodSettings | null {
	if (typeof raw !== "object" || raw === null) return null;
	const options = raw as Record<string, unknown>;
	return {
		format: text(options.format, DAILY_DEFAULTS.format),
		folder: text(options.folder, ""),
		template: text(options.template, ""),
	};
}

/**
 * The live settings of the core Daily notes plugin. Obsidian has no public
 * API for them, so this reads the plugin instance defensively; null when it
 * is not there or switched off (its options are only loaded when it is on),
 * or when a future Obsidian moved it.
 */
function liveDailySettings(app: App): PeriodSettings | null {
	const internal: unknown = (app as unknown as Record<string, unknown>)
		.internalPlugins;
	if (typeof internal !== "object" || internal === null) return null;
	const getById: unknown = (internal as Record<string, unknown>).getPluginById;
	if (typeof getById !== "function") return null;
	const plugin: unknown = (
		getById as (this: unknown, id: string) => unknown
	).call(internal, "daily-notes");
	if (typeof plugin !== "object" || plugin === null) return null;
	if ((plugin as Record<string, unknown>).enabled !== true) return null;
	const instance: unknown = (plugin as Record<string, unknown>).instance;
	if (typeof instance !== "object" || instance === null) return null;
	return toPeriod((instance as Record<string, unknown>).options);
}

/** Reads the Daily notes settings: live when possible, else from its config file, read once. */
export class DailySettingsSource {
	private fromFile: PeriodSettings = DAILY_DEFAULTS;

	constructor(private readonly app: App) {}

	/** Loads the config file as the fallback; one small read, no vault access. */
	async load(): Promise<void> {
		if (liveDailySettings(this.app)) return;
		try {
			const path = normalizePath(
				`${this.app.vault.configDir}/daily-notes.json`,
			);
			const parsed: unknown = JSON.parse(
				await this.app.vault.adapter.read(path),
			);
			this.fromFile = toPeriod(parsed) ?? DAILY_DEFAULTS;
		} catch {
			this.fromFile = DAILY_DEFAULTS;
		}
	}

	get(): PeriodSettings {
		return liveDailySettings(this.app) ?? this.fromFile;
	}
}

/** The vault path of the note for `date` (a day, or the first day of a week). */
export function pathFor(date: Moment, settings: PeriodSettings): string {
	return normalizePath(notePath(settings.folder, date.format(settings.format)));
}

async function readTemplate(app: App, template: string): Promise<string> {
	if (!template) return "";
	const path = normalizePath(
		template.endsWith(".md") ? template : `${template}.md`,
	);
	const file =
		app.vault.getAbstractFileByPath(path) ??
		app.metadataCache.getFirstLinkpathDest(template, "");
	if (file instanceof TFile) return app.vault.cachedRead(file);
	new Notice(`Template not found: ${template}`);
	return "";
}

const creating = new Map<string, Promise<TFile>>();

/**
 * Creates the note for `date` from its template, with its folders. A second
 * call for the same path while the first is still busy gets the same note.
 */
export function createNote(app: App, date: Moment, settings: PeriodSettings): Promise<TFile> {
	const path = pathFor(date, settings);
	let pending = creating.get(path);
	if (!pending) {
		pending = create(app, date, settings, path).finally(() => creating.delete(path));
		creating.set(path, pending);
	}
	return pending;
}

async function create(app: App, date: Moment, settings: PeriodSettings, path: string): Promise<TFile> {
	const folder = path.slice(0, Math.max(0, path.lastIndexOf("/")));
	if (folder && !app.vault.getAbstractFileByPath(folder)) await app.vault.createFolder(folder);
	const template = await readTemplate(app, settings.template);
	const title = noteTitle(date.format(settings.format));
	return app.vault.create(path, fillTemplate(template, title, date, settings.format, moment()));
}
