// Queued follow-ups parked by a service drain stay recoverable after a restart when the recovery turn fails before
// reading them. The next successful turn reads them once, in order, and their rows stop saying Queued.
import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { until } from './testuntil.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const urls = {
  store: pathToFileURL(path.join(ROOT, 'server/store.ts')).href,
  runner: pathToFileURL(path.join(ROOT, 'server/runner.ts')).href,
  until: pathToFileURL(path.join(ROOT, 'server/testuntil.ts')).href,
};
const provider = (url: string) => JSON.stringify([{ id: 'gw', kind: 'anthropic', name: 'Fake Gateway', loop: true, keyless: true, baseUrl: url, models: ['fake'] }]);
type TestBody = { tools?: unknown[]; messages: { role: string; content: string }[] };

async function setup(t: TestContext) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'td-restartqueue-'));
  const data = path.join(dir, 'data');
  const work = path.join(dir, 'work');
  fs.mkdirSync(data, { recursive: true });
  fs.mkdirSync(work, { recursive: true });
  const started = path.join(dir, 'request-started');
  const requests: { body: TestBody }[] = [];
  const held: (() => void)[] = [];
  const children = new Set<ChildProcess>();
  let releaseFirst = false;
  let failNextAgent: number | null = null;
  const server = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (d) => (raw += d));
    req.on('end', async () => {
      if (!req.url?.endsWith('/chat/completions')) return void res.writeHead(404).end();
      const body = JSON.parse(raw) as TestBody;
      requests.push({ body });
      const agent = !!body.tools?.length;
      if (agent && !releaseFirst) {
        fs.writeFileSync(started, '1');
        await new Promise<void>((r) => held.push(r));
      }
      if (res.destroyed) return;
      if (agent && failNextAgent !== null) {
        const status = failNextAgent;
        failNextAgent = null;
        res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify({ error: { message: 'provider failed before reading' } }));
        return;
      }
      const id = `gen-${requests.length}`;
      const content = agent ? 'Done.' : JSON.stringify({ action: 'escalate', message: '', reason: 'Sam decides.' });
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      const send = (o: unknown) => res.write(`data: ${JSON.stringify(o)}\n\n`);
      send({ id, model: 'fake', choices: [{ delta: { content } }] });
      send({ id, choices: [{ delta: {}, finish_reason: 'stop' }] });
      send({ id, model: 'fake', choices: [], usage: { prompt_tokens: 10, completion_tokens: 5, prompt_tokens_details: { cached_tokens: 0 }, cost: 0 } });
      res.end('data: [DONE]\n\n');
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}/v1`;
  const providersFile = path.join(data, 'providers.json');
  fs.writeFileSync(providersFile, provider(baseUrl));
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    TASKDESK_DATA: data,
    HOME: dir,
    TASKDESK_MODE: 'server',
    TASKDESK_MOBILE: '0',
    TASKDESK_ACCOUNT_USAGE: 'off',
    TASKDESK_REPORT_URL: 'off',
    TASKDESK_OWN_LOOP: '1',
    TASKDESK_CLAUDE: path.join(dir, 'no-claude'),
  };
  delete env.TASKDESK_SOCKET;
  delete env.TASKDESK_ADMIN_SOCKET;
  const runChild = (code: string) =>
    new Promise<{ code: number | null; out: string; err: string }>((resolve) => {
      const p = spawn(process.execPath, ['--input-type=module', '-e', code], { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] });
      children.add(p);
      let out = '', err = '';
      p.stdout.on('data', (d) => (out += d));
      p.stderr.on('data', (d) => (err += d));
      p.on('error', (e) => (children.delete(p), resolve({ code: -1, out, err: String(e) })));
      p.on('exit', (code) => (children.delete(p), resolve({ code, out, err })));
    });
  t.after(async () => {
    releaseFirst = true;
    for (const r of held.splice(0)) r();
    const active = [...children];
    for (const p of active) p.kill();
    await Promise.all(active.map((p) => new Promise<void>((r) => {
      if (p.exitCode !== null || p.signalCode !== null) return void r();
      const timer = setTimeout(r, 1000);
      timer.unref?.();
      p.once('exit', () => (clearTimeout(timer), r()));
    })));
    server.closeAllConnections?.();
    await new Promise<void>((r) => server.close(() => r()));
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return {
    data, work, started, baseUrl, providersFile, requests, runChild,
    release: () => { releaseFirst = true; for (const r of held.splice(0)) r(); },
    failNext: (status: number | null) => { failNextAgent = status; },
    writeProvider: (url: string) => fs.writeFileSync(providersFile, provider(url)),
    jsonOf: (r: { code: number | null; out: string; err: string }) => {
      assert.equal(r.code, 0, `child failed:\n${r.err}`);
      return JSON.parse(r.out.trim().split('\n').at(-1)!);
    },
  };
}

for (const failure of ['missing address', 400] as const) test(`queued follow-ups survive a recovery turn that fails before reading (${failure}) and are read in order once`, { timeout: 30_000 }, async (t) => {
  const h = await setup(t);
  const c1 = await h.runChild(`
    import fs from 'node:fs';
    import { until } from ${JSON.stringify(urls.until)};
    import * as store from ${JSON.stringify(urls.store)};
    import { send, drain, isRunning } from ${JSON.stringify(urls.runner)};
    const t = store.createTask({ prompt: 'Draft the report', cwd: ${JSON.stringify(h.work)}, model: 'fake', provider: 'gw' });
    void send(t.id, 'Draft the report', 'continue', 'person');
    await until('the turn started', () => {
      const cur = store.getTask(t.id);
      return fs.existsSync(${JSON.stringify(h.started)}) && !!cur?.sessionId && fs.existsSync(${JSON.stringify(h.data)} + '/loop/' + cur.sessionId + '.json');
    }, 8000);
    const post = (text) => send(t.id, text, 'continue', 'person');
    await post('Keep the draft');
    await post('Add the appendix');
    await until('both follow-ups are queued', () => ['Keep the draft', 'Add the appendix'].every((x) => store.getEvents(t.id).some((e) => e.kind === 'user' && e.text === x && e.queued)));
    const events = store.getEvents(t.id).filter((e) => e.kind === 'user' && (e.text === 'Keep the draft' || e.text === 'Add the appendix'));
    const before = events.map((e) => ({ id: e.id, text: e.text, queued: e.queued }));
    await drain(1000);
    await until('the drain settled', () => !isRunning(t.id), 5000);
    store.flushTasks();
    console.log(JSON.stringify({ id: t.id, before, queue: store.getTask(t.id).queue, unread: store.getTask(t.id).unread ?? [] }));
    process.exit(0);
  `);
  const first = h.jsonOf(c1);
  assert.deepEqual(first.before.map((e: { queued: boolean }) => e.queued), [true, true]);
  assert.deepEqual(first.queue.map((q: { text: string; evIds: string[] }) => [q.text, q.evIds]), [['Keep the draft', [first.before[0].id]], ['Add the appendix', [first.before[1].id]]]);
  assert.deepEqual(first.unread, []);

  h.release();
  const failing = failure === 'missing address';
  h.writeProvider(failing ? '' : h.baseUrl);
  if (!failing) h.failNext(failure);
  const requestsBefore = h.requests.length;
  const c2 = await h.runChild(`
    import { until } from ${JSON.stringify(urls.until)};
    import * as store from ${JSON.stringify(urls.store)};
    import { recover, isRunning } from ${JSON.stringify(urls.runner)};
    const id = ${JSON.stringify(first.id)};
    recover();
    await until('the recovery turn fails', () => !isRunning(id) && store.getTask(id)?.pending === 'error', 8000);
    const afterFailure = {
      status: store.getTask(id).status, pending: store.getTask(id).pending,
      queue: store.getTask(id).queue, unread: store.getTask(id).unread ?? [],
      events: store.getEvents(id).filter((e) => e.kind === 'user').map((e) => ({ id: e.id, text: e.text, by: e.by, queued: e.queued })),
      errors: store.getEvents(id).filter((e) => e.kind === 'error').map((e) => e.text),
    };
    store.flushTasks();
    console.log(JSON.stringify({ afterFailure }));
    process.exit(0);
  `);
  const afterFailure = h.jsonOf(c2).afterFailure;
  const ids = first.before.map((e: { id: string }) => e.id);
  assert.deepEqual(afterFailure.unread, [{ text: 'Keep the draft', evIds: [ids[0]] }, { text: 'Add the appendix', evIds: [ids[1]] }], 'the failed turn keeps both follow-ups individually in order');
  assert.deepEqual(afterFailure.queue, []);
  for (const id of ids) assert.equal(afterFailure.events.find((e: { id: string }) => e.id === id)?.queued, true, 'the follow-up row stays Queued');
  if (!failing) assert.ok(afterFailure.errors.some((e: string) => e.includes('400')), `the HTTP failure is shown: ${afterFailure.errors}`);
  h.writeProvider(h.baseUrl);

  const c3 = await h.runChild(`
    import { until } from ${JSON.stringify(urls.until)};
    import * as store from ${JSON.stringify(urls.store)};
    import { send, isRunning } from ${JSON.stringify(urls.runner)};
    const id = ${JSON.stringify(first.id)};
    await send(id, 'New direction', 'continue', 'person');
    await until('the next turn ends', () => !isRunning(id) && store.getTask(id)?.status === 'input', 8000);
    const afterNext = {
      queue: store.getTask(id).queue, unread: store.getTask(id).unread ?? [],
      events: store.getEvents(id).filter((e) => e.kind === 'user').map((e) => ({ id: e.id, text: e.text, by: e.by, queued: e.queued })),
    };
    console.log(JSON.stringify({ afterNext }));
    process.exit(0);
  `);
  const afterNext = h.jsonOf(c3).afterNext;
  assert.deepEqual(afterNext.unread, [], 'the queue clears after confirmed delivery');
  assert.deepEqual(afterNext.queue, []);
  for (const id of ids) assert.equal(afterNext.events.find((e: { id: string }) => e.id === id)?.queued, false, 'the follow-up row loses Queued when read');
  const lastAgent = h.requests.slice(requestsBefore).filter((r) => r.body.tools?.length).at(-1);
  const prompt = (lastAgent?.body.messages ?? []).filter((m) => m.role === 'user').map((m) => m.content).join('\n---\n');
  assert.equal(prompt.match(/Keep the draft/g)?.length, 1, `first follow-up read once: ${prompt}`);
  assert.equal(prompt.match(/Add the appendix/g)?.length, 1, `second follow-up read once: ${prompt}`);
  assert.ok(prompt.indexOf('Keep the draft') < prompt.indexOf('Add the appendix'), 'follow-ups keep their order');
});
