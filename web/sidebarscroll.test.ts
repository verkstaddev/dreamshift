import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as nav from "./sidebarnav.ts";

const base = {
  tab: "input",
  drawers: [] as string[],
  query: "",
  who: "mine",
  sort: "chats:list:list",
  folders: [] as string[],
  botFolders: [] as string[],
  projects: ["p1"],
  bots: false,
  phone: false,
};

test("sidebar layout changes get a new reveal key even when the selected chat stays the same", () => {
  assert.equal(typeof nav.sidebarRevealKey, "function");
  const key = nav.sidebarRevealKey;
  const k = key(base);
  assert.equal(key({ ...base }), k);
  assert.equal(key({ ...base, folders: [] }), k);
  // Clearing a search, changing the person filter or sort, folding a folder or opening a drawer moves rows.
  assert.notEqual(key({ ...base, query: "fix" }), k);
  assert.notEqual(key({ ...base, who: "all" }), k);
  assert.notEqual(key({ ...base, sort: "chats:folders:list" }), k);
  assert.notEqual(key({ ...base, folders: ["p2"] }), k);
  assert.notEqual(key({ ...base, botFolders: ["b1"] }), k);
  assert.notEqual(key({ ...base, drawers: ["archived"] }), k);
  assert.notEqual(key({ ...base, projects: ["p1", "p2"] }), k);
  // Folder order does not matter: the same set of folded folders is the same layout.
  assert.equal(key({ ...base, folders: ["a", "b"] }), key({ ...base, folders: ["b", "a"] }));
});

test("the sidebar reveal effect follows the layout key, not only the selected id", () => {
  const app = readFileSync(new URL("./App.tsx", import.meta.url), "utf8");
  const start = app.indexOf("Keep the selected row in view");
  assert.ok(start > 0, "reveal effect comment");
  const end = app.indexOf("}, [loaded, selected, revealKey]);", start);
  assert.ok(end > start, "reveal effect uses the layout key");
  const block = app.slice(start, end + 32);
  assert.match(block, /const revealKey = sidebarRevealKey\(\{/);
  assert.match(block, /query,/);
  assert.match(block, /who,/);
  assert.match(block, /folders: \[\.\.\.collapsedProjects\],/);
});
