import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from '../worker/index.js';

const env = {
  ASSETS: { fetch: async () => new Response('asset', { status: 200 }) },
};

test('apex domain redirects to the canonical www host with path and query intact', async () => {
  const response = await worker.fetch(new Request('https://zeropdf.org/compress-pdf?utm=1'), env);
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://www.zeropdf.org/compress-pdf?utm=1');
});

test('other hosts are served from static assets', async () => {
  for (const host of ['www.zeropdf.org', 'zeropdf.example.workers.dev']) {
    const response = await worker.fetch(new Request(`https://${host}/faq`), env);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), 'asset');
  }
});
