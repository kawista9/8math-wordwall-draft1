import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('the protected wall initializes Clerk without the account form', async () => {
  const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
  const publishableKey = 'pk_test_' + btoa('wall.example$');
  const scripts = [];
  let loaded = false;

  await runInNewContext(source, {
    atob,
    console,
    document: {
      getElementById: () => null,
      createElement: () => ({ dataset: {} }),
      head: {
        append(element) {
          scripts.push(element);
          element.onload();
        },
      },
    },
    fetch: async (path) => {
      assert.equal(path, '/api/config');
      return Response.json({ configured: true, publishableKey });
    },
    window: { Clerk: { async load() { loaded = true; } } },
  });

  assert.equal(loaded, true);
  assert.equal(scripts.length, 2);
  assert.match(scripts[1].src, /^https:\/\/wall\.example\/npm\/@clerk\/clerk-js@6\//);
  assert.equal(scripts[1].dataset.clerkPublishableKey, publishableKey);
});
