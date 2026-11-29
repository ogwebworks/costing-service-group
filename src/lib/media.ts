// Resolve an asset by its file name in assets/manifest.json.
// Uses the local copy in public/media/<group>/<file> when it exists (committed, or downloaded
// by scripts/fetch-assets.mjs during the build), otherwise CSG's original URL.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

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
};

const manifest = JSON.parse(readFileSync(join(process.cwd(), 'assets/manifest.json'), 'utf8')) as {
  files: MediaEntry[];
};
const byFile = new Map(manifest.files.map((e) => [e.file, e]));

export function mediaEntry(file: string): MediaEntry {
  const entry = byFile.get(file);
  if (!entry) throw new Error(`media(): "${file}" is not in assets/manifest.json`);
  return entry;
}

export function media(file: string): string {
  const entry = mediaEntry(file);
  const local = join(process.cwd(), 'public/media', entry.group, entry.file);
  return existsSync(local) ? `/media/${entry.group}/${entry.file}` : entry.url;
}
