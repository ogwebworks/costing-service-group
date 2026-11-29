# Costing Services Group: website redesign concept

A ground-up redesign of [costingservicesgroup.com](https://costingservicesgroup.com) for **Costing Services Group, Inc.**, Atlanta construction cost estimators since 1979. It keeps the firm's real photography and facts and replaces the 2017 WordPress template with a bespoke design built around CSG's strongest proof: **their estimates against the bids that came back** (0.1%–2.0% variance on eight published projects).

> **Status: concept / pitch.** Not affiliated with or approved by CSG yet. Images, video and copy belong to CSG. Kept `noindex`; don't publish under a domain that could pass as theirs.

## What's here
| Path | What it is |
|---|---|
| `docs/BUILD_PROMPT.md` | The full build brief: concept, tokens, layouts, page specs, tech spec, process |
| `docs/content/site-copy.md` | All facts, services, projects and quotes captured from the live site |
| `src/data/variances.json` | The estimate-vs-bid ledger (verified) |
| `public/media/` | All 64 original images, videos and the brochure from the live site (44 MB) |
| `assets/manifest.json` | Where each file came from, its size, dimensions and alt text, plus broken links on the live site |
| `src/data/projects.json` | All 27 portfolio projects with their published details |
| `scripts/fetch-assets.mjs` | Re-downloads any manifest file missing from `public/media/` (runs before every build) |
| `wrangler.jsonc` | Cloudflare Workers deploy config (static assets from `dist/`) |
| `CLAUDE.md` | Instructions for AI coding agents working on the repo |
| `.claude/skills/` | Project skills: `frontend-design`, `csg-design-system`, `site-qa` |

## Getting started
```bash
git clone https://github.com/ogwebworks/costing-service-group
cd costing-service-group
npm install
npm run dev                           # http://localhost:4321
npm run build                         # static site in dist/
```

Deploys go to Cloudflare Workers from `main` (Workers Builds runs `npx wrangler deploy`, which runs `npm run build` first).
Then open the repo in Claude Code and say: *"Read CLAUDE.md and docs/BUILD_PROMPT.md, then build the site."*
