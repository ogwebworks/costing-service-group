// Copy downloaded assets (assets/source/<group>/<file>) into public/media so Astro serves them.
// If they haven't been downloaded yet, the site falls back to CSG's live URLs (see src/lib/media.ts).
import { cp, mkdir, rm, access } from 'node:fs/promises';

const src = 'assets/source';
const dest = 'public/media';

try {
  await access(src);
  await rm(dest, { recursive: true, force: true });
  await mkdir('public', { recursive: true });
  await cp(src, dest, { recursive: true });
  console.log(`media: copied ${src} -> ${dest}`);
} catch {
  console.log('media: assets/source not found. Using remote URLs from assets/manifest.csv (run scripts/fetch-assets.sh to work offline).');
}
