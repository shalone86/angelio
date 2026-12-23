import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// A source page is asked for once, then shared by every lesson; a site that turns us away isn't asked again in that run.
test('source pages are shared between lessons, and a refusing site is left alone', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sources-')), real = globalThis.fetch;
  process.env.ANGELIO_SOURCES = path.join(tmp, 'shared');
  const {fetchSource} = await import('../scripts/quote-sources.mjs');
  let asked = 0;
  try {
    globalThis.fetch = async () => { asked++; return new Response('<p>God is love.</p>', {status: 200}); };
    const page = (id, url) => ({id, label: id, url});
    assert.match(await fetchSource(page('a', 'https://one.test/1'), path.join(tmp, 'x')), /God is love/);
    assert.match(await fetchSource(page('b', 'https://one.test/1'), path.join(tmp, 'y')), /God is love/);
    assert.equal(asked, 1, 'the second lesson uses the saved page');
    assert.ok(fs.existsSync(path.join(tmp, 'y', 'b.txt')));
    globalThis.fetch = async () => { asked++; return new Response('', {status: 429}); };
    const timer = globalThis.setTimeout; globalThis.setTimeout = (f) => timer(f, 0);
    try {
      await assert.rejects(fetchSource(page('c', 'https://two.test/1'), path.join(tmp, 'x')), /429/);
      const n = asked;
      await assert.rejects(fetchSource(page('d', 'https://two.test/2'), path.join(tmp, 'x')), /turning us away/);
      assert.equal(asked, n, 'not asked again');
    } finally { globalThis.setTimeout = timer; }
  } finally { globalThis.fetch = real; delete process.env.ANGELIO_SOURCES; fs.rmSync(tmp, {recursive: true, force: true}); }
});
