import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { focusOnOpen, tabTarget } from './focustrap.ts';

test('Tab wraps at the ends of a dialog and starts inside it', () => {
  assert.equal(tabTarget(2, 3, false), 0);
  assert.equal(tabTarget(0, 3, true), 2);
  assert.equal(tabTarget(1, 3, false), null);
  assert.equal(tabTarget(1, 3, true), null);
  assert.equal(tabTarget(-1, 3, false), 0);
  assert.equal(tabTarget(-1, 3, true), 2);
  assert.equal(tabTarget(-1, 0, false), -1);
});

test('opening a dialog keeps an autoFocus field, else focuses the dialog', () => {
  const field = {};
  const outside = {};
  const seen: Array<{ preventScroll?: boolean } | undefined> = [];
  const box = {
    contains: (n: unknown) => n === field,
    focus: (o?: { preventScroll?: boolean }) => {
      seen.push(o);
    },
  };
  focusOnOpen(box, field);
  assert.deepEqual(seen, [], 'an autoFocus field keeps the focus');
  focusOnOpen(box, outside);
  assert.deepEqual(seen, [{ preventScroll: true }], 'the dialog takes the focus when no field has it');
  focusOnOpen(null, outside);
  assert.equal(seen.length, 1, 'no dialog, no focus call');
  const surface = readFileSync(new URL('./surface.tsx', import.meta.url), 'utf8');
  assert.match(surface, /focusOnOpen\(box\.current, document\.activeElement\)/, 'the dialog frame uses the open-focus rule');
});
