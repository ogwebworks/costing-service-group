---
name: csg-design-system
description: The "Redline" design system for the Costing Services Group site. Covers tokens, type, the signature DimensionLine / Redline / TitleBlock / Ledger components, and the banned template patterns. Use before writing or changing any page, component or style in this repo.
---

# CSG "Redline" design system

The full brief lives in `docs/BUILD_PROMPT.md`. This skill is the working summary to keep open while coding. If the two ever disagree, the brief wins. Update this file whenever the brief changes.

## Idea in one line
An estimator's drawing set: CSG's real photos annotated with **dimension strings** and a **red-pencil ellipse** around the variance, with facts presented in **drawing title blocks**. Everything else stays quiet.

## Tokens (`src/styles/tokens.css`)
```css
:root {
  --vellum:   #E9EDEA; /* page */
  --sheet:    #F7F8F6; /* raised surfaces */
  --graphite: #1D262B; /* text, primary buttons, dark bands */
  --csg-slate:#3E5C8A; /* brand blue: links, dimension lines, focus */
  --redline:  #C23B2E; /* RESERVED: pencil markup + variance numbers only */
  --linework: #8F9A9D; /* hairlines, ticks, captions on dark */

  --font: "Archivo Variable", "Archivo", system-ui, sans-serif;
  --step-0: 1.125rem; --step-1: 1.5rem; --step-2: 2rem; --step-3: 2.666rem;
  --step-4: clamp(2.4rem, 4vw + 1rem, 3.55rem);
  --step-5: clamp(2.8rem, 6vw + 1rem, 4.73rem);
  --step-6: clamp(3.2rem, 8vw + 1rem, 6.3rem);
  --space: 8px; --section: clamp(72px, 10vw, 128px);
  --rule: 1px solid var(--linework);
}
.display { font-family: var(--font); font-variation-settings: "wdth" 125; font-weight: 760; letter-spacing: -0.02em; line-height: .95; }
.data    { font-variation-settings: "wdth" 75; font-weight: 500; font-variant-numeric: tabular-nums lining-nums; }
body     { font: 400 var(--step-0)/1.55 var(--font); color: var(--graphite); background: var(--vellum); }
p        { max-width: 68ch; }
```

## Signature components
| Component | What it renders | Rules |
|---|---|---|
| `DimensionLine` | SVG line with perpendicular tick ends, label centered on a small `--vellum` knock-out | 1px stroke; `--csg-slate` on light, `--linework` or white on photos; label uses `.data`; never decorative: the label must state a real measure (SF, $, acres, %) |
| `Redline` | Hand-drawn SVG ellipse/underline around inline content | 3 path variants, picked by index; stroke 2.25px `--redline`, `stroke-linecap: round`; one per viewport at most |
| `TitleBlock` | Boxed key/value grid like a drawing sheet's title block | Square corners, `--rule` borders, keys in `.data` at 75 width, values at 100 width; used for project facts, stats band, footer |
| `Ledger` | Real `<table>` of estimate vs bid | Right-aligned tabular numbers, a `<caption>`; the hovered/focused row gets a `Redline` around its variance |
| `VarianceDotPlot` | Static SVG: one dot per project on a 0–2% axis | Labelled axis, no gridline clutter, values from `src/data/variances.json` |

## Never (template tells)
- ALL CAPS labels, eyebrow labels above headings, one accented word in a headline
- `→` appended to links, `A · B · C` meta strings, monospace data labels
- Rounded "card" grids with soft shadows, gradient washes
- Count-up counters, sliders/carousels, fade-up-on-scroll per section, parallax
- Warm cream + terracotta, black + acid green, blueprint-blue grid paper, hard hats or caution tape
- Unattributed superlatives ("the most accurate"); invented facts

## Allowed motion
One hero sequence on load (dimension lines draw, then the red ellipse), plus responses to user actions. Respect `prefers-reduced-motion`.
