import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// Chat.tsx loads the next older page from the service when the person scrolls up. A failed request must tell the
// person why and clear the pending "draw more after load" mark; otherwise scrolling up on a broken connection looks
// like there is no older history.
const src = readFileSync(new URL("./Chat.tsx", import.meta.url), "utf8");

function block(startText: string, endText: string): string {
  const start = src.indexOf(startText);
  assert.ok(start >= 0, `found ${startText}`);
  const end = src.indexOf(endText, start);
  assert.ok(end > start, `found ${endText} after ${startText}`);
  return src.slice(start, end + endText.length);
}

test("a failed older-page load clears the pending mark and shows the error", () => {
  const showEarlier = block("const showEarlier = useCallback(() => {", "}, []);");
  assert.match(showEarlier, /onOlderRef\.current\(\)\s*\n?\s*\.catch\(\(e: Error\) => \{/, "handles a failed load");
  const failure = block("onOlderRef.current()", ".finally(() => setOlderBusy(false));");
  assert.match(failure, /moreAfterLoad\.current = false/, "clears the pending mark");
  assert.match(failure, /flashNote\(e\.message \|\| tr\("The chat did not load"\)\)/, "shows the error");
  assert.doesNotMatch(showEarlier, /\.catch\(\(\) => \(moreAfterLoad\.current = false\)\)/, "does not swallow the error silently");
});

test("an older page with no new rows does not leave the pending mark set", () => {
  const effect = block("if (!moreAfterLoad.current) return;", "}, [items.length, older]);");
  assert.match(effect, /else if \(olderRef\.current === 0\)/, "settles an empty final page");
  assert.match(effect, /moreAfterLoad\.current = false/, "clears the pending mark");
});
