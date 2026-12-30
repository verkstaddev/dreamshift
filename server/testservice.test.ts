// A service that exits before it listens must fail at once, with its output, not wait for the startup timeout.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { removeServiceDirs, startService } from './testservice.ts';

after(removeServiceDirs);

test('startService reports an early exit with its log without waiting for the startup timeout', async () => {
  const t0 = Date.now();
  await assert.rejects(
    startService('badentry', true, {}, undefined, 'server/no-such-entry.ts'),
    (e: Error) => /service did not start/.test(e.message) && /no-such-entry/.test(e.message),
  );
  const took = Date.now() - t0;
  assert.ok(took < 5000, `early exit took ${took} ms`);
});
