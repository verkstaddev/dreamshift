import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// App.tsx owns the settings switches that save to the server. If a save fails, the switch must go back to the value
// the server still has and tell the person why; otherwise it looks changed now and reverts on the next reload.
const src = readFileSync(new URL("./App.tsx", import.meta.url), "utf8");

function block(startText: string, endText: string): string {
  const start = src.indexOf(startText);
  assert.ok(start >= 0, `found ${startText}`);
  const end = src.indexOf(endText, start);
  assert.ok(end > start, `found ${endText} after ${startText}`);
  return src.slice(start, end + endText.length);
}

test("Sort by urgency in Settings saves through the handler that rolls back on failure", () => {
  const handler = block("const toggleSmartOrder = useCallback(", "}, [smartOrder, flash]);");
  assert.match(handler, /api\s*\n?\s*\.saveSettings\(\{ smartOrder: on \}\)/, "saves the new value");
  assert.match(handler, /\.catch\(/, "handles a failed save");
  assert.match(handler, /setSmartOrder\(!on\)/, "puts the switch back");
  assert.match(handler, /flash\(\(e as Error\)\.message\)/, "tells the person why");

  const switchTag = block('<SetSwitch label={tr("Sort by urgency")}', "/>");
  assert.match(switchTag, /onChange=\{toggleSmartOrder\}/, "Settings uses the rollback handler");
  assert.doesNotMatch(switchTag, /api\.saveSettings/, "no unhandled save in the switch");

  const command = block('id: "smart-order",', "run: toggleSmartOrder,");
  assert.match(command, /run: toggleSmartOrder,/, "the command uses the same handler");
});

test("feature switches roll back when saving the feature fails", () => {
  const setFeature = block("const setFeature = (f: Feature, on: boolean) => {", "  };");
  assert.match(setFeature, /setFeatureSet\(\(cur\) => \(\{ \.\.\.cur, \[f\]: on \}\)\)/, "updates the switch at once");
  assert.match(setFeature, /api\.saveSettings\(\{ features: \{ \[f\]: on \} \}\)\.catch\(\(e: Error\) => \{/, "handles a failed save");
  assert.match(setFeature, /delete next\[f\]/, "restores an automatic feature when it had no saved value");
  assert.match(setFeature, /next\[f\] = was as boolean/, "restores the previous saved value");
  assert.match(setFeature, /flash\(e\.message\)/, "tells the person why");
  assert.doesNotMatch(setFeature, /\.catch\(\(\) => \{\}\)/, "no silent failed save");
});
