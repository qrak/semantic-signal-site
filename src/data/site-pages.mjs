import { localizePath } from '../i18n.mjs';

export const SITE = 'https://qrak.org';
export const LASTMOD = '2026-12-15';

export const PAGES = [
	{
		path: '/', key: 'home', changefreq: 'weekly', priority: '1.0',
		en: { title: 'Home', full: 'Home', desc: 'the result first, how the bot works in a few paragraphs, and where every number comes from' },
		pl: { title: 'Start', full: 'Start', desc: 'wynik najpierw, jak bot działa w kilku akapitach i skąd pochodzi każda liczba' },
	},
	{
		path: '/results/', key: 'results', changefreq: 'weekly', priority: '0.7',
		en: { title: 'Results', full: 'Results — the paper-trading ledger', desc: 'the paper ledger, the buy-and-hold comparison, available trade notes and exclusions' },
		pl: { title: 'Wyniki', full: 'Wyniki — papierowy rejestr', desc: 'papierowy rejestr, porównanie z kupnem i trzymaniem, dostępne uwagi o transakcjach i wyłączenia' },
	},
	{
		path: '/story/', key: 'story', changefreq: 'monthly', priority: '0.9',
		en: { title: 'Full story & technology', full: 'The full development story & technology', desc: 'the development history with real commit dates, the mathematics of the gates, an honest status section, and an errata list of claims this site used to make' },
		pl: { title: 'Pełna historia i technologia', full: 'Pełna historia rozwoju i technologia', desc: 'historia rozwoju z prawdziwymi datami commitów, matematyka bramek, uczciwa sekcja stanu i lista poprawek twierdzeń, które ta strona kiedyś głosiła' },
	},
	{
		path: '/articles/', key: 'articles', changefreq: 'weekly', priority: '0.8',
		en: { title: 'Articles', full: 'Articles', desc: 'technical notes' },
		pl: { title: 'Artykuły', full: 'Artykuły', desc: 'teksty techniczne' },
	},
	{
		path: '/articles/prompt-fight/', key: 'prompt-fight', changefreq: 'monthly', priority: '0.7',
		en: { title: 'How LLM_trader was built', full: 'How LLM_trader was built: a year with a bot that makes its own decisions', desc: 'a year with one bot: what the model reads, what failed the tests, how the prompt shrank from 193,692 to 108,729 characters and why 25 trades are not an edge' },
		pl: { title: 'Jak powstawał LLM_trader', full: 'Jak powstawał LLM_trader. Rok pracy nad botem, który sam podejmuje decyzje', desc: 'rok pracy nad jednym botem: co czyta model, co nie przeszło testów, jak zapytanie zmniejszyło się ze 193 692 do 108 729 znaków i dlaczego 25 transakcji to nie przewaga' },
	},
	{
		path: '/articles/analysis-cycle/', key: 'analysis-cycle', changefreq: 'monthly', priority: '0.7',
		en: { title: 'One analysis cycle, step by step', full: 'One analysis cycle, step by step', desc: 'market data, indicators, the text prompt, the model call, and the checks that run outside it' },
		pl: { title: 'Jeden cykl analizy, krok po kroku', full: 'Jeden cykl analizy, krok po kroku', desc: 'dane rynkowe, wskaźniki, tekst zapytania, wywołanie modelu i kontrole działające poza nim' },
	},
	{
		path: '/articles/vector-memory/', key: 'vector-memory', changefreq: 'monthly', priority: '0.7',
		en: { title: 'Trade memory', full: 'Trade memory: what is stored and what is retrieved', desc: 'what is stored, what is retrieved before each decision, and why a handful of closed trades still count as anecdotes' },
		pl: { title: 'Pamięć transakcji', full: 'Pamięć transakcji: co się zapisuje i co się odzyskuje', desc: 'co jest przechowywane, co jest odzyskiwane przed każdą decyzją i dlaczego kilkanaście zamkniętych transakcji to wciąż anegdoty' },
	},
	{
		path: '/articles/executor-separation/', key: 'executor-separation', changefreq: 'monthly', priority: '0.7',
		en: { title: 'Order execution as a separate service', full: 'Order execution as a separate service', desc: 'the seven pre-execution checks, the verdict journal, fill verification, and what is still missing before real capital' },
		pl: { title: 'Wykonywanie zleceń jako osobna usługa', full: 'Wykonywanie zleceń jako osobna usługa', desc: 'siedem kontroli przed wykonaniem, dziennik werdyktów, weryfikacja wypełnień i to, czego wciąż brakuje przed prawdziwym kapitałem' },
	},
	{
		path: '/articles/measurement/', key: 'measurement', changefreq: 'monthly', priority: '0.7',
		en: { title: 'Where the numbers come from', full: 'Where the numbers come from', desc: 'the paper ledger, inference cost and the buy-and-hold comparison, with the gaps that keep them from being evidence' },
		pl: { title: 'Skąd pochodzą te liczby', full: 'Skąd pochodzą te liczby', desc: 'papierowy rejestr, koszt inferencji i porównanie z kupnem i trzymaniem, wraz z lukami, przez które nie są dowodem' },
	},
	{
		path: '/articles/offline-replay/', key: 'offline-replay', changefreq: 'monthly', priority: '0.7',
		en: { title: 'Replaying 55 historical setups', full: 'Replaying 55 historical setups: one comparison', desc: 'recorded cycles replayed through two prompt versions and two model generations' },
		pl: { title: 'Powtórka 55 historycznych układów', full: 'Powtórka 55 historycznych układów: jedno porównanie', desc: 'nagrane cykle przepuszczone przez dwie wersje zapytania i dwie generacje modelu' },
	},
	{
		path: '/about/', key: 'about', changefreq: 'monthly', priority: '0.7',
		en: { title: 'About the author', full: 'About the author', desc: 'background, repositories, how the project is maintained' },
		pl: { title: 'O projekcie', full: 'O projekcie', desc: 'autor, repozytoria, sposób utrzymywania projektu' },
	},
	{
		path: '/contact/', key: 'contact', changefreq: 'yearly', priority: '0.6',
		en: { title: 'Contact', full: 'Contact', desc: 'contact@qrak.org' },
		pl: { title: 'Kontakt', full: 'Kontakt', desc: 'contact@qrak.org' },
	},
	{
		path: '/disclaimer/', key: 'disclaimer', changefreq: 'yearly', priority: '0.4',
		en: { title: 'Risk disclaimer', full: 'Risk disclaimer', desc: 'what this project is and is not; trading crypto carries substantial risk' },
		pl: { title: 'Zastrzeżenie ryzyka', full: 'Zastrzeżenie ryzyka', desc: 'czym ten projekt jest, a czym nie jest; handel kryptowalutami wiąże się z dużym ryzykiem' },
	},
	{
		path: '/privacy-policy/', key: 'privacy-policy', changefreq: 'yearly', priority: '0.4',
		en: { title: 'Privacy policy', full: 'Privacy policy', desc: 'web delivery, fonts, cookies and your GDPR rights' },
		pl: { title: 'Polityka prywatności', full: 'Polityka prywatności', desc: 'dostarczanie strony, czcionki, pliki cookie i Twoje prawa z RODO' },
	},
];

export function pageUrl(lang, path) {
	return `${SITE}${localizePath(lang, path)}`;
}
