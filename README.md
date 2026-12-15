# semantic-signal-site

The static bilingual site for **Semantic Signal**, deployed at <https://qrak.org> (and served from the
Cloudflare Pages project `semantic-signal-landing` at `semantic-signal-landing.pages.dev`). English lives at
the root; Polish lives under `/pl/` with the same slugs.

Astro + Tailwind, no server-side code: pages are pre-rendered HTML, and the only generated file
besides the pages is the machine-readable set: `sitemap.xml`, `llms.txt` for both languages and one
`llms-full.txt` per language (plain-text dumps of every page for LLM tools).

## What is here

| path | contents |
|---|---|
| `src/pages/` | English Astro pages: home, story, results, articles, about, contact, legal, 404 |
| `src/pages/pl/` | Polish counterparts under `/pl/`; Polish is edited first, then mirrored in English |
| `src/pages/articles/`, `src/pages/pl/articles/` | long-form pieces; each one cites the repository path behind its numbers |
| `src/layouts/` | `Layout.astro` (shell, nav, meta) and `ArticleLayout.astro` (article typography) |
| `src/i18n.mjs` | language routing, shared interface strings and number/date formatters |
| `src/data/site-pages.mjs` | one page registry for sitemap, `llms.txt`, `llms-full.txt` and the bilingual tests |
| `src/data/llms-copy.mjs` | prose header and key facts for the two `llms.txt` indexes |
| `src/styles/global.css` | design tokens and base styles |
| `public/` | static files served as-is: `robots.txt`, `_redirects`, `project.json`, icons, `ads.txt`, English social card |
| `scripts/build-llms-full.mjs` | generates `dist/llms-full.txt` and `dist/pl/llms-full.txt` from the built pages |
| `scripts/site.test.mjs` | checks built page pairs, language metadata, switcher, links/fragments, sitemap, indexes and redirects |
| `scripts/og-image.html`, `scripts/og-image-pl.html` | sources of the English and Polish social cards; render each at 1200×630 into `public/og-image.png` and `public/og-image-pl.png` |

## The system this site describes

- Engine, dashboard and indicators: <https://github.com/qrak/LLM_trader>
- Live dashboard: <https://semanticsignal.qrak.org>

The site is a separate repository on purpose: the dashboard (FastAPI, WebSocket, runtime state)
and this site (static HTML) have different release rhythms and different build outputs.

## Build

Requires Node.js 22+.

```bash
npm ci
npm run build        # claims gate + astro build + both llms-full.txt + built-page gate + bilingual site test
npm run test:gate    # run after build; claims fixtures + bilingual site checks
npm run dev          # local dev server
npm run preview      # preview the production build
```

`scripts/check-claims.mjs` runs twice. Before the build it checks that the two copies of
`claims.json` are byte-identical, compares the ledger and project counts and flags known stale literals.
After the build (`--built`) it checks the visible main content for both returns on Home, Results and Articles
in both languages (Polish uses decimal commas and non-breaking spaces; both formats come from `src/i18n.mjs`).
`scripts/site.test.mjs` then checks that every registered page exists in both languages with matching
canonical and alternate links, a working language switcher, localised chrome, resolving internal links and
fragments, and that the sitemap, both `llms.txt`, both `llms-full.txt`, redirects and social cards are present.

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

Machine-readable versions of the same facts: `public/project.json`, generated `/llms.txt` and `/pl/llms.txt`.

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
3. Update `public/project.json` (`commits`, `tests`, `generated`) and `LASTMOD` in `src/data/site-pages.mjs`
   when page text changed; the sitemap is generated from that registry for both languages.
4. `npm run build`, then look at the pages before deploying.

## License

MIT — see [LICENSE.md](LICENSE.md).
