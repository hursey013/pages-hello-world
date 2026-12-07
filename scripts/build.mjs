import { spawn } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { captureMetadata, DURATION_MARKER } from './metadata.mjs';

const metadata = captureMetadata({ build: true });
console.log(`[demo] Repository: ${metadata.repository}`);
console.log(`[demo] Branch: ${metadata.branch} | Commit: ${metadata.commit}`);
console.log(`[demo] Astro ${metadata.astro} | Tailwind ${metadata.tailwind} | Node ${metadata.node} | App ${metadata.application}`);
console.log(`[demo] Build UTC: ${metadata.timestamp} | Base: ${metadata.base} | Output: ${metadata.output}`);

// Measure only the Astro production invocation: not npm ci, queuing, or deployment.
const start = performance.now();
const child = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build'], {
  stdio: 'inherit',
  env: { ...process.env, PAGES_DEMO_METADATA: JSON.stringify(metadata) },
});
const code = await new Promise((resolve, reject) => {
  child.once('error', reject);
  child.once('exit', (code, signal) => resolve(signal ? 1 : code));
});
const seconds = ((performance.now() - start) / 1000).toFixed(3);
if (code !== 0) process.exit(code ?? 1);

const output = new URL('../_site/index.html', import.meta.url);
const html = await readFile(output, 'utf8');
if (html.includes(DURATION_MARKER)) {
  if (html.split(DURATION_MARKER).length !== 2) {
    throw new Error('Expected at most one site-generation duration marker in _site/index.html.');
  }
  await writeFile(output, html.replace(DURATION_MARKER, `${seconds} s`));
}
console.log(`[demo] Complete: _site/index.html | Site generation: ${seconds} s`);
console.log('[demo] Static output generated; this does not verify Pages deployment.');
