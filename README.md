# semantic-signal-site

The static site for **Semantic Signal**, deployed at <https://qrak.org> (and served from the
Cloudflare Pages project `semantic-signal-landing` at `semantic-signal-landing.pages.dev`).

Astro + Tailwind, no server-side code: pages are pre-rendered HTML, and the only generated file
is `dist/llms-full.txt` (a plain-text dump of every page for LLM tools, built from the HTML).

## What is here

| path | contents |
|---|---|
| `src/pages/` | one Astro page per URL: home, story, results, articles, about, contact, legal |
| `src/pages/articles/` | long-form pieces; each one cites the repository path behind its numbers |
| `src/layouts/` | `Layout.astro` (shell, nav, meta) and `ArticleLayout.astro` (article typography) |
| `src/styles/global.css` | design tokens and base styles |
| `public/` | static files served as-is: `robots.txt`, `sitemap.xml`, `llms.txt`, `project.json`, icons, `ads.txt` |
| `scripts/build-llms-full.mjs` | generates `dist/llms-full.txt` from the built pages |
| `scripts/og-image.html` | source of the social card; render it at 1200×630 into `public/og-image.png` |

## The system this site describes

- Engine, dashboard and indicators: <https://github.com/qrak/LLM_trader>
- Live dashboard: <https://semanticsignal.qrak.org>

The site is a separate repository on purpose: the dashboard (FastAPI, WebSocket, runtime state)
and this site (static HTML) have different release rhythms and different build outputs.

## Build

Requires Node.js 22+.

```bash
npm ci
npm run build        # claims gate + astro build + dist/llms-full.txt + built-page gate
npm run test:gate    # run after build; exercises a rounded return in a copy of dist
npm run dev          # local dev server
npm run preview      # preview the production build
```

`scripts/check-claims.mjs` runs twice. Before the build it checks that the two copies of
`claims.json` are byte-identical, compares the ledger and project counts and flags known stale literals.
After the build (`--built`) it checks the visible main content for both returns on Home, Results and Articles.

## Deploy

Cloudflare Pages, direct-upload project — a push does **not** deploy it.

```bash
npm run build
npx wrangler pages deploy dist --project-name semantic-signal-landing --branch main
```

Keep `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` in the environment or use `wrangler login`.
HTML responses are cached on the edge; after a deploy, purge the changed URLs in the
Cloudflare dashboard (or via the API) before assuming a page is stale.

## Numbers on this site

Every figure in an article or on the results page is meant to be reproducible from the
`qrak/LLM_trader` repository: test counts come from a real `pytest` run, ledger figures from
`python scripts/results_report.py`. When a number changes, the page changes with it — including
the caveats around it (sample size, fees not modelled, paper trading only).

Machine-readable versions of the same facts: `public/project.json` and `public/llms.txt`.

### Refreshing them

1. In a clean checkout of `qrak/LLM_trader`, print the frozen ledger with an explicit snapshot date
   (the date of the `results/<date>` directory, not today) and write it next to a copy of the
   current `claims.json`:

   ```bash
   cp claims.json /tmp/claims.json
   python scripts/claims_report.py --data-dir results/2026-12-08 --skip-tests --benchmark \
     --snapshot-at 2026-12-08 --claims /tmp/claims.json --numbers /tmp/numbers.md
   python scripts/results_report.py --data-dir results/2026-12-08 --json /tmp/ledger.json
   python -c "import json,pathlib; p=pathlib.Path('/tmp/ledger.json'); d=json.loads(p.read_text()); d['snapshot_at']='2026-12-08'; p.write_text(json.dumps(d, indent=2)+'\n')"
   ```

   The last command corrects the report generator's UTC date to the actual directory date. Use the same date throughout.
   `--skip-tests` keeps the test counts already in the previous claims file; re-collect them only if
   the suite was actually re-run.
2. Copy `/tmp/claims.json` over both `public/claims.json` and `src/data/claims.json`, and
   `/tmp/ledger.json` over `src/data/ledger.json`. The site copy keeps `winners`, `losers` and the
   per-trade rows; `check-claims.mjs` refuses a copy that disagrees with the claims on any shared
   field, or a `snapshot_at` earlier than the window end.
3. Update `public/project.json` (`commits`, `tests`, `generated`) and the `lastmod` dates for pages
   whose text changed.
4. `npm run build`, then look at the pages before deploying.

## License

MIT — see [LICENSE.md](LICENSE.md).
