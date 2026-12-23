import assert from "node:assert/strict";
import test from "node:test";
import type { Menu, MenuItem } from "obsidian";
import { addOpenInNewTab } from "../src/menu.ts";

test("addOpenInNewTab: one item in the open section, so Obsidian adds no second open item", () => {
	const items: Record<string, unknown>[] = [];
	let opened = 0;
	const menu = {
		addItem(cb: (item: MenuItem) => unknown) {
			const state: Record<string, unknown> = {};
			const item = {
				setSection: (section: string) => ((state.section = section), item),
				setTitle: (title: string) => ((state.title = title), item),
				setIcon: (icon: string) => ((state.icon = icon), item),
				onClick: (fn: () => void) => ((state.onClick = fn), item),
			};
			cb(item as unknown as MenuItem);
			items.push(state);
			return menu;
		},
	};
	addOpenInNewTab(menu as unknown as Menu, () => opened++);
	assert.equal(items.length, 1);
	assert.equal(items[0]?.section, "open");
	assert.equal(items[0]?.title, "Open in new tab");
	(items[0]?.onClick as () => void)();
	assert.equal(opened, 1);
});
