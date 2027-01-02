// Switching a chat to Automatic: Automatic picks the model and effort, so the manual model options of
// the chat before (effort, Fast mode, service tier) must not override that pick.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'td-automodel-'));
fs.mkdirSync(path.join(dir, 'data', 'events'), { recursive: true });
process.env.TASKDESK_DATA = path.join(dir, 'data');
process.env.HOME = dir;
process.env.TASKDESK_MOBILE = '0';
process.env.TASKDESK_DEMO = '1';
process.env.TASKDESK_CLAUDE = path.join(dir, 'no-claude');

const store = await import('./store.ts');
const { callApi } = await import('./tools.ts');
const { LOCAL_CTX } = await import('./ctx.ts');

test('switching a chat with manual model options to Automatic clears the old options', async () => {
  const t = store.createTask({ prompt: 'x', cwd: dir, model: 'opus', traits: { effort: 'high', fastMode: true } });
  store.updateTask(t.id, { lastMode: 'wait', status: 'input', pending: 'done' });
  const r = await callApi(LOCAL_CTX, 'POST', `/api/tasks/${t.id}/model`, { provider: 'auto', model: 'auto' });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const now = store.getTask(t.id)!;
  assert.equal(now.route?.pick, 'pending');
  assert.equal(now.traits, undefined);
});
