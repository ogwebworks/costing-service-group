# CLAUDE.md: Costing Services Group website redesign

A concept redesign of costingservicesgroup.com (Costing Services Group, Inc., Atlanta construction cost estimators since 1979). It reuses their real photos, video, logo and facts with an entirely new design.

## Read first
1. `docs/BUILD_PROMPT.md`: the full brief, design plan, page specs and tech spec. **Source of truth.**
2. `docs/content/site-copy.md`: every fact and quote from the live site. Don't invent facts.
3. `assets/manifest.json`: all 64 images, videos and the brochure from the live site, with source URL, size, pixel dimensions and CSG's alt text, plus the references that are broken on the live site.
4. `src/data/projects.json`: all 27 portfolio projects with location, client, category, type, size and estimated value. Entries with `flags` have figures that look copy-pasted on CSG's site; confirm with CSG before publishing them.

## Skills to load (in this order)
- `frontend-design` (vendored in `.claude/skills/frontend-design`, Apache-2.0): design thinking, planning and self-critique. Load it before any UI work.
- `csg-design-system` (`.claude/skills/csg-design-system`): tokens, signature components, banned patterns. Keep it open while coding.
- `site-qa` (`.claude/skills/site-qa`): run after every page and before every UI commit.
- If available in your environment, also use: `design:design-critique` (screen reviews), `design:accessibility-review` (WCAG 2.1 AA audit), `design:ux-copy` (buttons, form errors, empty states), and `dataviz` (the variance dot plot).

## Commands
- `npm run dev` / `npm run preview`: local development.
- `npm run build`: downloads any manifest file missing from `public/media/` (normally none, they're committed), then builds to `dist/`. `SKIP_ASSET_FETCH=1` skips the download step.
- `npm run fetch-assets`: just the download step (`--strict` to fail on errors).
- Deploy: Cloudflare Workers static assets, configured in `wrangler.jsonc` (`npx wrangler deploy`). The Worker name must stay `costing-service-group` to match the dashboard.

## Rules
- Stack: Astro (static) + TypeScript + plain CSS custom properties. No Tailwind, no UI kits, no jQuery, no slider libraries.
- One vocabulary: drawings, dimension strings, scans and the red pencil. v2 (Nov 2026) is a full motion build at the client's request: GSAP (ScrollTrigger, SplitText, Flip) + Lenis + one WebGL shader. Use the `data-*` hooks in `src/scripts/motion.ts`; every new effect must come from that vocabulary and respect reduced motion.
- `--redline` is only for pencil markup and variance figures.
- Keep `<meta name="robots" content="noindex">` until CSG approves the site. The photos, video and copy belong to CSG (the hero video is stock footage they licensed), so don't deploy to a public domain or present this as CSG's official site without their permission.
- Images live in `public/media/<group>/<file>` and are referenced with `media('<file>')` / `mediaEntry('<file>')` from `src/lib/media.ts`, which also gives width and height. Add new images to the manifest; never hot-link CSG's server.
- The 12 sector photos have their names burned into one edge. Keep the 2.3:1 crop anchored on the opposite edge (`keep` in `src/data/site.ts`).
- Commit in small steps with clear messages. Put QA results in `docs/QA.md`.
