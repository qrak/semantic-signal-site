import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { formatInt, signedPct } from '../src/i18n.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const rootFlag = process.argv.indexOf('--root');
const root = rootFlag > 0 ? process.argv[rootFlag + 1] : join(here, '..');
const built = process.argv.includes('--built');

const problems = [];

function read(relative) {
	return readFileSync(join(root, relative), 'utf8');
}

function readJson(relative) {
	return JSON.parse(read(relative));
}

const hash = (relative) => createHash('sha256').update(readFileSync(join(root, relative))).digest('hex');

const claims = readJson('public/claims.json');
const ledger = readJson('src/data/ledger.json');
const project = readJson('public/project.json');
const collected = claims.tests?.collected;
const commits = claims.repo?.commits;
const formattedCollected = collected?.toLocaleString('en-US');
const formattedCollectedPl = formatInt(collected, 'pl');

if (hash('public/claims.json') !== hash('src/data/claims.json')) {
	problems.push('src/data/claims.json is not public/claims.json — copy it again');
}

if (project.project?.tests?.collected !== collected) {
	problems.push(`project.json: tests.collected ${project.project?.tests?.collected} != claims ${collected}`);
}
if ((project.project?.tests?.passing ?? 0) + (project.project?.tests?.skipped ?? 0) !== collected) {
	problems.push(
		`project.json: tests.passing ${project.project?.tests?.passing} + skipped ${project.project?.tests?.skipped} != claims ${collected}`,
	);
}
if (project.project?.commits !== commits) {
	problems.push(`project.json: commits ${project.project?.commits} != claims ${commits}`);
}

// The site's ledger copy must repeat the published ledger, field by field, and date itself
// to the snapshot it was printed from — the frozen results/<date> directory, not today.
if (!claims.ledger?.available || !ledger.available) problems.push('Missing published ledger');
const claimedLedger = claims.ledger ?? {};
const differing = Object.keys(claimedLedger).filter(
	(key) => JSON.stringify(ledger[key]) !== JSON.stringify(claimedLedger[key]),
);
if (differing.length > 0) {
	problems.push(`ledger.json disagrees with claims.json on: ${differing.join(', ')}`);
}
if (!(ledger.snapshot_at >= ledger.window_end)) {
	problems.push(`ledger.json: snapshot_at ${ledger.snapshot_at} is before the window end ${ledger.window_end}`);
}
if (ledger.winners + ledger.losers !== ledger.counted_trades) {
	problems.push(`ledger.json: winners ${ledger.winners} + losers ${ledger.losers} != counted ${ledger.counted_trades}`);
}

// The pages that state today's result must not type it: history pages may quote older,
// clearly labelled snapshots, but the live figures come from ledger.json and claims.json.
const CURRENT_COUNT_PAGES = [
	'src/pages/index.astro',
	'src/pages/about.astro',
	'src/pages/articles.astro',
	'src/pages/pl/index.astro',
	'src/pages/pl/about.astro',
	'src/pages/pl/articles.astro',
];
const banned = new Set((claims.superseded ?? []).map((entry) => Number(entry.value).toFixed(2)));
function astroPages(dir, prefix) {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const relative = `${prefix}/${entry.name}`;
		if (entry.isDirectory()) return astroPages(join(dir, entry.name), relative);
		return entry.name.endsWith('.astro') ? [relative] : [];
	});
}
const pages = astroPages(join(root, 'src/pages'), 'src/pages');

const CLAIMS_IMPORT = /import claims from '[^']*\/data\/claims\.json'/;
for (const page of [
	'src/pages/index.astro',
	'src/pages/story.astro',
	'src/pages/about.astro',
	'src/pages/pl/index.astro',
	'src/pages/pl/story.astro',
	'src/pages/pl/about.astro',
]) {
	if (!CLAIMS_IMPORT.test(read(page))) {
		problems.push(`${page}: the test count must come from claims.json, not from the page`);
	}
}

for (const page of pages) {
	const body = read(page);
	const hardcoded = body.match(/TESTS_TOTAL\s*=\s*'[\d,]+'/);
	if (hardcoded) {
		problems.push(`${page}: ${hardcoded[0]} is a hardcoded count, import claims.json instead`);
	}
	if (!CURRENT_COUNT_PAGES.includes(page) && !page.endsWith('/results.astro')) continue;
	for (const match of body.matchAll(/(\d+\.\d{2})%/g)) {
		if (banned.has(match[1])) {
			problems.push(`${page}: ${match[0]} is a superseded figure — render it from the data files`);
		}
	}
	for (const match of body.matchAll(/\b(\d{1,3},\d{3})\s+collected/g)) {
		if (match[1] !== formattedCollected) {
			problems.push(`${page}: "${match[0]}" is not the current collected count (${formattedCollected})`);
		}
	}
	for (const match of body.matchAll(/(\d+),(\d{2})\s*(?:%|&nbsp;|\u00a0)/g)) {
		const value = `${match[1]}.${match[2]}`;
		if (banned.has(value)) {
			problems.push(`${page}: ${match[0].trim()} is a superseded figure — render it from the data files`);
		}
	}
}

// After the build, the rendered HTML is what visitors and crawlers see.
if (built) {
	const targets = [
		['dist/index.html', 'en', true],
		['dist/about/index.html', 'en', true],
		['dist/results/index.html', 'en', false],
		['dist/articles/index.html', 'en', false],
		['dist/pl/index.html', 'pl', true],
		['dist/pl/about/index.html', 'pl', true],
		['dist/pl/results/index.html', 'pl', false],
		['dist/pl/articles/index.html', 'pl', false],
	];
	for (const [relative, lang, showsTests] of targets) {
		const file = join(root, relative);
		if (!existsSync(file)) {
			problems.push(`${relative}: missing after the build`);
			continue;
		}
		const html = readFileSync(file, 'utf8');
		const body = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
		if (html.includes('{CLAIMS_TESTS}')) problems.push(`${relative}: unresolved test placeholder`);
		const expectedCollected = lang === 'pl' ? formattedCollectedPl : formattedCollected;
		if (showsTests && !body.includes(expectedCollected)) {
			problems.push(`${relative}: missing test count`);
		}
		if (lang === 'en' && relative !== 'dist/results/index.html') {
			for (const match of body.matchAll(/(\d{1,3},\d{3})\s+collected/g)) {
				if (match[1] !== formattedCollected) {
					problems.push(`${relative}: rendered "${match[0]}" instead of ${formattedCollected}`);
				}
			}
		}
		if (relative === 'dist/about/index.html' || relative === 'dist/pl/about/index.html') continue;
		for (const value of [ledger.return_pct, ledger.benchmark_pct]) {
			const expected = lang === 'pl'
				? signedPct(value, 'pl')
				: `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(2)}%`;
			if (!body.includes(expected)) problems.push(`${relative}: no rendered return of ${expected}`);
		}
	}
}

if (problems.length > 0) {
	console.error(`${problems.length} claims problem(s):`);
	for (const problem of problems) {
		console.error(`  - ${problem}`);
	}
	process.exit(1);
}

console.log(
	`claims consistent: ${formattedCollected} tests (${formattedCollectedPl} PL), ${commits} commits, ${ledger.counted_trades} counted trades, ${ledger.return_pct}%${built ? ' (built pages checked, EN + PL)' : ''}`,
);
