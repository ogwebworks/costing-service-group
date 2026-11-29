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
- Review with real photos (run `scripts/fetch-assets.sh`, then `npm run dev`).
- axe / Lighthouse runs, keyboard pass on the record stepper and sector rail.
- Services, Projects, About, Contact pages (nav links currently 404).
