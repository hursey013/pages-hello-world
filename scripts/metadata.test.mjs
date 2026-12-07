import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBase, githubRepository, captureMetadata, DURATION_MARKER } from './metadata.mjs';

test('base normalization supports root and nested previews', () => {
  for (const value of [undefined, '', '/', ' // ']) assert.equal(normalizeBase(value), '/');
  for (const value of ['preview/agency/demo/feature', '/preview//agency/demo/feature/']) {
    assert.equal(normalizeBase(value), '/preview/agency/demo/feature/');
  }
  assert.equal(normalizeBase('/preview/feature%2Dbranch'), '/preview/feature%2Dbranch/');
});

test('base rejects origins, traversal, and secret-bearing queries', () => {
  for (const value of ['https://example.com/', '/a/../b', '/%2e%2e/', '/%2f/', '/%5c/', '/bad%', '/?token=secret', '/#secret']) {
    assert.throws(() => normalizeBase(value));
  }
});

test('GitHub remote fallback extracts only public owner and repository', () => {
  for (const value of ['https://github.com/agency/demo.git', 'git@github.com:agency/demo.git', 'ssh://git@github.com/agency/demo.git', 'https://user:secret@github.com/agency/demo.git']) {
    assert.deepEqual(githubRepository(value), { owner: 'agency', repository: 'demo' });
  }
  assert.equal(githubRepository('https://elsewhere.example/agency/demo.git'), null);
});

test('Pages metadata uses only allowlisted fields and installed versions', () => {
  const keys = ['OWNER', 'REPOSITORY', 'BRANCH', 'BASEURL', 'SITE_PREFIX', 'SECRET_TOKEN'];
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  try {
    Object.assign(process.env, {
      OWNER: 'example-agency', REPOSITORY: 'existing-demo', BRANCH: 'feature/metadata',
      BASEURL: 'preview/example-agency/existing-demo/feature/metadata',
      SITE_PREFIX: 'PRIVATE_PREFIX_CANARY', SECRET_TOKEN: 'PRIVATE_TOKEN_CANARY',
    });
    const metadata = captureMetadata({ build: true });
    assert.equal(metadata.repository, 'example-agency/existing-demo');
    assert.equal(metadata.repositoryUrl, 'https://github.com/example-agency/existing-demo');
    assert.equal(metadata.branch, 'feature/metadata');
    assert.equal(metadata.base, '/preview/example-agency/existing-demo/feature/metadata/');
    assert.equal(metadata.duration, DURATION_MARKER);
    assert.equal(new Date(metadata.timestamp).toISOString(), metadata.timestamp);
    assert.equal(metadata.node, process.version);
    assert.match(metadata.astro, /^\d+\.\d+\.\d+/);
    assert.match(metadata.tailwind, /^\d+\.\d+\.\d+/);
    assert(!JSON.stringify(metadata).includes('PRIVATE_'));
    assert.deepEqual(Object.keys(metadata).sort(), [
      'repository', 'repositoryUrl', 'branch', 'commit', 'commitUrl', 'timestamp',
      'duration', 'astro', 'tailwind', 'node', 'application', 'base', 'output',
    ].sort());
    const dev = captureMetadata();
    assert.equal(dev.timestamp, 'Unavailable');
    assert.equal(dev.duration, 'Unavailable');
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});
