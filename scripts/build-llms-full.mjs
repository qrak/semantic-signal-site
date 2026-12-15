/**
 * Build llms-full.txt for both languages from the generated site.
 *
 * Why: LLM tools and crawlers get a single plain-text document containing every
 * page, instead of having to strip markup from HTML files. It is generated
 * from `dist/` during the build so it can never drift from what is deployed.
 *
 * Usage: node scripts/build-llms-full.mjs   (wired into `npm run build`)
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, pageUrl } from '../src/data/site-pages.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');

const ENTITIES = {
	'&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'",
	'&nbsp;': '\u00a0', '&mdash;': '—', '&ndash;': '–', '&hellip;': '…',
	'&times;': '×', '&minus;': '−', '&middot;': '·', '&middot': '·', '&#8203;': '',
};

function textOf(html) {
	return html
		.replace(/<script[\s\S]*?<\/script>/gi, '')
		.replace(/<style[\s\S]*?<\/style>/gi, '')
		.replace(/<svg[\s\S]*?<\/svg>/gi, '')
		.replace(/<\/(p|div|li|h[1-6]|tr|pre|section|article|dl|dt|dd)>/gi, '\n')
		.replace(/<br\s*\/?>/gi, '\n')
		.replace(/<li[^>]*>/gi, '  - ')
		.replace(/<[^>]+>/g, '')
		.replace(/&[a-z#0-9]+;/gi, (m) => (m in ENTITIES ? ENTITIES[m] : ' '))
		.split('\n')
		.map((line) => line.replace(/[ \t]+/g, ' ').trim())
		.filter((line, i, all) => line !== '' || all[i - 1] !== '')
		.join('\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

function contentOf(file) {
	const html = readFileSync(file, 'utf8');
	const main = html.match(/<main[\s\S]*?<\/main>/i);
	const body = main ? main[0] : html;
	return textOf(body);
}

function build(lang) {
	const out = lang === 'pl' ? join(dist, 'pl', 'llms-full.txt') : join(dist, 'llms-full.txt');
	const missing = [];
	const parts = [];
	for (const page of PAGES) {
		const file = join(dist, lang === 'pl' ? 'pl' : '', page.path, 'index.html');
		if (!existsSync(file)) {
			missing.push(file);
			continue;
		}
		const url = pageUrl(lang, page.path);
		parts.push(`\n\n${'='.repeat(78)}\n## ${page[lang].full}\nURL: ${url}\n${'='.repeat(78)}\n\n${contentOf(file)}\n`);
	}
	const header = lang === 'pl'
		? `# Semantic Signal (qrak.org) — pełny tekst strony po polsku

Źródło: https://qrak.org/pl/ | Wygenerowano ze zbudowanej wersji; każda strona
serwisu po polsku jako zwykły tekst, dla narzędzi LLM i indeksujących botów.

Karta faktów w JSON: https://qrak.org/project.json
Krótki indeks: https://qrak.org/pl/llms.txt
Kod źródłowy: https://github.com/qrak/LLM_trader

Status przy każdej stronie: wyłącznie handel symulowany (kapitał symulowany), wykonawca
w sieci testowej giełdy, rentowność nieudowodniona, a tekst nie jest poradą finansową.
`
		: `# Semantic Signal (qrak.org) — full site text

Source: https://qrak.org | Generated from the deployed build; every page of the
site as plain text, for LLM tools and crawlers.

Fact sheet in JSON: https://qrak.org/project.json
Short index: https://qrak.org/llms.txt
Source code: https://github.com/qrak/LLM_trader

Status carried with every page: paper trading only (simulated capital), executor
on an exchange testnet, profitability unproven, not financial advice.
`;
	mkdirSync(dirname(out), { recursive: true });
	writeFileSync(out, header + parts.join(''), 'utf8');
	const rel = relative(root, out).split(sep).join('/');
	const size = statSync(out).size;
	console.log(`[llms-full] ${rel} — ${parts.length} pages, ${(size / 1024).toFixed(1)} KB`);
	if (missing.length) {
		console.warn(`[llms-full] WARNING: pages listed but not built for ${lang}: ${missing.join(', ')}`);
	}
	return { lang, missing, parts: parts.length };
}

const results = ['en', 'pl'].map(build);
if (results.some((r) => r.missing.length > 0)) process.exitCode = 1;
