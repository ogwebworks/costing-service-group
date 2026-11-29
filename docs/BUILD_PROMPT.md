# Build prompt: Costing Services Group, website redesign concept

Paste this whole file into a coding agent (Claude Code, Cursor, etc.) as the brief, or tell it: *"Read `docs/BUILD_PROMPT.md` and `CLAUDE.md`, then build the site."* Everything the agent needs is in this repo: the brief, the design system, the real copy (`docs/content/site-copy.md`) the asset list (`assets/manifest.json`) and the images themselves (`public/media/`).

---

## 0. What this project is

A complete redesign of **costingservicesgroup.com**, the website of **Costing Services Group, Inc. (CSG)**, an Atlanta construction cost estimating firm founded in 1979.

- **Keep:** the firm's real photography, video, logo, certifications and copy facts.
- **Replace:** everything about the design and layout. The current site is a 2017-era WordPress/Avada template: a loading spinner, a hamburger menu even on desktop, a skyline video with unreadable text over it, centered boxes, counters that animate from 0, and sliders. The new site must not resemble it, or any template.
- **Status:** a speculative concept to pitch to CSG. It is **not** an official CSG site until CSG approves it. Ship it with `<meta name="robots" content="noindex">`, and don't deploy it on a domain that could be mistaken for theirs.

### The client in one paragraph
CSG is a 100% woman-owned (WBENC-certified) firm that does **only** construction cost estimating. That covers conceptual budgets through construction-document estimates, value engineering, cost control, scheduling, change-order evaluation and expert witness work. Since 1979 it has worked on 8,000+ projects for 750+ clients across the US, the Caribbean, Europe, Africa and Asia, and has been part of 50 award-winning design teams. Its senior estimators are certified by ASPE (American Society of Professional Estimators), and it has a LEED Green Associate on staff. One office: 1270 W. Peachtree St NW, Suite 3, Atlanta.

### Audience
Architects, engineers, owners/developers, program managers and contractors, plus public-sector procurement officers (CSG holds WBE/DBE/LSBE/HUB certifications with 21 agencies). These are technical, skeptical buyers. They need to see proof of accuracy and know who to call.

### The site's one job
Make a project architect or owner believe **"their numbers will hold"**, then get them to call or send drawings.

### The single strongest asset (build the whole concept around it)
CSG publishes **its estimates next to the actual bids that came back**:

| Project | Location | CSG estimate | Bid | Variance |
|---|---|---|---|---|
| Fraternity House, Georgia Tech campus | Atlanta, GA | $842,384 | $838,000 | 0.5% |
| Clayton County Municipality | Clayton County, GA | $2,246,833 | $2,248,200 | 0.1% |
| Arts Theater | Savannah, GA | $2,170,000 | $2,180,000 | 0.5% |
| University Science & Technology Building, up-fits & renovations | Greenville, NC | $2,022,195 | $2,003,200 | 0.9% |
| University Recreation Center | Atlanta, GA | $23,456,666 | $23,398,006 | 0.3% |
| City of Charleston Municipalities | Charleston, SC | $799,126 | $804,888 | 0.7% |
| Juvenile Justice Center | Dade County, FL | $4,146,408 | $4,229,095 | 2.0% |
| Baptist Church | Decatur, GA | $9,698,000 | $9,550,000 | 1.5% |

Today that table is buried halfway down the Services page. In the new site it is **the hero, the thesis and the visual system**.

Do not overstate it. All eight variances fall between 0.1% and 2.0%. Never claim "always within 1%". Say exactly what the data shows, and compute any summary figures (median, range) from the table above in code.

---

## 1. Concept: "The Redline"

An estimator's world is drawing sets, quantity takeoffs, dimension strings, title blocks and a red pencil. The site borrows that working vocabulary, not "construction" clichés (no hard hats, no caution tape, no blueprint-blue grids).

**The one memorable thing:** CSG's real project photos are *annotated like a takeoff*. Thin dimension lines with tick-mark ends run across each photo, measuring the building ("200,000 SF", "$15.5M est."), and a hand-drawn red-pencil ellipse circles the variance figure. Everything else on the page stays quiet and disciplined so that this device carries the personality.

v2 adds a motion layer on top of this device (§2 Motion, §8): the same vocabulary, now drawn, scanned and measured as you scroll.

Supporting device: the **drawing title block**, the boxed table in the bottom-right corner of every architectural sheet (Project / Client / Location / Sheet). It is used wherever we present structured facts: project cards, the footer and the stats band. This is structure that carries real information, not decoration.

---

## 2. Design tokens

### Color: 6 named values

| Token | Hex | Role |
|---|---|---|
| `--vellum` | `#E9EDEA` | Page background. Cool, slightly green-grey drafting-film tone, deliberately *not* warm cream |
| `--sheet` | `#F7F8F6` | Raised surfaces: title blocks, form, ledger |
| `--graphite` | `#1D262B` | Body text, primary buttons, dark sections |
| `--csg-slate` | `#3E5C8A` | CSG brand blue, sampled from their logo. Links, dimension lines on light backgrounds, focus rings |
| `--redline` | `#C23B2E` | **Reserved.** Only for red-pencil markup strokes and variance figures. Never a fill, a button or a background |
| `--linework` | `#8F9A9D` | Hairlines, grid ticks, secondary dimension strings, captions on dark |

Check contrast for every text pairing (WCAG AA minimum). `--redline` on `--vellum` is used for numbers set ≥ 24px or bold ≥ 18.66px. Verify it, and darken it to `#A8321F` if any smaller use fails.

### Type: one family, used across its width axis
- **Archivo** (variable, `wdth` 62–125, `wght` 100–900), self-hosted via `@fontsource-variable/archivo`. One family, with personality from the width axis:
  - **Display:** `wdth 125`, `wght 760`, tight tracking (-0.02em), line-height 0.95. Expanded letterforms read like the lettering on a drawing title block.
  - **Body:** `wdth 100`, `wght 400`, 18px / 1.55, max 68ch.
  - **Data and labels:** `wdth 75` (condensed), `wght 500`, sentence case, **always** `font-variant-numeric: tabular-nums lining-nums`. All money and percentages use tabular figures, so columns of numbers align like a cost report.
- **Red-pencil annotations** are SVG strokes (slightly irregular hand-drawn paths), never a script font.
- Type scale: a 1.333 ratio (perfect fourth) from 18px: 18 / 24 / 32 / 42.6 / 56.8 / 75.7 / 100.9. Set display sizes with `clamp()` so they scale down for mobile.
- **No ALL CAPS labels. No eyebrow labels above headings. No single highlighted word in a headline.**

### Spacing, shape, depth
- 8px base grid. Section rhythm: 128px desktop / 72px mobile.
- Corners: **0px** on photos and title blocks (drawings have square corners), 2px on inputs and buttons. No uniform "card" radius.
- No drop shadows. Depth comes from 1px `--linework` rules and the `--sheet` / `--vellum` tonal step.
- Layout grid: 12 columns, 1320px max, 24px gutters. Content is **left-aligned** throughout. Center alignment only appears inside dimension-line labels.

### Look (v5 "clean, photo-led", 30 Nov 2026: replaces v4)
Client rated v4 4/10 but liked the portfolio rows. Asked what worked: real photos everywhere, clean and simple, yellow tags on photos. Disliked: the bento/drawing opening, stacking service cards, the pinned estimate numbers, the colours and font.
- **Palette:** white `#FFFFFF`, soft grey `#F4F4F2`, near-black `#0F0F10`, secondary `#5F5F5C`; safety yellow `#FFC524` only for tags (`.tag`) and primary buttons.
- **Type:** Plus Jakarta Sans (variable), headlines 700, tight.
- **Home:** full-screen Atlanta video with a clean headline and three project cards with yellow value tags (the video eases into a rounded card on scroll) → services as a photo grid → the portfolio rows (kept from v4) → the record as a clean table with yellow difference tags → the 12 markets as photo tiles with yellow name tags → quote beside a photo → closing photo panel. Components in `src/components/v5/` (plus `v4/Rows.astro`).
- Inner pages open with a big title, a lede and a wide rounded photo.

### Look (v4 "materials", superseded by v5)
The client rejected v3 too ("change the whole thing… fresh, latest, 100% unique"). v4 is a new concept, not a restyle:
- **Palette from building materials:** concrete `#E6E3DC` page, white tiles `#FAF9F6`, charcoal `#16171A`, safety yellow `#FFC524` (backgrounds, marks, highlights; never small text on light). Secondary text `#57544D`.
- **Type:** Bricolage Grotesque (variable), headlines weight 680, tight.
- **Layout:** rounded tiles and panels (28px radius) on concrete; a floating pill header; the home opens on a bento grid.
- **Home:** bento (headline tile; a drawing of Atlanta where a lens under the pointer shows the real city, and scrolling turns the whole drawing into the city; 8,000+ yellow tile; years tile; mini record tile) → services as cards that stack while scrolling → the pinned estimate-vs-bid record in a white panel → two rows of projects drifting in opposite directions → markets on a charcoal panel with photos following the pointer → the quote on a yellow panel → a charcoal closing panel. Components live in `src/components/v4/`.

### Look (v3, 30 Nov 2026, superseded by v4)
The client rejected the dark, wide-type v2 look ("fonts and colors need urgent improvement") and chose a **light editorial** direction:
- Paper `#F4F2EE`, raised paper `#FBFAF7`, black `#111111`, secondary text `#5C5952`, hairlines `#DEDAD2`, one accent: electric blue `#1F4FFF` (links, focus, the scan line, variance figures, pencil marks). Black is kept for the footer and the photo-backed quote.
- One typeface: **Instrument Sans** (variable, width 75–100). Headlines weight 560, tight tracking (−0.055em), huge; body regular.
- Asymmetric 12-column layouts; the hero is a headline across the top with copy on the left and a framed window on the right that opens to full screen on scroll. Buttons and filters are pills.

### Motion (v2, 29 Nov 2026: this replaces the original restraint rules)
The first build followed a "one quiet animation" rule and the client rejected it as flat: *"no motion, no scroll effects, no zoom."* Version 2 is a full motion build, but every effect still comes from the estimator's world (drawings, scans, measurements, red pencil), so it reads as this firm and not as a template. See §8 for the system and the hooks.

- **Signature moment, the hero:** CSG's Atlanta footage is rendered through a WebGL edge filter as a live line drawing on a CAD grid. Scrolling runs a red scan line across it that turns the drawing back into the real city, while a dimension string under it measures the built part and counts up to 8,000+ projects.
- **Scroll storytelling:** the estimate-vs-bid record is pinned and steps through all eight projects with rolling figures and a dot plot that fills in; the four-step process is pinned with width-axis verbs and photo wipes; projects scroll sideways.
- **Supporting motion:** masked line reveals that also animate the font's width axis, photos that open from a small frame or settle from a zoom, scroll-linked marquee, counters on real figures, dimension strings that draw as they enter, magnetic buttons, a CAD crosshair cursor with page coordinates, a first-visit intro, page transitions.
- **Always:** `prefers-reduced-motion: reduce` gets the final state with nothing moving (the hero becomes a still half-drawing, half-photo frame). Anything that moves on its own for more than 5 seconds can be paused (the hero video has a pause button; the marquee only moves with scroll). Text that is dimmed as part of an effect still meets 3:1.

---

## 3. Layout concepts (ASCII wireframes)

### Home, desktop

```
┌──────────────────────────────────────────────────────────────────────────┐
│ [CSG logo]      Services  Projects  About  Contact      404.815.9555  [Send drawings]
├──────────────────────────────────────────────────────────────────────────┤
│ HERO: full-bleed aerial Atlanta video (muted, poster = still), graphite 55% scrim
│                                                                          │
│  Know what it will cost                       ┌── title block ─────────┐ │
│  before the bids come in.                     │ Clayton County Munic.  │ │
│                                               │ Estimate  $2,246,833   │ │
│  Construction cost estimates for              │ Bid       $2,248,200   │ │
│  owners and design teams since 1979.          │ Variance   (0.1%) ← red│ │
│                                               └────────────────────────┘ │
│  [Send us your drawings]  404.815.9555          |←— dimension line —→|   │
├──────────────────────────────────────────────────────────────────────────┤
│ THE LEDGER (on --sheet): 8 real rows, tabular figures                    │
│  Project ............ Location ....... Estimate ...... Bid ...... Var.   │
│  hover/focus row → its variance gets the red ellipse                     │
│  + small dot plot: estimate vs bid, |variance| axis 0–2%                 │
├──────────────────────────────────────────────────────────────────────────┤
│ TITLE-BLOCK STATS BAND (one boxed table, not 4 floating numbers)         │
│ ┌─────────────┬──────────────┬──────────────┬──────────────────────────┐ │
│ │ Founded 1979│ 8,000+ proj. │ 750+ clients │ 100% woman-owned (WBENC) │ │
│ └─────────────┴──────────────┴──────────────┴──────────────────────────┘ │
├──────────────────────────────────────────────────────────────────────────┤
│ HOW AN ESTIMATE GETS MADE (a real sequence, so numbering is allowed)     │
│ 1 Collaborate → 2 Utilize → 3 Provide → 4 Deliver, laid out as a         │
│ horizontal dimension string with the 4 steps as its segments            │
├──────────────────────────────────────────────────────────────────────────┤
│ PROJECTS: asymmetric "sheet set", NOT a uniform card grid                │
│ [ big annotated photo 7 cols ][ title block 5 cols ]                     │
│ [ 4 cols ][ 4 cols ][ 4 cols ] smaller sheets, each with title block     │
├──────────────────────────────────────────────────────────────────────────┤
│ SECTORS: 12 sector photos as a horizontal "flat file drawer" strip;      │
│ tabs along the top edge with sector names; keyboard-scrollable           │
├──────────────────────────────────────────────────────────────────────────┤
│ CLIENT VOICE: one quote, large: "The estimate came in at a 1%            │
│ difference…" (Chris Duncan, Clark Nexsen) with a red-pencil underline    │
├──────────────────────────────────────────────────────────────────────────┤
│ CTA on --graphite: "Send us your drawings" + phone + email + hours       │
├──────────────────────────────────────────────────────────────────────────┤
│ FOOTER = a full title block: address | phone | hours | ASPE/WBENC/LEED   │
└──────────────────────────────────────────────────────────────────────────┘
```

### Home, mobile (≤ 640px)
Hero video becomes the still poster (save data). Headline, then the title block stacked under it, then two full-width buttons (call, send drawings). The ledger becomes one stacked "row card" per project with the variance on the right. The stats title block becomes a 2×2 grid. The sector drawer scrolls horizontally with snap.

### Other pages
- **Services:** left column is a sticky table of contents (the 10 services, as a spec-book TOC). The right column holds the content. Each service gets a short definition, when to use it, and what the client receives. The ledger reappears here in compact form.
- **Projects (index):** filterable by sector and category (New Construction / Renovation / Master Plan…). Filtering is the one interactive moment, with a "Showing 12 of 25" result count. Each item is a photo + title block.
- **Project detail** (one page per project, generated from `src/data/projects.json`): a large annotated photo with dimension strings from that project's real data (size, value), the full title block (Location, Client, Category, Type, Size, Estimated construction value), and prev/next by sector.
- **About:** the story (1979, woman-owned, estimating-only), the certifications explained in plain language (what WBE/DBE/LSBE/HUB means for a procurement officer), and three client stories (Clark Nexsen, Glavé & Holmes, Paradigm) as long-form quotes, not a slider.
- **Contact / "Send us your drawings":** the form is laid out like a cost-request sheet. Fields: name, email, phone (optional), organization, project type (select), project phase (Conceptual / Schematic / Design development / Construction documents / Bidding / Under construction), approximate size in SF (optional), message, and a file-link field ("Link to drawings: Dropbox, Box, Drive"). Show office address, a map link, hours (Mon–Thu 8:00–6:00, Fri 8:00–noon) and phone. Wire to a form service (Formspree/Netlify Forms) behind a clearly marked `FORM_ENDPOINT` env var.

---

## 4. Review of the plan against generic defaults (already applied)

| First instinct | Why it's generic | What it became |
|---|---|---|
| Navy + bright orange "construction" accent | Every contractor template | CSG's own slate blue plus a red used *only* as estimator's pencil markup |
| Big stat counters (41 years, 100%, 8000+) animating from 0 | Exactly what the current site and every template does | v2: counters stay, but only on real figures, and each one is measured by a dimension string that draws as it counts |
| Hero = skyline video + centered slogan | That *is* the current site | Left-aligned claim + a live title block showing a real estimate against a real bid, video demoted to backdrop |
| Uniform 3-up rounded project cards with shadows | The SaaS card kit | Asymmetric sheet set, square corners, title blocks, dimension-line annotations |
| Testimonial slider | Template chrome | One quote, set large, with a red-pencil underline; the rest live on About |
| Warm cream background + serif display | Current AI-design cliché | Cool vellum + expanded grotesk from one variable family |

If you catch yourself adding an eyebrow label, a `→` on every link, middle-dot meta strings or a monospace data font, take it out. (v2 lifted the ban on scroll reveals, counters and parallax; see §2 Motion.)

---

## 5. Copy rules

- Use the facts in `docs/content/site-copy.md`. Don't invent clients, numbers, awards or people.
- **Fix the stale facts:** the current site says "41 years". Compute years in business from 1979 at build time.
- Write in plain, active, sentence-case language for a technical reader. Buttons say what happens: "Send us your drawings", "Call 404.815.9555", "See the project". Avoid hype ("best", "most accurate firm") unless it's attributed to a client quote.
- Suggested hero line (refine if you find better, but keep it this concrete): **"Know what it will cost before the bids come in."** Subline: "Construction cost estimates for owners and design teams, from first sketch to construction documents. Since 1979."
- Every photo needs real alt text describing the building. Credit the Grady Memorial Hospital photo to **Erik Meadows Photography**.

---

## 6. Technical spec

- **Stack:** [Astro](https://astro.build) 5 (static output), TypeScript, plain CSS with custom properties (one `tokens.css`, then component-scoped styles). **No Tailwind, no UI kit**: the point is a bespoke look.
- **Pages:** `/`, `/services/`, `/projects/`, `/projects/[slug]/`, `/about/`, `/contact/`, plus a styled 404.
- **Data:** `src/data/variances.json` (the ledger), `src/data/projects.json` (27 projects, captured from the live portfolio), `src/data/sectors.json`, `src/data/services.json`, `src/data/testimonials.json`.
- **Images:** the originals are committed in `public/media/` (see `assets/manifest.json` for sizes and dimensions). Serve web-sized AVIF/WebP derivatives (e.g. via `astro:assets` `<Picture>` or a sharp step), explicit width and height, `loading="lazy"` below the fold, and `fetchpriority="high"` on the hero poster. Hero video: keep it ≤ 4MB as WebM + MP4, `muted playsinline autoplay loop`, with a poster, and swap it for the poster under `prefers-reduced-motion` or `Save-Data`.
- **Components to build:** `DimensionLine.astro` (SVG: two ticks + line + centered label; props for from/to as % of container, orientation, color), `Redline.astro` (SVG hand-drawn ellipse or underline that wraps any inline content; 3 path variants so it never looks stamped), `TitleBlock.astro` (key/value table with square box rules), `Ledger.astro` (accessible `<table>` with caption; the row highlight follows `:hover` and `:focus-within`), `VarianceDotPlot.astro` (static SVG, labelled axes, generated from the JSON at build time), `SheetSet.astro`, `SectorDrawer.astro`.
- **Quality floor (non-negotiable):** Lighthouse ≥ 95 on Performance, Accessibility, Best Practices and SEO (mobile); visible focus rings (`--csg-slate`, 2px offset); fully keyboard-navigable nav, ledger, drawer and filters; semantic landmarks; skip link; the ledger is a real `<table>`; works at 320px wide; no layout shift from fonts (`font-display: swap` + `size-adjust` fallback); total JS on Home under 15KB (the hero sequence and filters only).
- **SEO (for the pitch, kept `noindex` until approved):** unique `<title>` and meta description per page (the current site's are weak, e.g. "Complete Construction Cost Management Svcs"), `LocalBusiness` + `ProfessionalService` JSON-LD with address, phone and hours, and Open Graph images.
- **Deploy:** GitHub Pages or Netlify preview from `main`, with a `README` section on how to run it.

---

## 7. Process the agent must follow

1. Read `CLAUDE.md`, then load the skills it lists (`frontend-design` first).
2. Check `public/media/` has every file in `assets/manifest.json` (`npm run fetch-assets -- --strict` re-downloads anything missing).
3. Build the token file and the four signature components (`DimensionLine`, `Redline`, `TitleBlock`, `Ledger`) **first**, on a `/lab` page, and screenshot them before building pages.
4. Build Home, take desktop (1440) and mobile (390) screenshots, and critique them against Sections 1–4 using the `site-qa` skill. Fix, then move on.
5. Build the remaining pages, then run the full `site-qa` checklist and write the results to `docs/QA.md`.
6. Before finishing, apply Chanel's rule: remove one accessory from every page.

---

## 8. Motion system (v2)

**Libraries:** GSAP 3 (ScrollTrigger, SplitText, Flip; all free in the npm package) and Lenis for smooth scrolling, synced through `gsap.ticker`. WebGL is plain (no three.js): one fragment shader in `src/scripts/hero-gl.ts`.

**Engine:** `src/scripts/motion.ts`, loaded once per page by `Base.astro`. Sections set up their own ScrollTriggers inside `ready.then(...)` (fonts loaded), top to bottom, so pin spacing is right; generic hooks and the header theme come after.

| Hook | Effect |
|---|---|
| `data-reveal="lines"` / `"stretch"` | Masked lines slide up; `stretch` also widens the width axis from 66 to 125. `data-reveal-on="intro"` waits for the intro. Split lazily as elements approach. |
| `data-fade` (+ `data-fade-delay`) | Fade and rise on entry |
| `data-zoom="1.25"` | The child image settles from that scale to 1 while scrolling |
| `data-open` | The frame opens from a small inset to full size |
| `data-speed="0.1"` | Parallax drift |
| `data-draw` / `.drawable` | Dimension strings draw on entry (or when a script adds `.is-drawn`) |
| `data-count` + `data-suffix` | Count-up of a real figure |
| `data-magnetic`, `data-cursor="Label"` | Button leans to the pointer; the cursor shows a label |
| `data-header-theme="dark"` | Header turns light over that section |

**Pinned sections** only pin when `PIN_QUERY` matches (`min-width: 768px` and `min-height: 560px`); below that they become plain lists, cards or swipeable rows.

**Hero fallbacks:** no WebGL → the plain video; software rendering (no GPU), phones, `Save-Data` → the still poster through the same filter; reduced motion → one still frame at 50%. The hero has its own pin spacer in the markup so ScrollTrigger never moves it in the DOM (keeps LCP stable).

**Budgets we hold:** about 70 KB of gzipped JS on the home page, Lighthouse desktop ≥ 95 and mobile ≥ 85 for performance (the motion costs a few points on throttled phones), 100 for accessibility, CLS 0.
