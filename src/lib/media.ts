// Resolve an asset by its file name in assets/manifest.json.
// Uses the local copy in public/media/<group>/<file> when it exists (committed, or downloaded
// by scripts/fetch-assets.mjs during the build), otherwise CSG's original URL.
// `img()` adds the WebP widths written by scripts/optimize-images.mjs.
import { readFileSync, existsSync } from 'node:fs';
import { join, parse } from 'node:path';

export type MediaEntry = {
  group: string;
  file: string;
  url: string;
  kb: number | null;
  pages: number;
  alt: string;
  note: string;
  project?: string;
  width?: number;
  height?: number;
  derived?: boolean;
};

const ROOT = process.cwd();
const manifest = JSON.parse(readFileSync(join(ROOT, 'assets/manifest.json'), 'utf8')) as { files: MediaEntry[] };
const byFile = new Map(manifest.files.map((e) => [e.file, e]));
const WIDTHS = [480, 800, 1200, 1600, 2048];

export function mediaEntry(file: string): MediaEntry {
  const entry = byFile.get(file);
  if (!entry) throw new Error(`media(): "${file}" is not in assets/manifest.json`);
  return entry;
}

export function media(file: string): string {
  const entry = mediaEntry(file);
  const local = join(ROOT, 'public/media', entry.group, entry.file);
  return existsSync(local) ? `/media/${entry.group}/${entry.file}` : entry.url;
}

export type Img = { src: string; srcset?: string; width?: number; height?: number; alt: string };

/** Best image for a slot: WebP srcset when the optimised versions exist, else the original. */
export function img(file: string, opts: { maxWidth?: number } = {}): Img {
  const e = mediaEntry(file);
  const name = parse(e.file).name;
  const widths = (e.width ? WIDTHS.filter((w) => w < e.width!).concat(e.width <= 2048 ? [e.width] : []) : [])
    .filter((w) => existsSync(join(ROOT, 'public/media/opt', e.group, `${name}-${w}.webp`)));
  const base = { width: e.width, height: e.height, alt: e.alt };
  if (!widths.length) return { ...base, src: media(file) };
  const cap = opts.maxWidth ?? 1600;
  const pick = widths.filter((w) => w <= cap).pop() ?? widths[0];
  return {
    ...base,
    src: `/media/opt/${e.group}/${name}-${pick}.webp`,
    srcset: widths.map((w) => `/media/opt/${e.group}/${name}-${w}.webp ${w}w`).join(', '),
  };
}
