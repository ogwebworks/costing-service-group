// Resolve an asset by its file name in assets/manifest.csv.
// Uses the local copy in public/media/<group>/<file> when it exists (after scripts/fetch-assets.sh),
// otherwise CSG's original URL so the concept still renders in a normal browser.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

type Entry = { group: string; file: string; url: string; note: string };

const rows = readFileSync(join(process.cwd(), 'assets/manifest.csv'), 'utf8')
  .trim()
  .split('\n')
  .slice(1)
  .map((line) => {
    const [group, file, url, ...note] = line.split(',');
    return { group, file, url, note: note.join(',') } as Entry;
  });

const byFile = new Map(rows.map((r) => [r.file, r]));

export function media(file: string): string {
  const entry = byFile.get(file);
  if (!entry) throw new Error(`media(): "${file}" is not in assets/manifest.csv`);
  const local = join(process.cwd(), 'public/media', entry.group, entry.file);
  return existsSync(local) ? `/media/${entry.group}/${entry.file}` : entry.url;
}
