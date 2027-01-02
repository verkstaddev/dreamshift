import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ATTACHED, fileLine } from './imagerefs.ts';
import { restoreRefs, splitForRestore } from './restore.ts';

test('restoring a file without a caption leaves the reply box empty and keeps one tile', () => {
  const path = '/uploads/report.pdf';
  const restored = splitForRestore(`${ATTACHED}\n${fileLine(path)}`);
  assert.equal(restored.body, '');
  assert.deepEqual(restored.files, [{ path, image: false }]);
});

test('editing a message keeps its image labels and numbers them after images already in the reply box', () => {
  const raw = `Look at [image #1] and [image #2]\n\n${ATTACHED}\n${fileLine('/uploads/a.png', 1)}\n${fileLine('/uploads/b.png', 2)}`;
  const restored = splitForRestore(raw);
  assert.equal(restored.body, 'Look at [image #1] and [image #2]');
  assert.deepEqual(restored.files, [
    { path: '/uploads/a.png', image: true },
    { path: '/uploads/b.png', image: true },
  ]);
  assert.equal(restoreRefs(restored.body, 0), 'Look at [image\u00A0#1] and [image\u00A0#2]');
  assert.equal(restoreRefs(restored.body, 2), 'Look at [image\u00A0#3] and [image\u00A0#4]');
  const chat = readFileSync(new URL('./Chat.tsx', import.meta.url), 'utf8');
  assert.match(chat, /const text = restoreRefs\(body, before\);/, 'the reply box gets the image labels back, renumbered');
});
