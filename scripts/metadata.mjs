import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
export const UNAVAILABLE = 'Unavailable';
export const DURATION_MARKER = '__PAGES_DEMO_GENERATION_SECONDS__';

// BASEURL is a path, not an origin. Reject queries, credentials, and traversal.
export function normalizeBase(value) {
  if (!value?.trim()) return '/';
  const path = value.trim();
  if (!/^\/?[A-Za-z0-9_~./%-]*$/.test(path)) {
    throw new Error('BASEURL must be a URL path without a query or fragment.');
  }
  const segments = path.split('/').filter(Boolean);
  for (const segment of segments) {
    let decoded;
    try { decoded = decodeURIComponent(segment); } catch { throw new Error('Invalid BASEURL encoding.'); }
    if (decoded === '.' || decoded === '..' || /[/\\\x00-\x20\x7f]/.test(decoded)) {
      throw new Error('BASEURL must not contain traversal or encoded separators.');
    }
  }
  return segments.length ? `/${segments.join('/')}/` : '/';
}

function git(...args) {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch { return ''; }
}

export function githubRepository(remote) {
  // Extract only owner/name; never publish a raw remote (it can contain credentials).
  const match = remote.match(/^(?:https:\/\/(?:[^/]*@)?github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([A-Za-z0-9-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/);
  return match ? { owner: match[1], repository: match[2] } : null;
}

function publicValue(value, pattern) {
  return typeof value === 'string' && pattern.test(value) ? value : null;
}

function packageVersion(name) {
  try { return require(`${name}/package.json`).version; } catch { return UNAVAILABLE; }
}

export function captureMetadata({ build = false } = {}) {
  const local = githubRepository(git('remote', 'get-url', 'origin'));
  const owner = publicValue(process.env.OWNER, /^[A-Za-z0-9-]{1,100}$/) ?? local?.owner;
  const repository = publicValue(process.env.REPOSITORY, /^[A-Za-z0-9_.-]{1,100}$/) ?? local?.repository;
  const branch = publicValue(process.env.BRANCH, /^[A-Za-z0-9_./-]{1,250}$/)
    ?? publicValue(git('branch', '--show-current'), /^[A-Za-z0-9_./-]{1,250}$/);
  const commit = publicValue(git('rev-parse', 'HEAD'), /^[a-f0-9]{40,64}$/);
  const repositoryUrl = owner && repository ? `https://github.com/${owner}/${repository}` : null;
  return {
    repository: owner && repository ? `${owner}/${repository}` : UNAVAILABLE,
    repositoryUrl,
    branch: branch ?? UNAVAILABLE,
    commit: commit?.slice(0, 7) ?? UNAVAILABLE,
    commitUrl: repositoryUrl && commit ? `${repositoryUrl}/commit/${commit}` : null,
    timestamp: build ? new Date().toISOString() : UNAVAILABLE,
    duration: build ? DURATION_MARKER : UNAVAILABLE,
    astro: packageVersion('astro'),
    tailwind: packageVersion('tailwindcss'),
    node: process.version,
    application: require('../package.json').version,
    base: normalizeBase(process.env.BASEURL),
    output: '_site',
  };
}
