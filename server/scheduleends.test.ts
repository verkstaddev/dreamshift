// A scheduled job can end at an optional endsAt time (scheduled-jobs.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'td-schedule-ends-'));
process.env.HOME = dir;
process.env.TASKDESK_DATA = path.join(dir, 'data');
process.env.TASKDESK_CLAUDE = path.join(dir, 'no-claude');
fs.mkdirSync(process.env.TASKDESK_DATA, { recursive: true });

const store = await import('./store.ts');
const { tick } = await import('./runner.ts');
const { callApi, dreamshiftTools } = await import('./tools.ts');
const { LOCAL_CTX } = await import('./ctx.ts');

test('schedule tool accepts endsAt; the job pauses at the end; Resume clears endsAt', async () => {
  const t = store.createTask({ prompt: 'Check the board', cwd: dir, model: 'sonnet', title: 'Board watch' });
  const schedule = dreamshiftTools(t.id, () => ({ ask: null, done: null }) as never).find((x) => x.name === 'schedule')!;
  const jobOf = () => store.getTask(t.id)!.workflow!.jobs[0];

  const endsAt = Date.now() + 2 * 86_400_000;
  const res = await schedule.handler({ cron: '0 9 * * *', prompt: 'Check the board', endsAt: new Date(endsAt).toISOString() });
  assert.notEqual(res?.isError, true);
  assert.equal(jobOf().endsAt, endsAt);

  // Updating the same job without endsAt keeps its end time.
  await schedule.handler({ cron: '0 9 * * *', prompt: 'Check the board again' });
  assert.equal(jobOf().endsAt, endsAt);

  tick();
  assert.equal(jobOf().paused, undefined, 'an end in the future does not pause the job');

  const past = await schedule.handler({ cron: '0 9 * * *', prompt: 'Check the board again', endsAt: new Date(Date.now() - 1000).toISOString() });
  assert.equal(past?.isError, true, 'a past endsAt is refused');
  assert.equal(jobOf().endsAt, endsAt);

  store.updateTask(t.id, { workflow: { jobs: [{ ...jobOf(), endsAt: Date.now() - 1000 }] } });
  tick();
  const ended = jobOf();
  assert.ok(ended.paused, 'the job pauses when its end is reached');
  tick();
  assert.equal(jobOf().paused, ended.paused, 'a second tick keeps the pause time');

  const resumed = await callApi(LOCAL_CTX, 'POST', `/api/tasks/${t.id}/resume-job`, { jobId: ended.id });
  assert.equal(resumed.status, 200);
  const after = jobOf();
  assert.equal(after.paused, null);
  assert.ok(after.endsAt == null, 'Resume clears endsAt');
});
