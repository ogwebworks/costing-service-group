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

## 2026-11-29: v2, the motion rebuild (all pages)

Client feedback on v1: "very low quality… no uniqueness or freshness… no motion, scroll effects or zoom." v2 rebuilds every page on a GSAP + Lenis motion system with a WebGL hero (see `docs/BUILD_PROMPT.md` §2 Motion and §8).

**Pages:** home, projects index, 27 project pages, services, about, contact, 404 (33 pages built).

**Looked at**
- Every page at 390×844 and 1440×900; home also at 768×1024 and with reduced motion. Every pinned stage stepped through screen by screen.
- Fixed from the screenshots: hero statement hidden by a CSS/GSAP transform clash; tooltip and pause button showing despite `hidden` (`[hidden]` now wins); cursor crosshair visible at 0,0 before the first mouse move; footer wordmark wider than the page (now sized to fit); record figures and process verbs overflowing their columns at 768px (container-query sizing; labels stack); process stage not vertically centred; long hero statement breaking badly on phones (separate phone line breaks); dimension extension lines showing before they draw (specificity).

**Accessibility**
- axe-core 4 (WCAG 2.0/2.1/2.2 A and AA + best practice): 0 violations on all 7 page types, with motion on and with reduced motion, at 1440 and 390.
- Fixed: inactive process verbs were 1.84:1 and About regions 2.2:1 before widening; both now ≥ 3:1 for large text.
- Keyboard: home has 42 tab stops in reading order; focus ring visible on dark sections and on the header over them; a focused card in the sideways reel scrolls into view (the stage uses `overflow: clip`, so focus can't scroll it sideways); reel cards read name first, then place, value and size.
- The hero video has a pause button (WCAG 2.2.2) and pauses itself off-screen; the marquee moves only with scroll.

**Performance** (Lighthouse 12, local preview, simulated throttling)
- Home desktop: performance 97, accessibility 100, best practices 100, SEO 66. CLS 0, TBT 80 ms, LCP 0.8 s.
- Home mobile: 85–87 / 100 / 100 / 66. LCP 2.9 s, TBT 280–390 ms. Projects mobile 89, services mobile 94.
- SEO is 66 only because of the required `noindex` (the single failing audit is "is-crawlable").
- Fixes from this pass: the WebGL filter now redraws once per video frame instead of every animation frame; on software rendering (no GPU, as in Lighthouse) it keeps the still drawing instead of filtering video (TBT 17.5 s → 0.08 s); the hero has its own pin spacer, so pinning never moves it in the DOM; the main font is preloaded; CSS is inlined; text is split lazily as it nears the screen; the first-visit intro is shorter (about 1.7 s); the first three project photos load eagerly.
- Home JS is about 70 KB gzipped (GSAP 27 KB, engine with Lenis and SplitText 28 KB, sections 10 KB).

**Content**
- 1,313 internal links and sources in the build, 0 broken.
- All figures come from `site-copy.md` (now with the brochure facts) and the JSON data; years computed from 1979; the median shown (0.6%) is computed from the eight rows.
- The six projects whose figures duplicate another project on CSG's site show "To be confirmed" instead of the figures.
- Grady photo credit on its project page. `noindex` on every page; the footer still says this is a concept.

**Known limits**
- The contact form has no backend: it opens the visitor's email app with the details filled in (the form says so).
- Mobile performance stays below 95: the price of the motion on throttled phones.

**Live check** (Cloudflare build of a50e08b, in a real Chrome with a GPU, 1373×689 window)
- Home serves the v2 build: hero WebGL on, the 720p video playing through the filter, pause button shown, font preloaded, CSS inlined, `noindex` present, no console errors after scrolling the whole page, no horizontal overflow.
- `/projects/`, two project pages, `/services/`, `/about/`, `/contact/`, the brochure PDF and a build-time WebP all return 200; an unknown URL returns 404.
- Found on that short window: the record's axis labels were cut off at the bottom. Fixed in 6fcb1b4 (stages size their type by viewport height; the process photo no longer stretches its rows) and checked at 1366×600, 1373×689, 1280×720, 1024×768, 768×1024, 1440×900 and 1920×1080.
- A 70-second walkthrough video was recorded with Playwright for the client review.

## 2026-11-30: v3, light editorial look

Client feedback on v2: "the layout is not good at all… fonts and colors need urgent improvement." The client picked a light editorial direction (paper, black, one electric blue, a grotesk). Changes: new tokens, Instrument Sans, pill buttons, the hero rebuilt as an editorial grid with a framed pencil-on-paper drawing that opens to full screen, dark sections (process, markets, services report, about regions, next project, intro) turned to paper.

**Checked:** home at 1440×900 and 390×844 (every screen), inner pages at 1440. axe: 0 contrast issues after raising dimmed verbs/regions to 0.58 opacity (≥3:1 on paper); one moderate heading-order note caused by the lazily revealed process title. Phone hero now loads a wider poster so the drawing stays sharp. Footer wordmark and region list re-sized for the new font.

## 2026-11-30: v4, "materials" (new concept)

Client asked for a completely new design and layout. New palette (concrete, charcoal, safety yellow), Bricolage Grotesque, rounded tiles, floating pill header, new home composition (bento with cursor lens, stacking service cards, drifting project rows, yellow quote panel), inner pages open on a title tile plus a yellow tile.
**Checked:** home 1440×900 every screen and 390×844; inner pages at 1440; the lens with a pointer. axe: 0 serious issues after raising the quote's unlit words to 0.5 opacity on yellow; one moderate heading-order note from lazily revealed section titles. Fixed a non-rectangular grid-areas bug in the bento and re-sized the footer wordmark for the new font.

## 2026-11-30: v5, clean and photo-led

Built around what the client liked in v4's portfolio rows. Checked home at 1440 (every screen) and 390, services at 1440. axe: no serious issues on home, services, projects or about (one moderate heading-order note from a lazily revealed section title). Hero kicker changed to two tags after its plain text failed contrast over the bright sky.

## 2026-12-02: v5.1, readable hero and more scroll motion

Client: hero text not readable; wants more zoom, scroll motion and parallax. Hero now has a dark left gradient and text shadow behind the white text, and its layers move at different speeds on scroll (video sinks, headline rises, project cards lift at staggered speeds). New pinned zoom section: a small photo grows to full screen while "8,000+ buildings / priced since 1979" splits apart (the text inverts over the photo). New hooks in motion.ts: `data-reveal-img` (photo wipes up and settles from a zoom) and `data-scale-in` (blocks grow from a smaller card as they enter). Services columns drift at different speeds; markets grid, record table and closing photo scale in; quote photo reveals and drifts.
**Checked:** home at 1440 and 390, no horizontal overflow, axe: no serious or critical issues.

## 2026-12-02: project rows pinned, markets parallax

Client: the project rows couldn't be scrolled to see every project, and the markets grid's parallax was too weak. The rows now pin on wide screens and the page scroll carries both rows all the way across in opposite directions, with photos drifting inside their frames and a yellow progress bar; on phones and short screens the rows scroll sideways natively. The markets grid now moves its three columns at clearly different speeds (−90/+120/−40 px), each photo zooms out and drifts sideways inside its frame (sideways so the burned-in sector labels stay hidden), and the yellow tags pop in. Checked at 1440×900 through the whole pin.

## 2026-12-02: phone fixes for project rows and markets grid

Client screenshot showed market tiles overlapping on a phone: the column offsets were still applied in the one-column layout. Column offsets now run only above 900px; phones keep the in-frame zoom and drift. The project rows now pin on phones too (any screen at least 560px tall) with smaller cards, so vertical scrolling carries every project across; photos are clipped to their rounded frames with `clip-path` so the drift never shows past the corners. Checked at 390×844 with touch emulation.
