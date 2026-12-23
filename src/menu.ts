// The calendar's own item in a day or week context menu.
import type { Menu } from "obsidian";

/**
 * Adds "Open in new tab" in the `open` section. Obsidian 1.16.1 and later add
 * their own open items when `file-menu` fires, unless the menu already has an
 * item in that section, so this keeps the menu free of a second copy.
 */
export function addOpenInNewTab(menu: Menu, open: () => void): void {
	menu.addItem((item) =>
		item.setSection("open").setTitle("Open in new tab").setIcon("file-plus").onClick(open),
	);
}
