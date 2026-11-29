// Pull the detail fields of every CSG portfolio project into src/data/projects.json.
// Usage: node scripts/scrape-projects.mjs   (Node 18+, no dependencies)
//
// Each project page on the live site has a "Project Details" block:
//   PROJECT LOCATION / CLIENT / PROJECT CATEGORY / PROJECT TYPE / PROJECT SIZE / ESTIMATED CONSTRUCTION VALUE
// plus a description. We strip the HTML to text and read the value after each label.

import { writeFile, mkdir } from 'node:fs/promises';

const BASE = 'https://costingservicesgroup.com';
const INDEX = `${BASE}/csg-projects/`;
const LABELS = {
  location: 'PROJECT LOCATION',
  client: 'CLIENT',
  category: 'PROJECT CATEGORY',
  type: 'PROJECT TYPE',
  size: 'PROJECT SIZE',
  estimatedValue: 'ESTIMATED CONSTRUCTION VALUE',
};

const get = async (url) => {
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (CSG redesign concept)' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
};

const decode = (s) =>
  s.replace(/&#8217;|&rsquo;/g, '’').replace(/&#8211;|&ndash;/g, '–').replace(/&amp;/g, '&')
   .replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));

const toLines = (html) =>
  decode(
    html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '')
        .replace(/<(br|\/p|\/h\d|\/li|\/div|\/span)[^>]*>/gi, '\n')
        .replace(/<[^>]+>/g, ''),
  ).split('\n').map((l) => l.trim()).filter(Boolean);

const slugify = (u) => u.replace(`${BASE}/portfolio-items/`, '').replace(/\/$/, '');

const indexHtml = await get(INDEX);
const links = [...new Set([...indexHtml.matchAll(/href="(https:\/\/costingservicesgroup\.com\/portfolio-items\/[^"#?]+)"/g)].map((m) => m[1]))];
console.log(`Found ${links.length} project pages`);

const projects = [];
for (const url of links) {
  try {
    const html = await get(url);
    const lines = toLines(html);
    const title = decode((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? html.match(/<title>([^|<]+)/i)?.[1] ?? '').replace(/<[^>]+>/g, '').trim());
    const fields = {};
    for (const [key, label] of Object.entries(LABELS)) {
      const i = lines.findIndex((l) => l.toUpperCase() === label);
      fields[key] = i >= 0 ? lines[i + 1] ?? '' : '';
    }
    const detailsAt = lines.findIndex((l) => /^project details$/i.test(l));
    const description = detailsAt > 0
      ? lines.slice(Math.max(0, detailsAt - 12), detailsAt).filter((l) => l.length > 60).join('\n\n')
      : '';
    const image = html.match(/property="og:image" content="([^"]+)"/)?.[1]?.split('?')[0] ?? '';
    projects.push({ slug: slugify(url), title, url, ...fields, description, image });
    console.log(`✓ ${title || url}`);
  } catch (err) {
    console.error(`✗ ${url}: ${err.message}`);
  }
  await new Promise((r) => setTimeout(r, 400)); // be polite to their server
}

await mkdir('src/data', { recursive: true });
await writeFile('src/data/projects.json', JSON.stringify(projects, null, 2) + '\n');
console.log(`\nWrote ${projects.length} projects to src/data/projects.json. Check empty fields by hand.`);
