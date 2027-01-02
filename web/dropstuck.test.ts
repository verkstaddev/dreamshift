import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// Dragging files over a chat shows the "Drop files to attach" overlay and counts nested dragenter/dragleave events.
// Browsers may omit the "Files" type from dragleave when the drag leaves the page or is cancelled, so dragleave must
// always balance the count; otherwise the overlay stays stuck over the chat.
const src = readFileSync(new URL("./Attach.tsx", import.meta.url), "utf8");

function block(startText: string, endText: string): string {
  const start = src.indexOf(startText);
  assert.ok(start >= 0, `found ${startText}`);
  const end = src.indexOf(endText, start);
  assert.ok(end > start, `found ${endText} after ${startText}`);
  return src.slice(start, end + endText.length);
}

test("leaving a file drag always lowers the drag depth so the overlay can close", () => {
  const leave = block("onDragLeave:", "if (!depth.current) setDragging(false);");
  assert.match(leave, /depth\.current = Math\.max\(0, depth\.current - 1\)/);
  assert.doesNotMatch(leave, /hasFiles\(e\)/, "does not ignore a dragleave with no Files type");
});
