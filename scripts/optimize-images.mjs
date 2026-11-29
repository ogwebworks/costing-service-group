// Build web-sized WebP versions of every photo in assets/manifest.json.
//   public/media/<group>/<file>  ->  public/media/opt/<group>/<name>-<width>.webp
// Runs before `astro build`; existing outputs are reused, so repeat builds are fast.
// src/lib/media.ts picks these up automatically and falls back to the original if one is missing.
import { readFile, mkdir, stat } from 'node:fs/promises';
import { join, parse } from 'node:path';
import sharp from 'sharp';

export const WIDTHS = [480, 800, 1200, 1600, 2048];
const ROOT = process.cwd();
const { files } = JSON.parse(await readFile(join(ROOT, 'assets', 'manifest.json'), 'utf8'));

const exists = async (p) => {
  try { return (await stat(p)).size > 0; } catch { return false; }
};

const photos = files.filter((e) => /\.(jpe?g)$/i.test(e.file) && e.width);
let made = 0, kept = 0, missing = 0;
let next = 0;
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (next < photos.length) {
      const e = photos[next++];
      const src = join(ROOT, 'public', 'media', e.group, e.file);
      if (!(await exists(src))) { missing++; continue; }
      const outDir = join(ROOT, 'public', 'media', 'opt', e.group);
      await mkdir(outDir, { recursive: true });
      for (const w of WIDTHS.filter((w) => w < e.width).concat(e.width <= 2048 ? [e.width] : [])) {
        const out = join(outDir, `${parse(e.file).name}-${w}.webp`);
        if (await exists(out)) { kept++; continue; }
        await sharp(src).resize({ width: w, withoutEnlargement: true }).webp({ quality: 76, effort: 4 }).toFile(out);
        made++;
      }
    }
  }),
);
console.log(`images: ${made} WebP versions written, ${kept} reused, ${missing} source photos missing.`);
