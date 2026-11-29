// Download every file in assets/manifest.json into public/media/<group>/<file>.
//
//   node scripts/fetch-assets.mjs            download what's missing (never fails the build)
//   node scripts/fetch-assets.mjs --strict   exit 1 if anything could not be downloaded
//   SKIP_ASSET_FETCH=1                       skip entirely (offline / sandboxed builds)
//
// Files already on disk are kept, so committed images are never re-downloaded.
// Anything that fails keeps working: src/lib/media.ts falls back to the original URL.
import { readFile, writeFile, mkdir, stat, rename } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const ROOT = process.cwd();
const OUT = join(ROOT, 'public', 'media');
const MAX_BYTES = 25 * 1024 * 1024; // Cloudflare Workers static-asset limit per file
const CONCURRENCY = 6;
const TIMEOUT_MS = 90_000;
const strict = process.argv.includes('--strict');

if (process.env.SKIP_ASSET_FETCH) {
  console.log('assets: SKIP_ASSET_FETCH is set, using remote URLs for anything not on disk.');
  process.exit(0);
}

const { files: all } = JSON.parse(await readFile(join(ROOT, 'assets', 'manifest.json'), 'utf8'));
const files = all.filter((e) => !e.derived); // derived files are committed, not downloaded

const exists = async (p) => {
  try { return (await stat(p)).size > 0; } catch { return false; }
};

async function download(entry) {
  const dest = join(OUT, entry.group, entry.file);
  if (await exists(dest)) return { entry, status: 'kept' };

  let lastError = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(entry.url, {
        signal: controller.signal,
        headers: { 'user-agent': 'csg-redesign-asset-fetch/1.0' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const declared = Number(res.headers.get('content-length') || 0);
      if (declared > MAX_BYTES) {
        await res.body?.cancel();
        return { entry, status: 'too-big', bytes: declared };
      }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length === 0) throw new Error('empty response');
      if (buf.length > MAX_BYTES) return { entry, status: 'too-big', bytes: buf.length };
      await mkdir(dirname(dest), { recursive: true });
      await writeFile(dest + '.part', buf);
      await rename(dest + '.part', dest);
      return { entry, status: 'downloaded', bytes: buf.length };
    } catch (err) {
      lastError = err.name === 'AbortError' ? 'timed out' : err.message;
      if (attempt < 3) await new Promise((r) => setTimeout(r, 800 * attempt));
    } finally {
      clearTimeout(timer);
    }
  }
  return { entry, status: 'failed', error: lastError };
}

const results = [];
let next = 0;
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (next < files.length) {
      const r = await download(files[next++]);
      results.push(r);
      if (r.status === 'downloaded') console.log(`✓ ${r.entry.group}/${r.entry.file} (${(r.bytes / 1024).toFixed(0)} KB)`);
      if (r.status === 'too-big') console.warn(`! ${r.entry.group}/${r.entry.file} is over 25 MB, left remote`);
      if (r.status === 'failed') console.warn(`✗ ${r.entry.group}/${r.entry.file}: ${r.error}`);
    }
  }),
);

const count = (s) => results.filter((r) => r.status === s).length;
const mb = results.filter((r) => r.status === 'downloaded').reduce((n, r) => n + r.bytes, 0) / 1048576;
console.log(
  `assets: ${count('downloaded')} downloaded (${mb.toFixed(1)} MB), ${count('kept')} already on disk, ` +
    `${count('failed')} failed, ${count('too-big')} too big — of ${files.length} in the manifest.`,
);
if (strict && (count('failed') || count('too-big'))) process.exit(1);
