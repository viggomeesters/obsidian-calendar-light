import { Modal, Setting, type App } from "obsidian";

class ConfirmModal extends Modal {
	private answer = false;

	constructor(
		app: App,
		private readonly heading: string,
		private readonly noteName: string,
		private readonly done: (answer: boolean) => void,
	) {
		super(app);
	}

	onOpen(): void {
		this.setTitle(this.heading);
		this.scope.register([], "Enter", () => {
			this.answer = true;
			this.close();
			return false;
		});
		this.contentEl.createEl("p", {
			text: `${this.noteName} does not exist yet. Create it?`,
		});
		new Setting(this.contentEl)
			.addButton((button) =>
				button.setButtonText("Cancel").onClick(() => this.close()),
			)
			.addButton((button) =>
				button
					.setButtonText("Create")
					.setCta()
					.onClick(() => {
						this.answer = true;
						this.close();
					}),
			);
	}

	onClose(): void {
		this.contentEl.empty();
		this.done(this.answer);
	}
}

/** Asks whether to create the note; resolves false when the dialog is dismissed. */
export function confirmCreate(
	app: App,
	heading: string,
	noteName: string,
): Promise<boolean> {
	return new Promise((resolve) =>
		new ConfirmModal(app, heading, noteName, resolve).open(),
	);
}
