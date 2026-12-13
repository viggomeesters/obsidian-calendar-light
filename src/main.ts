import { Notice, Plugin, type WorkspaceLeaf } from "obsidian";
import { DailySettingsSource } from "./notes.ts";
import {
	CalendarSettingTab,
	DEFAULT_SETTINGS,
	type CalendarSettings,
} from "./settings.ts";
import { CalendarView, VIEW_TYPE } from "./view.ts";

export default class CalendarLight extends Plugin {
	settings: CalendarSettings = { ...DEFAULT_SETTINGS };
	daily = new DailySettingsSource(this.app);

	async onload(): Promise<void> {
		await this.loadSettings();
		this.registerView(VIEW_TYPE, (leaf) => new CalendarView(leaf, this));
		this.registerHoverLinkSource(VIEW_TYPE, {
			display: "Calendar",
			defaultMod: true,
		});
		this.addSettingTab(new CalendarSettingTab(this.app, this));

		this.addCommand({
			id: "open-view",
			name: "Open calendar",
			callback: () => void this.reveal(),
		});
		this.addCommand({
			id: "open-weekly-note",
			name: "Open this week's note",
			callback: async () => {
				const view = await this.reveal();
				await view?.openNote("week", view.currentWeek());
			},
		});
		this.addCommand({
			id: "reveal-active-note",
			name: "Show the active daily note in the calendar",
			callback: async () => {
				const view = await this.reveal();
				if (view && !view.revealActive())
					new Notice("The active note is not a daily note.");
			},
		});

		this.app.workspace.onLayoutReady(async () => {
			// Only matters when the core plugin is off; the views redraw if it changed anything.
			await this.daily.load();
			this.redraw();
			if (!this.settings.placed) {
				this.settings.placed = true;
				await this.saveData(this.settings);
				await this.reveal();
			}
		});
	}

	private views(): CalendarView[] {
		return this.app.workspace
			.getLeavesOfType(VIEW_TYPE)
			.map((leaf) => leaf.view)
			.filter((view): view is CalendarView => view instanceof CalendarView);
	}

	private redraw(): void {
		for (const view of this.views()) view.render();
	}

	/** Shows the calendar, creating it in the right sidebar when it is not open anywhere. */
	private async reveal(): Promise<CalendarView | null> {
		const { workspace } = this.app;
		let leaf: WorkspaceLeaf | null = workspace.getLeavesOfType(VIEW_TYPE)[0] ?? null;
		if (!leaf) {
			leaf = workspace.getRightLeaf(false);
			await leaf?.setViewState({ type: VIEW_TYPE, active: true });
		}
		if (!leaf) return null;
		await workspace.revealLeaf(leaf);
		return leaf.view instanceof CalendarView ? leaf.view : null;
	}

	async loadSettings(): Promise<void> {
		const stored: unknown = await this.loadData();
		this.settings = {
			...DEFAULT_SETTINGS,
			...(typeof stored === "object" && stored !== null ? stored : {}),
		};
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
		this.redraw();
	}
}
