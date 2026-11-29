# CLAUDE.md: Costing Services Group website redesign

A concept redesign of costingservicesgroup.com (Costing Services Group, Inc., Atlanta construction cost estimators since 1979). It reuses their real photos, video, logo and facts with an entirely new design.

## Read first
1. `docs/BUILD_PROMPT.md`: the full brief, design plan, page specs and tech spec. **Source of truth.**
2. `docs/content/site-copy.md`: every fact and quote from the live site. Don't invent facts.
3. `assets/manifest.csv`: every image/video and where it comes from.

## Skills to load (in this order)
- `frontend-design` (vendored in `.claude/skills/frontend-design`, Apache-2.0): design thinking, planning and self-critique. Load it before any UI work.
- `csg-design-system` (`.claude/skills/csg-design-system`): tokens, signature components, banned patterns. Keep it open while coding.
- `site-qa` (`.claude/skills/site-qa`): run after every page and before every UI commit.
- If available in your environment, also use: `design:design-critique` (screen reviews), `design:accessibility-review` (WCAG 2.1 AA audit), `design:ux-copy` (buttons, form errors, empty states), and `dataviz` (the variance dot plot).

## Commands
- `bash scripts/fetch-assets.sh`: download all images/video into `assets/source/` (it's gitignored, so run it once per machine).
- `node scripts/scrape-projects.mjs`: build `src/data/projects.json` from the live portfolio pages.
- After the Astro scaffold exists: `npm run dev`, `npm run build`, `npm run preview`.

## Rules
- Stack: Astro (static) + TypeScript + plain CSS custom properties. No Tailwind, no UI kits, no jQuery, no slider libraries.
- One signature device (annotated photos + redline). Don't add competing effects.
- `--redline` is only for pencil markup and variance figures.
- Keep `<meta name="robots" content="noindex">` until CSG approves the site. The photos, video and copy belong to CSG (the hero video is stock footage they licensed), so don't deploy to a public domain or present this as CSG's official site without their permission.
- Commit in small steps with clear messages. Put QA results in `docs/QA.md`.
