// Self-checks for the bilingual site: formatters, page pairs, built metadata,
// language switcher, internal links and generated machine-readable files.
// Run after `npm run build` through `npm run test:gate`.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	LANGS,
	counterpartPath,
	exitReasonLabel,
	formatDateRange,
	formatInt,
	formatUsd,
	localizePath,
	signedPct,
} from '../src/i18n.mjs';
import { PAGES, pageUrl } from '../src/data/site-pages.mjs';
import { llmsText } from '../src/data/llms-copy.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..');
const dist = join(repo, 'dist');
const NBSP = '\u00a0';
let checks = 0;
let failures = 0;

function check(name, fn) {
	checks += 1;
	try {
		fn();
	} catch (error) {
		failures += 1;
		console.error(`FAIL ${name}\n  ${error.message}`);
	}
}

function read(relative) {
	return readFileSync(join(repo, relative), 'utf8');
}

function sourcePath(lang, path) {
	const page = path === '/' ? '/index' : path.slice(0, -1);
	return lang === 'pl' ? `src/pages/pl${page}.astro` : `src/pages${page}.astro`;
}

function builtPath(lang, path) {
	return lang === 'pl' ? `dist/pl${path}index.html` : `dist${path}index.html`;
}

check('formatters: integer grouping', () => {
	assert.equal(formatInt(3539, 'en'), '3,539');
	assert.equal(formatInt(3539, 'pl'), `3${NBSP}539`);
	assert.equal(formatInt(304, 'pl'), '304');
});

check('formatters: Polish decimal comma, percent and currency', () => {
	assert.equal(signedPct(0.65, 'pl'), `+0,65${NBSP}%`);
	assert.equal(signedPct(-42.9, 'pl'), `−42,90${NBSP}%`);
	assert.equal(signedPct(0.65, 'en'), '+0.65%');
	assert.equal(formatUsd(65.01, 'pl', { signed: true }), `+65,01${NBSP}USD`);
	assert.equal(formatUsd(65.01, 'en', { signed: true }), '+$65.01');
	assert.equal(formatDateRange('2026-09-20', '2026-12-06', 'pl'), '20 września – 6 grudnia 2026');
	assert.equal(formatDateRange('2026-09-20', '2026-12-06', 'en'), '20 September – 6 December 2026');
});

check('language routing and counterparts', () => {
	assert.equal(localizePath('en', '/results/'), '/results/');
	assert.equal(localizePath('pl', '/results/'), '/pl/results/');
	assert.equal(localizePath('pl', '/'), '/pl/');
	assert.equal(counterpartPath('/results/'), '/pl/results/');
	assert.equal(counterpartPath('/pl/results/'), '/results/');
	assert.equal(counterpartPath('/pl/'), '/');
	assert.equal(counterpartPath('/'), '/pl/');
	assert.equal(counterpartPath('/404/'), '/pl/');
	assert.equal(counterpartPath('/pl/404/'), '/');
	assert.equal(exitReasonLabel('excluded (fill divergence)', 'pl'), 'wyłączona (rozbieżność wypełnienia)');
});

check('every registered page has an English and a Polish source file plus 404 pair', () => {
	assert.ok(PAGES.length >= 14);
	assert.equal(new Set(PAGES.map((page) => page.path)).size, PAGES.length);
	for (const page of PAGES) {
		for (const lang of LANGS) {
			assert.ok(existsSync(join(repo, sourcePath(lang, page.path))), `missing ${sourcePath(lang, page.path)}`);
		}
	}
	assert.ok(existsSync(join(repo, 'src/pages/404.astro')));
	assert.ok(existsSync(join(repo, 'src/pages/pl/404.astro')));
});

check('llms index text lists every page in both languages', () => {
	for (const lang of LANGS) {
		const text = llmsText(lang);
		for (const page of PAGES) {
			assert.ok(text.includes(`[${page[lang].title}](${pageUrl(lang, page.path)})`), `${lang} llms misses ${page.path}`);
		}
	}
	assert.ok(llmsText('pl').includes('https://qrak.org/pl/llms-full.txt'));
	assert.ok(llmsText('en').includes('https://qrak.org/llms-full.txt'));
});

const hasDist = existsSync(dist);
if (!hasDist) {
	console.error('\nFAIL dist/ is missing — run `npm run build` before `npm run test:gate`');
	process.exit(1);
}

function stripTags(value) {
	return value.replace(/<[^>]+>/g, '');
}

for (const page of PAGES) {
	for (const lang of LANGS) {
		const other = lang === 'en' ? 'pl' : 'en';
		const file = builtPath(lang, page.path);
		check(`${file}: exists with language, canonical, alternates, switcher and localized shell`, () => {
			const html = read(file);
			const selfUrl = pageUrl(lang, page.path);
			const altPath = localizePath(other, page.path);
			assert.ok(html.includes(`<html lang="${lang}">`), 'html lang');
			assert.match(html, new RegExp(`<link rel="canonical" href="${selfUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
			for (const [hreflang, href] of [['en', pageUrl('en', page.path)], ['pl', pageUrl('pl', page.path)], ['x-default', pageUrl('en', page.path)]]) {
				assert.ok(html.includes(`<link rel="alternate" hreflang="${hreflang}" href="${href}"`), `missing alternate ${hreflang}`);
			}
			const switcher = html.match(/<span class="lang-switch"[\s\S]*?<\/nav>/)?.[0] ?? '';
			assert.ok(switcher.includes(`href="${altPath}"`), 'switcher does not link the counterpart on the current origin');
			assert.ok(switcher.includes(`hreflang="${other}"`), 'switcher does not mark the counterpart language');
			assert.ok(html.includes(`og:url" content="${selfUrl}"`), 'og:url');
			assert.ok(html.includes(`og:image" content="https://qrak.org/${lang === 'pl' ? 'og-image-pl.png' : 'og-image.png'}"`), 'og:image');
			assert.ok(html.includes(lang === 'pl' ? '"inLanguage":"pl-PL"' : '"inLanguage":"en"'), 'JSON-LD inLanguage');
			assert.ok(html.includes(lang === 'pl' ? 'Przejdź do treści' : 'Skip to content'), 'localized skip link');
			assert.ok(!html.includes(lang === 'pl' ? 'Skip to content' : 'Przejdź do treści'), 'wrong-language skip link');
		});

		check(`${file}: main links stay in language and resolve with fragments`, () => {
			const html = read(file);
			const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
			assert.ok(main.length > 100, 'main content missing');
			const hrefs = [...main.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
			for (const href of hrefs) {
				if (/^(?:https?:|mailto:|tel:|#|\/\/)/.test(href)) continue;
				if (!href.startsWith('/')) continue;
				const [pathPart, fragment] = href.split('#');
				if (lang === 'en') {
					assert.ok(!pathPart.startsWith('/pl/'), `EN page links to PL path ${href}`);
				} else if (pathPart !== '/project.json') {
					assert.ok(pathPart.startsWith('/pl/'), `PL page links outside /pl/: ${href}`);
				}
				const isFile = /\.[a-z0-9]+$/i.test(pathPart);
				const target = isFile ? join(dist, pathPart) : join(dist, pathPart, 'index.html');
				assert.ok(existsSync(target), `broken link ${href} -> ${target}`);
				if (fragment) {
					const targetHtml = readFileSync(target, 'utf8');
					assert.ok(targetHtml.includes(`id="${fragment}"`), `missing fragment #${fragment} in ${href}`);
				}
			}
		});
	}
}

check('404 pages exist in both languages and switch to the other language home', () => {
	for (const [file, alt] of [['dist/404.html', '/pl/'], ['dist/pl/404/index.html', '/']]) {
		const html = read(file);
		assert.match(html, /<html lang="(?:en|pl)">/);
		const switcher = html.match(/<span class="lang-switch"[\s\S]*?<\/nav>/)?.[0] ?? '';
		assert.ok(switcher.includes(`href="${alt}"`), `${file}: no counterpart link`);
		assert.ok(!html.includes('rel="canonical"') || !html.includes('hreflang="x-default"'));
	}
	const root404 = read('dist/404.html');
	const head = root404.match(/<head>[\s\S]*?<\/head>/)?.[0] ?? '';
	assert.ok(head.includes('location.pathname.startsWith("/pl/")'), 'root 404 must route Polish paths to /pl/404/');
	assert.ok(head.includes('location.replace("/pl/404/")'), 'root 404 must redirect Polish paths to the Polish 404 page');
	assert.ok(root404.includes('There is no page at this address'));
	assert.ok(read('dist/pl/404/index.html').includes('Pod tym adresem nie ma strony'));
});

check('sitemap lists both languages with alternates', () => {
	const xml = read('dist/sitemap.xml');
	for (const page of PAGES) {
		for (const lang of LANGS) {
			assert.ok(xml.includes(`<loc>${pageUrl(lang, page.path)}</loc>`), `sitemap misses ${lang} ${page.path}`);
		}
		assert.equal((xml.match(new RegExp(`<loc>${pageUrl('en', page.path).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>`, 'g')) ?? []).length, 1);
	}
	assert.equal((xml.match(/<url>/g) ?? []).length, PAGES.length * 2);
	assert.equal((xml.match(/hreflang="en"/g) ?? []).length, PAGES.length * 2);
	assert.equal((xml.match(/hreflang="pl"/g) ?? []).length, PAGES.length * 2);
	assert.equal((xml.match(/hreflang="x-default"/g) ?? []).length, PAGES.length * 2);
});

check('llms indexes are built for both languages and list all pages', () => {
	const en = read('dist/llms.txt');
	const pl = read('dist/pl/llms.txt');
	for (const page of PAGES) {
		assert.ok(en.includes(`(${pageUrl('en', page.path)})`), `EN llms misses ${page.path}`);
		assert.ok(pl.includes(`(${pageUrl('pl', page.path)})`), `PL llms misses ${page.path}`);
	}
	assert.ok(pl.includes('polski'));
	assert.ok(en.includes('Notes for model authors'));
});

check('llms-full contains every page, including prompt-fight and results, in both languages', () => {
	const en = read('dist/llms-full.txt');
	const pl = read('dist/pl/llms-full.txt');
	for (const page of PAGES) {
		assert.ok(en.includes(`## ${page.en.full}\nURL: ${pageUrl('en', page.path)}`), `EN full misses ${page.path}`);
		assert.ok(pl.includes(`## ${page.pl.full}\nURL: ${pageUrl('pl', page.path)}`), `PL full misses ${page.path}`);
	}
	assert.ok(!en.includes('<main'));
	assert.ok(!pl.includes('<main'));
	assert.ok(en.length > 50_000 && pl.length > 50_000, 'full text unexpectedly short');
});

check('redirects, robots and social cards are present for both languages', () => {
	const redirects = read('dist/_redirects');
	assert.match(redirects, /^\/articles\/chart-vision\/ \/articles\/analysis-cycle\/ 301$/m);
	assert.match(redirects, /^\/pl\/articles\/chart-vision\/ \/pl\/articles\/analysis-cycle\/ 301$/m);
	assert.ok(read('dist/robots.txt').includes('Sitemap: https://qrak.org/sitemap.xml'));
	assert.ok(existsSync(join(dist, 'og-image.png')) && existsSync(join(dist, 'og-image-pl.png')));
});

if (failures > 0) {
	console.error(`\n${failures}/${checks} bilingual site check(s) failed`);
	process.exit(1);
}
console.log(`bilingual site holds: ${checks} checks, ${PAGES.length * 2} built pages`);
