# Costing Services Group: website redesign concept

A ground-up redesign of [costingservicesgroup.com](https://costingservicesgroup.com) for **Costing Services Group, Inc.**, Atlanta construction cost estimators since 1979. It keeps the firm's real photography and facts and replaces the 2017 WordPress template with a bespoke design built around CSG's strongest proof: **their estimates against the bids that came back** (0.1%–2.0% variance on eight published projects).

> **Status: concept / pitch.** Not affiliated with or approved by CSG yet. Images, video and copy belong to CSG. Kept `noindex`; don't publish under a domain that could pass as theirs.

## What's here
| Path | What it is |
|---|---|
| `docs/BUILD_PROMPT.md` | The full build brief: concept, tokens, layouts, page specs, tech spec, process |
| `docs/content/site-copy.md` | All facts, services, projects and quotes captured from the live site |
| `src/data/variances.json` | The estimate-vs-bid ledger (verified) |
| `assets/manifest.csv` | 50+ images and videos with source URLs |
| `scripts/fetch-assets.sh` | Downloads the assets (full-size originals where available) |
| `scripts/scrape-projects.mjs` | Pulls every project's details into `src/data/projects.json` |
| `CLAUDE.md` | Instructions for AI coding agents working on the repo |
| `.claude/skills/` | Project skills: `frontend-design`, `csg-design-system`, `site-qa` |

## Getting started
```bash
git clone https://github.com/ogwebworks/costing-service-group
cd costing-service-group
bash scripts/fetch-assets.sh          # images + hero video into assets/source/
node scripts/scrape-projects.mjs      # project details into src/data/projects.json
```
Then open the repo in Claude Code and say: *"Read CLAUDE.md and docs/BUILD_PROMPT.md, then build the site."*
