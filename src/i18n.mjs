const NBSP = '\u00a0';

export const LANGS = ['en', 'pl'];

export const UI = {
	en: {
		skip: 'Skip to content',
		homeLabel: 'Semantic Signal, home',
		mainNav: 'Main',
		dashboard: 'Live dashboard',
		github: 'GitHub',
		langLabel: 'Language',
		langEn: 'Read in English',
		langPl: 'Czytaj po polsku',
		nav: [
			{ path: '/', label: 'Home' },
			{ path: '/results/', label: 'Results' },
			{ path: '/story/', label: 'Story' },
			{ path: '/articles/', label: 'Articles' },
			{ path: '/about/', label: 'About' },
			{ path: '/contact/', label: 'Contact' },
		],
		footerNoteBefore: 'Semantic Signal is a personal project by ',
		footerNoteAfter: '. Paper trading only — no real funds are involved. ',
		footerDisclaimer: 'Risk disclaimer',
		footerProject: 'Project',
		footerResults: 'Results',
		footerStory: 'Development history',
		footerArticles: 'Articles',
		footerDashboard: 'Live dashboard',
		footerElsewhere: 'Elsewhere',
		footerCoffee: 'Buy me a coffee',
		footerSite: 'Site',
		footerAbout: 'About',
		footerContact: 'Contact',
		footerPrivacy: 'Privacy',
		footerDisclaimerLink: 'Disclaimer',
		footerSource: 'site source',
		footerSitemap: 'sitemap',
		llmsIndexTitle: 'LLM index',
		projectTitle: 'Project fact sheet',
	},
	pl: {
		skip: 'Przejdź do treści',
		homeLabel: 'Semantic Signal, strona główna',
		mainNav: 'Główna',
		dashboard: 'Panel na żywo',
		github: 'GitHub',
		langLabel: 'Język',
		langEn: 'Read in English',
		langPl: 'Czytaj po polsku',
		nav: [
			{ path: '/', label: 'Start' },
			{ path: '/results/', label: 'Wyniki' },
			{ path: '/story/', label: 'Historia' },
			{ path: '/articles/', label: 'Artykuły' },
			{ path: '/about/', label: 'O projekcie' },
			{ path: '/contact/', label: 'Kontakt' },
		],
		footerNoteBefore: 'Semantic Signal to prywatny projekt ',
		footerNoteAfter: '. Wyłącznie handel symulowany — żadne prawdziwe środki nie są zaangażowane. ',
		footerDisclaimer: 'Zastrzeżenie ryzyka',
		footerProject: 'Projekt',
		footerResults: 'Wyniki',
		footerStory: 'Historia rozwoju',
		footerArticles: 'Artykuły',
		footerDashboard: 'Panel na żywo',
		footerElsewhere: 'Gdzie indziej',
		footerCoffee: 'Kup mi kawę',
		footerSite: 'Strona',
		footerAbout: 'O projekcie',
		footerContact: 'Kontakt',
		footerPrivacy: 'Prywatność',
		footerDisclaimerLink: 'Zastrzeżenia prawne',
		footerSource: 'kod strony',
		footerSitemap: 'mapa strony',
		llmsIndexTitle: 'Indeks dla modeli językowych',
		projectTitle: 'Karta faktów projektu',
	},
};

export function langFromPath(pathname) {
	return pathname === '/pl' || pathname.startsWith('/pl/') ? 'pl' : 'en';
}

export function localizePath(lang, path) {
	if (lang !== 'pl') return path;
	return path === '/' ? '/pl/' : `/pl${path}`;
}

function withTrailingSlash(pathname) {
	if (!pathname.startsWith('/')) pathname = `/${pathname}`;
	if (pathname.length > 1 && !pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(pathname)) {
		return `${pathname}/`;
	}
	return pathname;
}

export function counterpartPath(pathname) {
	const path = withTrailingSlash(pathname);
	if (path === '/404/' || path === '/pl/404/') {
		return path.startsWith('/pl/') ? '/' : '/pl/';
	}
	if (path === '/pl/') return '/';
	if (path.startsWith('/pl/')) return path.slice(3);
	return `/pl${path}`;
}

export function groupThousands(integerString, lang) {
	if (lang !== 'pl') return integerString.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
	return integerString.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

export function formatNumber(value, lang = 'en', { digits = 0, grouping = true, signed = false } = {}) {
	const number = Number(value);
	const abs = Math.abs(number).toFixed(digits);
	const [integer, fraction] = abs.split('.');
	const whole = grouping ? groupThousands(integer, lang) : integer;
	const sign = number < 0 ? '−' : signed && number >= 0 ? '+' : '';
	const decimalMark = lang === 'pl' ? ',' : '.';
	return `${sign}${whole}${fraction ? decimalMark + fraction : ''}`;
}

export function formatInt(value, lang = 'en') {
	return formatNumber(value, lang, { digits: 0 });
}

export function formatDecimal(value, lang = 'en', digits = 2) {
	return formatNumber(value, lang, { digits, grouping: false });
}

export function signedPct(value, lang = 'en', digits = 2) {
	const body = formatNumber(Math.abs(Number(value)), lang, { digits, grouping: false });
	const sign = Number(value) >= 0 ? '+' : '−';
	return `${sign}${body}${lang === 'pl' ? `${NBSP}%` : '%'}`;
}

export function unsignedPct(value, lang = 'en', digits = 1) {
	return `${formatNumber(value, lang, { digits, grouping: false })}${lang === 'pl' ? `${NBSP}%` : '%'}`;
}

export function formatUsd(value, lang = 'en', { signed = false } = {}) {
	const number = Number(value);
	const body = formatNumber(Math.abs(number), lang, { digits: 2 });
	const sign = number < 0 ? '−' : signed && number >= 0 ? '+' : '';
	if (lang === 'pl') return `${sign}${body}${NBSP}USD`;
	return `${sign}$${body}`;
}

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT_MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_PL = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
const MONTHS_PL_GEN = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const SHORT_MONTHS_PL = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];

function isoParts(iso) {
	const [year, month, day] = iso.split('-').map(Number);
	return { year, month, day };
}

export function monthName(month, lang = 'en', { short = false, genitive = false } = {}) {
	if (lang === 'pl') {
		if (short) return SHORT_MONTHS_PL[month - 1];
		return genitive ? MONTHS_PL_GEN[month - 1] : MONTHS_PL[month - 1];
	}
	return short ? SHORT_MONTHS_EN[month - 1] : MONTHS_EN[month - 1];
}

export function formatDayMonth(iso, lang = 'en', { short = false } = {}) {
	const { month, day } = isoParts(iso);
	const monthLabel = short ? monthName(month, lang, { short: true }) : monthName(month, lang, { genitive: lang === 'pl' });
	return `${day} ${monthLabel}`;
}

export function formatDayMonthYear(iso, lang = 'en') {
	const { year } = isoParts(iso);
	return `${formatDayMonth(iso, lang)} ${year}`;
}

export function formatDateRange(startIso, endIso, lang = 'en') {
	const start = isoParts(startIso);
	const end = isoParts(endIso);
	const startLabel = lang === 'pl'
		? `${start.day} ${monthName(start.month, 'pl', { genitive: true })}`
		: `${start.day} ${monthName(start.month, 'en')}`;
	const endLabel = lang === 'pl'
		? `${end.day} ${monthName(end.month, 'pl', { genitive: true })}`
		: `${end.day} ${monthName(end.month, 'en')}`;
	if (start.year === end.year) return `${startLabel} – ${endLabel} ${end.year}`;
	return `${startLabel} ${start.year} – ${endLabel} ${end.year}`;
}

const REASONS_PL = {
	'stop loss': 'stop loss',
	stop_loss: 'stop loss',
	'take profit': 'take profit',
	take_profit: 'take profit',
	closed: 'zamknięcie',
	'excluded (fill divergence)': 'wyłączona (rozbieżność wypełnienia)',
	'excluded (fill unverified)': 'wyłączona (nieweryfikowalne wypełnienie)',
};

export function exitReasonLabel(reason, lang = 'en') {
	if (lang === 'pl' && REASONS_PL[reason]) return REASONS_PL[reason];
	return reason.replaceAll('_', ' ');
}

export function sideLabel(side, lang = 'en') {
	if (lang === 'pl') {
		if (side === 'LONG') return 'długa';
		if (side === 'SHORT') return 'krótka';
	}
	return side === 'LONG' ? 'long' : side === 'SHORT' ? 'short' : side.toLowerCase();
}
