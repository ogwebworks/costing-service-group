---
name: site-qa
description: Visual, accessibility, performance and content QA for the CSG site. Use after building or changing any page, and before every commit that touches UI. Covers screenshots at 390/768/1440, keyboard and contrast checks, Lighthouse, fact-checking against docs/content, and writing results to docs/QA.md.
---

# Site QA for the CSG redesign

Run this after each page is built and before declaring anything done. Record results in `docs/QA.md` (date, page, findings, fixes).

## 1. Look at it (the most important step)
1. `npm run build && npm run preview`
2. Screenshot every page at **390×844, 768×1024 and 1440×900** (Playwright: `npx playwright screenshot --viewport-size=1440,900 http://localhost:4321/ docs/shots/home-1440.png`, or a small script looping over pages).
3. Open each screenshot and critique it against `docs/BUILD_PROMPT.md` §1–4 and the `csg-design-system` "Never" list:
   - Is the annotated-photo / redline device clearly the one memorable thing? Is anything else competing with it?
   - Does any section read like a template (card grid, centered slogan, eyebrow label, counters)?
   - Is the type hierarchy obvious at a glance? Do numbers line up in columns?
   - Remove one accessory per page (Chanel's rule).
4. Fix, re-screenshot, and compare before/after.

## 2. Accessibility
- Tab through every page: there is a visible focus ring everywhere, the order is logical, the skip link works, and there are no keyboard traps in the sector drawer or filters.
- Contrast: check every text/background pair (WebAIM checker or `npx @axe-core/cli`). `--redline` text only at ≥ 24px or bold ≥ 18.66px.
- `npx @axe-core/cli http://localhost:4321/<page>`: zero serious/critical issues.
- The ledger is a `<table>` with a `<caption>` and `scope` on headers. Images have descriptive alt text; decorative SVG annotations get `aria-hidden="true"` with the measure repeated in text nearby.
- Turn on `prefers-reduced-motion` in DevTools: the hero shows its final state with no drawing.

## 3. Performance
- `npx lighthouse http://localhost:4321/ --preset=desktop` and a mobile run: every category ≥ 95.
- Hero LCP image served as AVIF/WebP with `fetchpriority="high"`. Video ≤ 4MB and skipped on `Save-Data`/reduced motion.
- No layout shift from fonts or images (CLS < 0.05). JS on Home < 15KB.

## 4. Content and facts
- Every number on the site matches `docs/content/site-copy.md` / `src/data/*.json`. Years in business are computed from 1979.
- No invented clients, awards or quotes. Quotes are word-for-word with the speaker's name, title and firm.
- Grady photo credited to Erik Meadows Photography.
- `<meta name="robots" content="noindex">` is present until CSG approves.
- Unique `<title>` and meta description per page; JSON-LD validates (https://validator.schema.org).

## 5. Responsive edge cases
- 320px wide: nothing overflows horizontally (check `document.documentElement.scrollWidth`).
- Long project names wrap cleanly inside title blocks.
- The ledger on mobile becomes stacked rows and still reads estimate → bid → variance.
