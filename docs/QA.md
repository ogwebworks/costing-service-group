# QA log

## 2026-11-29: Home page, first build

**Checked**
- Screenshots at 1440 and 390 (full page + every section). Photos rendered as grey placeholders because the build sandbox can't reach costingservicesgroup.com; layout, type and components verified without them.
- No horizontal overflow at 390px (`scrollWidth` = viewport).
- Facts: all 8 ledger variances recomputed in code and match CSG's published figures within 0.05 pts. 4 over / 4 under, median 0.62%, max 1.96%. Years in business computed from 1979.
- `noindex` set; footer states it's a concept, not the official CSG site.

**Fixed during review**
- Display type scale one step too large (hero was 6 lines; buttons below the fold) → reduced step-4/5/6.
- Red-pencil ellipse clipped the "%": global `svg { max-width: 100% }` capped it → `max-width: none` on the mark.
- Record card overlapped the headline's full stop → smaller overlap.
- Closed mobile `<details>` menu and the ledger's visually-hidden labels were widening the page → fixed; ledger becomes stacked rows under 700px.
- Project cards stretched to equal height → align to content (keeps the intended stagger).
- Removed an invented claim ("reply usually the same day") and guessed alt text.

**Not yet done**
- axe / Lighthouse runs, keyboard pass on the record stepper and sector rail.
- Services, Projects, About, Contact pages (nav links currently 404).

## 2026-11-29: Image extraction and Cloudflare deploy fix

**Images**
- Crawled all 101 sitemap URLs on costingservicesgroup.com (6 pages, 19 posts, 27 portfolio items, archives) plus their stylesheets: 74 distinct files after collapsing WordPress resized copies to their originals.
- 64 extracted at full size (44 MB): 10 logo/favicon files, 3 badges, hero video (MP4 + WebM) and poster, 12 sector photos, 27 project photos, 8 page images and the company brochure (PDF). Verified after upload: CRC, file type by content, and pixel dimensions against the manifest.
- Reviewed every image on a contact sheet. The Grady photo is the hospital exterior, not an operating room, so its alt text was corrected. Chatham, Christopher Newport and Navy Federal images are renderings.
- `csg-logo-432.png` is really a 4553×1958 logo master, useful for print and OG images.
- The 12 sector photos have their names burned into the image. The drawer now crops them to 2.3:1, anchored away from the label, so no baked-in text shows. Checked on a test sheet and in the page.
- Broken on the live site, worth mentioning in the pitch: the About, Services, Projects and Contact header photos point to an Amazon S3 bucket that no longer exists (NoSuchBucket), and 4 other referenced files return 404.
- Hard-coded `width`/`height` attributes replaced with real dimensions from the manifest (they were wrong for the logos and sector photos, which caused layout shift).
- Home page re-screenshotted with real photos: 22 images, none broken; no remote image URLs left in the built HTML.

**Project data**
- All 27 projects captured into `src/data/projects.json` (location, client, category, type, size, estimated value).
- Flagged for CSG to confirm, identical figures on different projects: Grady OR and Miller Grove MS (131,837 SF, $6.6M); Atlanta Botanical Garden and Milton Library (26,898 SF); Shakespeare's Tavern and Lucas Theatre (44,826 SF).

**Deploy**
- Cause of the Cloudflare failure: with no Wrangler config, `wrangler deploy` auto-configures Astro and writes `public/.assetsignore`, but the repo had no `public/` folder.
- Fix: `wrangler.jsonc` (static assets from `dist/`, custom build `npm run build`, `404-page` handling), a real `public/` (images + `robots.txt` disallow-all), and a 404 page. `wrangler deploy --dry-run` now runs the build and reads the assets with no auto-configuration.

**Live check** (Cloudflare build #87f2cc6c, commit 54a4da8: succeeded)
- https://costing-service-group.abdrehmanyasin519.workers.dev/: 22/22 images load, none from CSG's server; hero video plays from `/media/hero/`; `noindex` meta and `robots.txt` disallow-all both present; unknown URLs return HTTP 404 with the branded 404 page.
- The dashboard's build command is empty, so the build runs from `wrangler.jsonc` → `build.command`. Keep that line.

**Still to do**
- Serve web-sized AVIF/WebP versions: the sector photos are 0.5–1.4 MB originals and the hero video is 7.8 MB.
