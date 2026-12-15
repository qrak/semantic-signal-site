// Negative tests for scripts/check-claims.mjs: each fixture breaks one rule of the data contract
// and the gate must refuse it. Run with `npm run test:gate`.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..');
const gate = join(here, 'check-claims.mjs');

function fixture(name, mutate) {
	const dir = mkdtempSync(join(tmpdir(), `claims-${name}-`));
	for (const file of ['public/claims.json', 'public/project.json', 'src/data/claims.json', 'src/data/ledger.json']) {
		cpSync(join(repo, file), join(dir, file), { preserveTimestamps: true });
	}
	cpSync(join(repo, 'src/pages'), join(dir, 'src/pages'), { recursive: true });
	mutate?.(dir);
	return dir;
}

function run(dir, built) {
	const result = spawnSync(process.execPath, [gate, '--root', dir, ...(built ? ['--built'] : [])], { encoding: 'utf8' });
	return { code: result.status, output: `${result.stdout}${result.stderr}` };
}

function editJson(dir, file, change) {
	const path = join(dir, file);
	const data = JSON.parse(readFileSync(path, 'utf8'));
	change(data);
	writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
}

const cases = [
	{
		name: 'clean',
		mutate: undefined,
		expect: (r) => r.code === 0,
		problem: 'a clean copy must pass',
	},
	{
		name: 'stale-ledger',
		mutate: (dir) => editJson(dir, 'src/data/ledger.json', (d) => { d.window_end = '2026-11-25'; }),
		problem: 'a ledger from an older window must fail (ledger disagrees on window_end)',
	},
	{
		name: 'older-snapshot-date',
		mutate: (dir) => {
			for (const file of ['public/claims.json', 'src/data/claims.json', 'src/data/ledger.json']) {
				editJson(dir, file, (d) => {
					if (file.includes('claims')) d.ledger.snapshot_at = '2026-09-01';
					else d.snapshot_at = '2026-09-01';
				});
			}
		},
		problem: 'a snapshot date before the window end must fail',
	},
	{
		name: 'divergent-copy',
		mutate: (dir) => editJson(dir, 'src/data/claims.json', (d) => { d.tests.collected += 1; }),
		problem: 'the two claims copies must match byte for byte',
	},
	{
		name: 'stale-project',
		mutate: (dir) => editJson(dir, 'public/project.json', (d) => { d.project.commits -= 1; }),
		problem: 'project.json must repeat the claims commit count',
	},
	{
		name: 'rounded-article',
		built: true,
		mutate: (dir) => {
			cpSync(join(repo, 'dist'), join(dir, 'dist'), { recursive: true });
			const page = join(dir, 'dist/articles/index.html');
			writeFileSync(page, readFileSync(page, 'utf8').replace(/([+−]\d+\.\d)\d%/g, '$1%'));
		},
		expect: (r) => r.code === 1 && r.output.includes('dist/articles/index.html: no rendered return'),
		problem: 'the article index must show both returns at full precision',
	},
	{
		name: 'typed-figure',
		mutate: (dir) => {
			writeFileSync(
				join(dir, 'src/pages/index.astro'),
				`${readFileSync(join(dir, 'src/pages/index.astro'), 'utf8')}\n<p>+0.71%</p>\n`,
			);
		},
		problem: 'a superseded return typed into a live page must fail',
	},
	{
		name: 'rounded-article-pl',
		built: true,
		mutate: (dir) => {
			cpSync(join(repo, 'dist'), join(dir, 'dist'), { recursive: true });
			const page = join(dir, 'dist/pl/articles/index.html');
			writeFileSync(page, readFileSync(page, 'utf8').replace(/([+−]\d+,\d)\d\u00a0%/g, '$1\u00a0%'));
		},
		expect: (r) => r.code === 1 && r.output.includes('dist/pl/articles/index.html: no rendered return'),
		problem: 'the Polish article index must show both returns at full precision with a decimal comma',
	},
	{
		name: 'typed-figure-pl',
		mutate: (dir) => {
			writeFileSync(
				join(dir, 'src/pages/pl/index.astro'),
				`${readFileSync(join(dir, 'src/pages/pl/index.astro'), 'utf8')}\n<p>+0,71\u00a0%</p>\n`,
			);
		},
		problem: 'a superseded return typed into a Polish live page must fail',
	},
];

let failures = 0;
for (const testCase of cases) {
	const dir = fixture(testCase.name, testCase.mutate);
	const result = run(dir, testCase.built);
	rmSync(dir, { recursive: true, force: true });
	const ok = testCase.expect ? testCase.expect(result) : result.code === 1;
	if (ok) {
		console.log(`ok   ${testCase.name}`);
	} else {
		failures += 1;
		console.error(`FAIL ${testCase.name} — expected: ${testCase.problem}`);
		console.error(result.output.trim());
	}
}

if (failures > 0) {
	console.error(`${failures} gate test(s) failed`);
	process.exit(1);
}
console.log(`gate holds: ${cases.length} fixtures`);
