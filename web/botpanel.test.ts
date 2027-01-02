import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// The Bot details panel is toggled through the same panel button as a normal task's details. Its choice must survive a
// reload like task details (`panelPick`); otherwise closing it on a wide screen opens it again after every reload.
const app = readFileSync(new URL('./App.tsx', import.meta.url), 'utf8');

test('the Bot details panel keeps its closed state after a reload', () => {
  assert.match(app, /const \[botPanelPref, setBotPanelPref\] = useState<boolean \| null>\(\(\) => \{[\s\S]*?store\.get\("botPanelPick"\)/, 'reads the saved Bot panel choice');
  assert.match(app, /store\.get\("botPanelPick"\)[^\n]*\n[^\n]*return pick === "1" \? true : pick === "0" \? false : null;/, 'uses a saved open or closed choice and falls back to the screen width');
  assert.match(app, /botId \? \(botPanel\?\.id === botId \? botPanel\.open : wideDetails && \(botPanelPref \?\? true\)\)/, 'uses the saved choice before the wide-screen default and stays closed on narrow screens');
  assert.match(app, /if \(botId\) \{\s*setBotPanel\(\{ id: botId, open: show \}\);\s*setBotPanelPref\(show\);\s*store\.set\("botPanelPick", show \? "1" : "0"\);\s*\}/, 'saves the Bot panel choice when it is toggled');
});
