import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as store from './store.ts';

test('a failed read of own-sessions.json does not overwrite its old ids', (ctx) => {
  const file = path.join(store.DATA_DIR, 'own-sessions.json');
  fs.writeFileSync(file, JSON.stringify(['old-1', 'old-2']));
  const orig = fs.readFileSync.bind(fs);
  const direct = (p: string) => (orig as unknown as (p: string, enc: BufferEncoding) => string)(p, 'utf8');
  const read = ctx.mock.method(fs, 'readFileSync', (p: fs.PathOrFileDescriptor, ...rest: unknown[]) => {
    if (String(p) === file) {
      const e = new Error('EMFILE: too many open files') as NodeJS.ErrnoException;
      e.code = 'EMFILE';
      throw e;
    }
    return (orig as unknown as (...args: unknown[]) => unknown)(p, ...rest);
  });
  try {
    assert.equal(store.ownSessionIds().has('old-1'), false);
    const task = store.createTask({ prompt: 'p', cwd: store.DATA_DIR, model: '' });
    store.updateTask(task.id, { sessionId: 'new-1' });
    assert.equal(store.ownSessionIds().has('new-1'), true);
    assert.deepEqual(JSON.parse(direct(file)), ['old-1', 'old-2'], 'the old ids stay on disk');
  } finally {
    read.mock.restore();
  }
  assert.deepEqual([...store.ownSessionIds()].sort(), ['new-1', 'old-1', 'old-2']);
  assert.deepEqual(JSON.parse(direct(file)), ['old-1', 'old-2', 'new-1']);
});
