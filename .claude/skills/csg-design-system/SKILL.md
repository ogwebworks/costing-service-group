---
name: csg-design-system
description: The "Redline" design system for the Costing Services Group site. Covers tokens, type, the signature DimensionLine / Redline / TitleBlock / Record components, the v2 motion system and its data-* hooks, and the banned template patterns. Use before writing or changing any page, component or style in this repo.
---

# CSG "Redline" design system (v2, motion)

The full brief lives in `docs/BUILD_PROMPT.md` (§2 Motion and §8 describe v2). This skill is the working summary to keep open while coding. If the two ever disagree, the brief wins. Update this file whenever the brief changes.

## Idea in one line
An estimator's drawing set that comes alive as you scroll: Atlanta as a live line drawing that a red scan line turns back into the city, CSG's photos **measured with dimension strings**, a **red pencil** circling the variance, and facts in **drawing title blocks**.

v1 was deliberately still and the client rejected it ("no motion, no scroll effects, no zoom"). v2 keeps the same vocabulary and adds a motion layer. Every effect must come from the estimator's world (drawing, scanning, measuring, marking up), not from a template.

## Tokens (`src/styles/tokens.css`), v3 light editorial
```css
--paper/--vellum:#F4F2EE; --sheet:#FBFAF7;   /* page, raised paper */
--graphite:#111111; --ink:#0B0B0A;           /* type; footer + intro background */
--accent/--csg-slate/--redline:#1F4FFF;      /* the one colour: links, focus, scan, variance, pencil */
--csg-slate-light/--redline-on-dark:#8EA4FF; /* accent on black */
--linework:#B4AFA6; --linework-soft:#DEDAD2; --ink-2:#5C5952; --on-dark-2:#A9A59C
```
`.paper` turns a section that was written for dark surfaces into a light one by swapping those variables.
Type: Instrument Sans variable only (width 75–100, weight 400–700). `.display`/`.heading` weight 560, tracking −0.055/−0.035em. `--wdth` animations clamp to 75–100. Buttons and filters are pills.

## Signature components
| Component | Rules |
|---|---|
| `DimensionLine` | Tick-ended line with a knocked-out label that states a real measure (SF, $, %, years, projects). Draws on entry inside `[data-draw]` or `.drawable` (+ `.is-drawn`). Never decorative. |
| `Redline` | Hand-drawn SVG ellipse/underline; stroke 2.25–3px, round caps. Only around a variance or a result. One per viewport. |
| `TitleBlock` | Boxed key/value grid like a sheet's title block. Project facts, report facts. |
| `home/Record` | Estimate vs bid. `variant="story"` pins and steps through the 8 rows (odometers + signed dot plot); `variant="cards"` is the card grid. The table is always one click away. |
| `PageHead` | Inner-page opening: one-word stretch title, lede, dimension string with the page's measure. |

## Motion hooks (`src/scripts/motion.ts`)
`data-reveal="lines|stretch"` (+ `data-reveal-on="intro"`), `data-fade`, `data-zoom="1.25"`, `data-open`, `data-speed`, `data-draw`, `data-count` + `data-suffix`, `data-magnetic`, `data-cursor="Label"`, `data-header-theme="dark"`.
Section scripts import `{ gsap, ScrollTrigger, reduce, ready, PIN_QUERY }` from `motion.ts`, create their triggers in `ready.then()`, and pin only under `PIN_QUERY` via `gsap.matchMedia()`.

## Rules for motion
- Tie each effect to the subject (draw, scan, measure, mark up). A new effect that would fit any website needs a reason.
- Reduced motion: final state, nothing moves, all content visible.
- Auto-moving content longer than 5 s can be paused (the hero video has a button; the marquee moves only with scroll).
- Text dimmed by an effect still meets 3:1 (large) / 4.5:1 (body).
- Pinned/horizontal sections must stay keyboard-reachable (the reel scrolls a focused card into view).
- Don't animate CSS `transform` with both GSAP and CSS transitions on the same element; GSAP owns transforms.

## Never (template tells)
- ALL CAPS labels, eyebrow labels above headings, one accented word in a headline
- `→` appended to links, `A · B · C` meta strings, monospace data labels
- Rounded "card" grids with soft shadows, gradient washes
- Warm cream + terracotta, black + acid green, hard hats or caution tape as decoration
- Unattributed superlatives ("the most accurate"); invented facts, quotes or figures
- Showing a figure CSG's site duplicates across projects (`flags` in projects.json) as if it were confirmed
