// The month view. Opening it costs one path lookup per visible day and week:
// it never lists a folder or the vault, and never reads a note.
import {
	ItemView,
	Keymap,
	Menu,
	Notice,
	setIcon,
	TFile,
	type HoverParent,
	type HoverPopover,
	type TAbstractFile,
	type WorkspaceLeaf,
} from "obsidian";
import type { Moment } from "moment";
import { dateOfPath, monthGrid, pickLocale } from "./grid.ts";
import type CalendarLight from "./main.ts";
import { moment } from "./moment.ts";
import { createNote, pathFor, type PeriodSettings } from "./notes.ts";
import { confirmCreate } from "./confirm.ts";

export const VIEW_TYPE = "calendar-light";

type Kind = "day" | "week";

interface Cell {
	kind: Kind;
	/** The day, or the first day of the week, in the view's locale. */
	date: Moment;
	path: string;
	el: HTMLElement;
}

export class CalendarView extends ItemView implements HoverParent {
	hoverPopover: HoverPopover | null = null;

	/** First day of the month on screen. */
	private month: Moment;
	private cells: Cell[] = [];
	private byPath = new Map<string, Cell[]>();
	/** What the grid was drawn from; a change (new day, other settings) redraws it. */
	private drawnFrom = "";
	private closed = false;
	/** Paths with the create question on screen, so a double click asks once. */
	private asking = new Set<string>();

	constructor(
		leaf: WorkspaceLeaf,
		private readonly plugin: CalendarLight,
	) {
		super(leaf);
		this.month = this.today().startOf("month");
	}

	getViewType(): string {
		return VIEW_TYPE;
	}

	getDisplayText(): string {
		return "Calendar";
	}

	getIcon(): string {
		return "calendar-days";
	}

	/** Now, in the locale that decides week start and week numbers. */
	private today(): Moment {
		const language = activeWindow.navigator.language;
		return moment().locale(
			pickLocale([language], moment.locales(), moment.locale()),
		);
	}

	private daily(): PeriodSettings {
		return this.plugin.daily.get();
	}

	private weekly(): PeriodSettings {
		const s = this.plugin.settings;
		return {
			format: s.weeklyFormat,
			folder: s.weeklyFolder,
			template: s.weeklyTemplate,
		};
	}

	private periodOf(kind: Kind): PeriodSettings {
		return kind === "day" ? this.daily() : this.weekly();
	}

	/**
	 * Daily note names follow Obsidian's own locale, as the core plugin writes
	 * them; weekly names follow the view's locale, so the number in the name is
	 * the number in the grid.
	 */
	private noteDate(cell: Pick<Cell, "kind" | "date">): Moment {
		return cell.kind === "day"
			? cell.date.clone().locale(moment.locale())
			: cell.date;
	}

	private signature(): string {
		const s = this.plugin.settings;
		return JSON.stringify([
			this.today().format("YYYY-MM-DD"),
			this.daily(),
			this.weekly(),
			s.showWeekNumbers,
		]);
	}

	onOpen(): Promise<void> {
		this.contentEl.addClass("calendar-light");
		this.registerDomEvent(
			this.contentEl,
			"click",
			(event) => void this.onClick(event),
		);
		this.registerDomEvent(this.contentEl, "auxclick", (event) => {
			if (event.button === 1) void this.onClick(event);
		});
		this.registerDomEvent(this.contentEl, "contextmenu", (event) =>
			this.onContextMenu(event),
		);
		this.registerDomEvent(this.contentEl, "mouseover", (event) =>
			this.onHover(event),
		);
		this.render();

		// Vault events before the layout is ready are the initial file load: skip them.
		this.app.workspace.onLayoutReady(() => {
			if (this.closed) return;
			this.registerEvent(
				this.app.vault.on("create", (file) => this.refresh(file.path)),
			);
			this.registerEvent(
				this.app.vault.on("delete", (file) => this.refresh(file.path)),
			);
			this.registerEvent(
				this.app.vault.on("rename", (file: TAbstractFile, oldPath: string) => {
					this.refresh(oldPath);
					this.refresh(file.path);
					this.markActive();
				}),
			);
			this.registerEvent(
				this.app.workspace.on("file-open", () => this.markActive()),
			);
			this.markActive();
		});
		// A new day or changed Daily notes settings: at most a minute late.
		this.registerInterval(
			window.setInterval(() => {
				if (this.signature() !== this.drawnFrom) this.render();
			}, 60_000),
		);
		return Promise.resolve();
	}

	onClose(): Promise<void> {
		this.closed = true;
		return Promise.resolve();
	}

	/** First day of the current week, for the weekly note of today. */
	currentWeek(): Moment {
		return this.today().startOf("week");
	}

	/** Shows the month of `date` (default: today). */
	show(date?: Moment): void {
		this.month = (
			date ? date.clone().locale(this.today().locale()) : this.today()
		).startOf("month");
		this.render();
	}

	/** Shows the month of the active note when it is a daily note; false when it is not. */
	revealActive(): boolean {
		const file = this.app.workspace.getActiveFile();
		const daily = this.daily();
		const date = file
			? dateOfPath(file.path, daily.folder, daily.format, (t, f) =>
					moment(t, f, true),
				)
			: null;
		if (!date) return false;
		this.show(date);
		return true;
	}

	render(): void {
		const today = this.today();
		const todayKey = today.format("YYYY-MM-DD");
		const showWeeks = this.plugin.settings.showWeekNumbers;
		const daily = this.daily();
		const weekly = this.weekly();
		this.drawnFrom = this.signature();
		this.month = this.month.clone().locale(today.locale()).startOf("month");
		this.cells = [];
		this.byPath.clear();

		const root = this.contentEl;
		// A redraw replaces the buttons: remember which one had the keyboard focus.
		const focused = root.contains(root.doc.activeElement) ? root.doc.activeElement : null;
		const navKey = focused?.getAttribute("data-nav");
		const cellKey = focused?.getAttribute("data-cell");
		const refocus = navKey ? `[data-nav="${navKey}"]` : cellKey ? `[data-cell="${cellKey}"]` : null;
		root.empty();

		const header = root.createDiv({ cls: "calendar-light-header" });
		const title = header.createDiv({ cls: "calendar-light-title" });
		title.createSpan({
			cls: "calendar-light-month",
			text: this.month.format("MMMM"),
		});
		title.createSpan({
			cls: "calendar-light-year",
			text: this.month.format("YYYY"),
		});
		const nav = header.createDiv({ cls: "calendar-light-nav" });
		this.navButton(nav, "previous", "Previous month", "chevron-left");
		nav.createEl("button", {
			cls: "calendar-light-today clickable-icon",
			text: "Today",
			attr: { "data-nav": "today", "aria-label": "Go to today" },
		});
		this.navButton(nav, "next", "Next month", "chevron-right");

		const table = root.createEl("table", { cls: "calendar-light-grid" });
		table.toggleClass("has-weeks", showWeeks);
		const weeks = monthGrid(this.month);
		const head = table.createEl("thead").createEl("tr");
		if (showWeeks)
			head.createEl("th", { cls: "calendar-light-week-head", text: "W" });
		for (const day of weeks[0]?.days ?? [])
			head.createEl("th", { text: day.format("dd") });

		const body = table.createEl("tbody");
		for (const week of weeks) {
			const row = body.createEl("tr");
			if (showWeeks) {
				const el = row.createEl("td").createEl("button", {
					cls: "calendar-light-cell calendar-light-week",
					attr: { "aria-label": `Week ${week.start.week()}` },
				});
				el.createSpan({
					cls: "calendar-light-number",
					text: String(week.start.week()),
				});
				this.addCell({ kind: "week", date: week.start, path: "", el }, weekly);
			}
			for (const day of week.days) {
				const el = row.createEl("td").createEl("button", {
					cls: "calendar-light-cell calendar-light-day",
					attr: { "aria-label": day.format("dddd D MMMM YYYY") },
				});
				el.toggleClass("is-adjacent", day.month() !== this.month.month());
				const isToday = day.format("YYYY-MM-DD") === todayKey;
				el.toggleClass("is-today", isToday);
				if (isToday) el.setAttribute("aria-current", "date");
				el.toggleClass("is-weekend", day.day() === 0 || day.day() === 6);
				el.createSpan({
					cls: "calendar-light-number",
					text: String(day.date()),
				});
				this.addCell({ kind: "day", date: day, path: "", el }, daily);
			}
		}
		this.markActive();
		if (refocus) root.querySelector<HTMLElement>(refocus)?.focus();
	}

	private navButton(
		parent: HTMLElement,
		action: string,
		label: string,
		icon: string,
	): void {
		const button = parent.createEl("button", {
			cls: "clickable-icon",
			attr: { "data-nav": action, "aria-label": label },
		});
		setIcon(button, icon);
	}

	private addCell(cell: Cell, settings: PeriodSettings): void {
		cell.path = pathFor(this.noteDate(cell), settings);
		cell.el.dataset.cell = String(this.cells.length);
		cell.el.createSpan({ cls: "calendar-light-dot" });
		cell.el.toggleClass("has-note", this.fileAt(cell.path) !== null);
		this.cells.push(cell);
		const sharing = this.byPath.get(cell.path);
		if (sharing) sharing.push(cell);
		else this.byPath.set(cell.path, [cell]);
	}

	private fileAt(path: string): TFile | null {
		const file = this.app.vault.getAbstractFileByPath(path);
		return file instanceof TFile ? file : null;
	}

	/** A file appeared, went or moved: update its dot, if it is on screen. */
	private refresh(path: string): void {
		const cells = this.byPath.get(path);
		if (!cells) return;
		const exists = this.fileAt(path) !== null;
		for (const cell of cells) cell.el.toggleClass("has-note", exists);
	}

	private markActive(): void {
		const active = this.app.workspace.getActiveFile()?.path;
		for (const cell of this.cells)
			cell.el.toggleClass("is-active", cell.path === active);
	}

	private cellOf(event: Event): Cell | null {
		const target = event.target;
		if (!(target instanceof Element)) return null;
		const index = target.closest<HTMLElement>("[data-cell]")?.dataset.cell;
		return index === undefined ? null : (this.cells[Number(index)] ?? null);
	}

	private async onClick(event: MouseEvent): Promise<void> {
		const target = event.target;
		const action =
			target instanceof Element
				? target.closest<HTMLElement>("[data-nav]")?.dataset.nav
				: undefined;
		if (action === "previous")
			return this.show(this.month.clone().subtract(1, "month"));
		if (action === "next") return this.show(this.month.clone().add(1, "month"));
		if (action === "today") return this.show();
		const cell = this.cellOf(event);
		if (cell) await this.openNote(cell.kind, cell.date, Keymap.isModEvent(event));
	}

	/**
	 * Opens the note of a day or week; offers to create it when it does not exist.
	 * Not named `open`: Obsidian's View has an internal method of that name.
	 */
	async openNote(
		kind: Kind,
		date: Moment,
		newLeaf: ReturnType<typeof Keymap.isModEvent> = false,
	): Promise<void> {
		const settings = this.periodOf(kind);
		const noteDate = this.noteDate({ kind, date });
		const path = pathFor(noteDate, settings);
		if (this.asking.has(path)) return;
		try {
			let file = this.fileAt(path);
			if (!file) {
				if (this.plugin.settings.confirmBeforeCreate) {
					const label = kind === "day" ? "daily" : "weekly";
					const name = path.slice(path.lastIndexOf("/") + 1, -".md".length);
					this.asking.add(path);
					const yes = await confirmCreate(this.app, `New ${label} note`, name);
					this.asking.delete(path);
					if (!yes) return;
				}
				file = this.fileAt(path) ?? (await createNote(this.app, noteDate, settings));
			}
			await this.app.workspace.getLeaf(newLeaf).openFile(file, { active: true });
		} catch (error) {
			this.asking.delete(path);
			const reason = error instanceof Error ? error.message : String(error);
			new Notice(`Could not open ${path}: ${reason}`);
		}
	}

	private onContextMenu(event: MouseEvent): void {
		const cell = this.cellOf(event);
		const file = cell ? this.fileAt(cell.path) : null;
		if (!file) return;
		event.preventDefault();
		const menu = new Menu();
		menu.addItem((item) =>
			item
				.setTitle("Open in new tab")
				.setIcon("file-plus")
				.onClick(() => void this.app.workspace.getLeaf("tab").openFile(file)),
		);
		this.app.workspace.trigger("file-menu", menu, file, VIEW_TYPE);
		menu.showAtMouseEvent(event);
	}

	/** Page preview on hover, under the user's own Page preview settings. */
	private onHover(event: MouseEvent): void {
		const cell = this.cellOf(event);
		if (!cell || !cell.el.hasClass("has-note")) return;
		this.app.workspace.trigger("hover-link", {
			event,
			source: VIEW_TYPE,
			hoverParent: this,
			targetEl: cell.el,
			linktext: cell.path,
			sourcePath: "",
		});
	}
}
