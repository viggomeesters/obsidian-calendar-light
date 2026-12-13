import {
	PluginSettingTab,
	Setting,
	type App,
	type SettingDefinitionItem,
} from "obsidian";
import type CalendarLight from "./main.ts";

export interface CalendarSettings {
	confirmBeforeCreate: boolean;
	showWeekNumbers: boolean;
	weeklyFormat: string;
	weeklyFolder: string;
	weeklyTemplate: string;
	/** The view was placed in the sidebar once; after that the user decides where it lives. */
	placed: boolean;
}

export const DEFAULT_WEEKLY_FORMAT = "gggg-[W]ww";

export const DEFAULT_SETTINGS: CalendarSettings = {
	confirmBeforeCreate: true,
	showWeekNumbers: true,
	weeklyFormat: DEFAULT_WEEKLY_FORMAT,
	weeklyFolder: "",
	weeklyTemplate: "",
	placed: false,
};

const CONFIRM_DESC =
	"Ask before a click on a day or week without a note creates that note.";
const WEEKS_DESC =
	"Show a column of week numbers. A click on a number opens the weekly note.";
const FORMAT_DESC =
	"Name of a weekly note, as a Moment.js format. Empty: gggg-[W]ww, for example 2026-W50.";
const FOLDER_DESC = "Where weekly notes live. Empty: the vault root.";
const TEMPLATE_DESC =
	"Path of the note to start a new weekly note from. Empty: no template.";
const DAILY_DESC =
	"Format, folder and template of daily notes come from the core Daily notes plugin; change them there.";

type TextKey = "weeklyFormat" | "weeklyFolder" | "weeklyTemplate";
type ToggleKey = "confirmBeforeCreate" | "showWeekNumbers";

/**
 * Obsidian 1.13 and later draw the tab from getSettingDefinitions(), which
 * also puts every setting in the settings search; older versions call display().
 */
export class CalendarSettingTab extends PluginSettingTab {
	constructor(
		app: App,
		private readonly plugin: CalendarLight,
	) {
		super(app, plugin);
	}

	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: "Confirm before creating a note",
				desc: CONFIRM_DESC,
				render: (s) => this.toggle(s, "confirmBeforeCreate"),
			},
			{
				name: "Week numbers",
				desc: WEEKS_DESC,
				render: (s) => this.toggle(s, "showWeekNumbers"),
			},
			{ name: "Daily notes", desc: DAILY_DESC, render: () => undefined },
			{
				type: "group",
				heading: "Weekly notes",
				items: [
					{
						name: "Format",
						desc: FORMAT_DESC,
						render: (s) => this.text(s, "weeklyFormat", DEFAULT_WEEKLY_FORMAT),
					},
					{
						name: "Folder",
						desc: FOLDER_DESC,
						render: (s) => this.text(s, "weeklyFolder", ""),
					},
					{
						name: "Template",
						desc: TEMPLATE_DESC,
						render: (s) => this.text(s, "weeklyTemplate", ""),
					},
				],
			},
		];
	}

	/** Before Obsidian 1.13 only. */
	display(): void {
		const el = this.containerEl;
		el.empty();
		const row = (name: string, desc: string): Setting =>
			new Setting(el).setName(name).setDesc(desc);
		this.toggle(
			row("Confirm before creating a note", CONFIRM_DESC),
			"confirmBeforeCreate",
		);
		this.toggle(row("Week numbers", WEEKS_DESC), "showWeekNumbers");
		row("Daily notes", DAILY_DESC);
		new Setting(el).setName("Weekly notes").setHeading();
		this.text(
			row("Format", FORMAT_DESC),
			"weeklyFormat",
			DEFAULT_WEEKLY_FORMAT,
		);
		this.text(row("Folder", FOLDER_DESC), "weeklyFolder", "");
		this.text(row("Template", TEMPLATE_DESC), "weeklyTemplate", "");
	}

	private toggle(setting: Setting, key: ToggleKey): void {
		setting.addToggle((toggle) =>
			toggle.setValue(this.plugin.settings[key]).onChange(async (value) => {
				this.plugin.settings[key] = value;
				await this.plugin.saveSettings();
			}),
		);
	}

	private text(setting: Setting, key: TextKey, fallback: string): void {
		setting.addText((text) =>
			text
				.setPlaceholder(fallback)
				.setValue(this.plugin.settings[key])
				.onChange(async (value) => {
					this.plugin.settings[key] = value.trim() || fallback;
					await this.plugin.saveSettings();
				}),
		);
	}
}
