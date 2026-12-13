#!/bin/sh
# Remakes docs/images/ from a running Obsidian test vault that has this plugin
# enabled, through the Obsidian CLI. See docs/screenshots.md.
#
#   ./scripts/screenshots.sh <vault name>
#
# It adds empty daily notes for a few days of December 2026 (only where none
# exists), captures the view at 300 px wide in the dark and the light theme,
# and then removes those notes and restores the theme. The calendar shows the
# real date: "today" is only on 13 December when run that day.
set -eu
[ $# -eq 1 ] || { echo "usage: scripts/screenshots.sh <vault name>" >&2; exit 1; }
vault=$1
out="$(cd "$(dirname "$0")/.." && pwd)/docs/images"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
o() { obsidian "vault=$vault" "$@"; }

# The third image clicks a day without a note: only safe when that asks first.
ready=$(o eval code='(()=>{const v=app.workspace.getLeavesOfType("calendar-light")[0]?.view;const d=v?.plugin.daily.get();return String(!!d&&d.folder!==""&&d.format==="YYYY-MM-DD"&&v.plugin.settings.confirmBeforeCreate&&!app.vault.getAbstractFileByPath(d.folder+"/2026-12-15.md"))})()' | tail -1)
[ "$ready" = "=> true" ] || {
	echo "needs: the calendar open, Daily notes with a folder and format YYYY-MM-DD, 'Confirm before creating a note' on, and no note for 2026-12-15" >&2
	exit 1
}

shot() { # <file> <obsidian|moonstone> <true|false: with the create question>
	o eval code='(async()=>{
		const modal=() => [...document.querySelectorAll(".modal")].pop();
		window.__cl={theme:app.vault.getConfig("theme"),made:[],hidden:[]};
		app.changeTheme("'"$2"'");
		for(const m of document.querySelectorAll(".modal-container")){m.style.visibility="hidden";window.__cl.hidden.push(m)}
		const leaf=app.workspace.getLeavesOfType("calendar-light")[0];
		await app.workspace.revealLeaf(leaf);
		for(const d of ["01","02","03","04","07","08","09","10","11","13"]){
			const p=leaf.view.plugin.daily.get().folder+"/2026-12-"+d+".md";
			if(!app.vault.getAbstractFileByPath(p)){await app.vault.create(p,"");window.__cl.made.push(p)}
		}
		const c=leaf.view.contentEl; c.style.width="300px";
		leaf.view.show(moment("2026-12-13"));
		if('"$3"'){[...c.querySelectorAll(".calendar-light-day")].find(e=>e.getAttribute("aria-label").includes("15 December")).click()}
		await sleep(600);
		const r=('"$3"'?modal():c).getBoundingClientRect();
		const h='"$3"'?r.height:c.querySelector("table").getBoundingClientRect().bottom-r.y+12;
		const i='"$3"'?3:0; // keep the rounded modal corners free of the page behind it
		return JSON.stringify({x:Math.round(r.x)+i,y:Math.round(r.y)+i,width:Math.round(r.width)-2*i,height:Math.round(h)-2*i,scale:1});
	})()' | tail -1 | sed 's/^=> //' >"$tmp/clip.json"
	o dev:cdp method=Page.captureScreenshot params="{\"format\":\"png\",\"clip\":$(cat "$tmp/clip.json")}" >"$tmp/out.json" || true
	o eval code='(async()=>{
		const s=window.__cl;
		if('"$3"'){[...[...document.querySelectorAll(".modal")].pop().querySelectorAll("button")].find(b=>b.textContent==="Cancel").click()}
		for(const p of s.made){await app.vault.delete(app.vault.getAbstractFileByPath(p))}
		app.changeTheme(s.theme);
		const leaf=app.workspace.getLeavesOfType("calendar-light")[0];
		leaf.view.contentEl.style.width=""; leaf.view.show();
		for(const m of s.hidden){m.style.visibility=""}
		delete window.__cl; return "restored";
	})()' >/dev/null
	jq -er .data "$tmp/out.json" 2>/dev/null | base64 -d >"$tmp/$1" || true
	[ -s "$tmp/$1" ] || { echo "capture of $1 failed; docs/images/$1 left as it was" >&2; exit 1; }
	mv "$tmp/$1" "$out/$1"
	echo "wrote docs/images/$1"
}

mkdir -p "$out"
shot calendar-dark.png obsidian false
shot calendar-light.png moonstone false
shot confirm-dark.png obsidian true
