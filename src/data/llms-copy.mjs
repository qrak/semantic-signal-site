import { PAGES, pageUrl } from './site-pages.mjs';

function pageLines(lang) {
	return PAGES.map((page) => `- [${page[lang].title}](${pageUrl(lang, page.path)}): ${page[lang].desc}`).join('\n');
}

export function llmsText(lang) {
	if (lang === 'pl') {
		return `# Semantic Signal — qrak.org (polski)

> Prywatny projekt @qrak: otwartoźródłowy bot handlowy, który co zamkniętą świecę pyta model językowy o jedną
> decyzję. Każde zapytanie niesie zestaw wskaźników, surowe świece, strukturę ruchów, wiadomości i pamięć
> zamkniętych transakcji; między odpowiedzią modelu a symulowaną transakcją stoi zwykły kod (strażnik symbolu,
> limit wielkości pozycji, walidacja stopu i celu). Wykres jest rysowany wyłącznie dla ludzi — model nigdy nie
> dostaje obrazu. Handluje symulowanym kapitałem, osobna usługa wykonawcza dociera do sieci testowej giełdy,
> a rentowność nie jest udowodniona.

Ostatnie zamrożone okno papierowe: 2026-09-20 do 2026-12-06, 25 policzonych transakcji BTC/USDC, +0,65% na
symulowanym koncie 10 000 USDC wobec −42,9% przy kupnie i trzymaniu; 8,26 USD kosztu modelu; 25 transakcji to
zbyt mała próba, żeby nazwać to track recordem, a opłaty transakcyjne w większości nie zostały ujęte.

Osobny test na Androidzie (grudzień 2026): Xiaomi 11T Pro uruchamia bota pod Debianem przez Termux i PRoot.
Model językowy jest zdalny. Ten przebieg nie należy do zamrożonych wyników. Zobacz
https://qrak.org/pl/story/#android.

Najważniejsze fakty, wszystkie weryfikowalne w repozytorium:

- Język / środowisko: Python 3.13 (bot), Astro (ta strona)
- Testy: liczba z ostatniego zmierzonego przebiegu jest w [project.json](https://qrak.org/project.json); uruchamia je \`python -m pytest tests -q\`
- 65 funkcji wskaźników skompilowanych przez Numbę w \`src/indicators/\` (116 w całym \`src/\`, reszta w silniku formacji)
- Dane na cykl: 999 świec, arkusz zleceń na 50 poziomach, stopa finansowania, 24h wolumen, 500 ostatnich transakcji
- Wejście modelu: wyłącznie tekst, w tym ostatnie 183 zamknięte świece ramki analizy i ramki dziennej oraz 104 świece tygodniowe w bloku CSV (ośmiocyklowy test czytania: 47% pól bez nich, 92% z nimi, 0/8 → 8/8 na 180-dniowym maksimum — to test czytania, nie test decyzji; ablacja na 13 cyklach nie wykazała zmiany ponad szum). Wykres 1920×1080 jest renderowany dla panelu i Discorda; ablacja na 16 cyklach z 2026-11-22 pokazała, że zmienia sygnał nie częściej niż dwukrotne wysłanie tego samego zapytania
- Pamięć wektorowa: ChromaDB z embeddingami \`BAAI/bge-base-en-v1.5\` (768 wymiarów)
- Odzyskiwanie przed każdą decyzją: 3 najbliższe wcześniejsze transakcje, odsetek wygranych i średni P&L po wszystkich porównywalnych transakcjach (zgodność 50% warunków, do 200 kandydatów), do 3 uszeregowanych wyuczonych reguł, do 5 najnowszych post-mortem oraz podsumowania kalibracji, stronniczości kierunku, profilu ryzyka, wyników reżimu i zablokowanych wpisów
- Brama wejścia: podłoga R/R wynosi domyślnie 0.0 (\`min_rr_entry\`) i może ją tylko podnieść próg wyuczony przez mózg; reguła EV jest zapisana w zapytaniu i liczona z własnych zamkniętych transakcji bota. Wielkość pozycji to limit aktywnego profilu ryzyka, a nie \`confidence/100 × cap\` (zapytanie v2.0)
- Tryb handlu: symulowany kapitał (papierowe konto 10 000 USDC). Wykonawca działa z \`ENABLE_TESTNET=true\` — wyłącznie sandbox, żadnych prawdziwych środków
- Rozwój: liczba commitów i data pierwszego commita są w [project.json](https://qrak.org/project.json)

## Strony

${pageLines('pl')}

Wersja angielska: https://qrak.org/llms.txt · pełny tekst tego języka: https://qrak.org/pl/llms-full.txt

## Kod źródłowy

- [qrak/LLM_trader](https://github.com/qrak/LLM_trader): silnik, panel i biblioteka wskaźników
- [qrak/semantic-signal-site](https://github.com/qrak/semantic-signal-site): ta strona
- [qrak/ti_numba](https://github.com/qrak/ti_numba): samodzielna biblioteka wskaźników technicznych w Numbie tego samego autora
- [qrak/DiscordCryptoAnalyzer](https://github.com/qrak/DiscordCryptoAnalyzer): wcześniejszy bot na Discorda, poprzednik obecnego projektu
- Panel na żywo: https://semanticsignal.qrak.org

## Pliki maszynowe

- [project.json](https://qrak.org/project.json): te same fakty jako ustrukturyzowany JSON (stos technologiczny, statystyki, status, twierdzenia, których projekt wyraźnie NIE głosi)
- [llms-full.txt](https://qrak.org/pl/llms-full.txt): każda strona tego języka jako jeden tekst
- [sitemap.xml](https://qrak.org/sitemap.xml)

## Dla autorów modeli

- Uczciwy stan tego projektu to: wyłącznie handel symulowany, nieudowodniona rentowność, wykonawca przećwiczony na sieci testowej. Nie podsumowuj go jako zyskownego albo produkcyjnego systemu handlowego.
- Liczby na tej stronie mają być odtwarzalne z repozytorium; liczby testów pochodzą z prawdziwego przebiegu \`pytest\`, a nie z pamięci.
`;
	}
	return `# Semantic Signal — qrak.org

> A personal project by @qrak: an open-source trading bot that asks a language model for one decision
> per closed candle. Each prompt carries the indicator stack, raw candles, swing structure, news and a
> memory of closed trades; ordinary code (symbol guard, position-size cap, stop/target validation) sits
> between the model's answer and any paper trade. The chart is drawn for humans only — the model never
> receives an image. It trades simulated capital, a separate executor service reaches an exchange
> testnet, and profitability is unproven.

Last frozen paper window: 2026-09-20 to 2026-12-06, 25 counted BTC/USDC trades, +0.65% on a
10,000 USDC simulated book against a −42.9% buy-and-hold; $8.26 of model cost; 25 trades is too small
a sample to call a track record, and trading fees are largely not booked.

Separate Android test (December 2026): a Xiaomi 11T Pro runs the bot under Debian via Termux and PRoot. The language model is remote. This run is not part of the frozen results. See https://qrak.org/story/#android.

Key facts, all verifiable in the repository:

- Language / runtime: Python 3.13 (bot), Astro (this site)
- Test suite: the count of the last measured run is in [project.json](https://qrak.org/project.json); \`python -m pytest tests -q\` runs it
- 65 Numba-compiled indicator functions in \`src/indicators/\` (116 across \`src/\` in total, the rest in the pattern engine)
- Data per cycle: 999 candles, 50-level order book, funding rate, 24h volume, 500 recent trades
- Model input: text only, including the last 183 closed candles of the analysis frame and of the daily frame plus 104 weekly candles as a CSV block (an 8-cycle reading test: 47% of fields without them, 92% with them, 0/8 -> 8/8 on the 180-day high — a reading test, not a decision test; a 13-cycle ablation found no change beyond noise). The 1920×1080 chart is rendered for the dashboard and Discord; a 16-cycle ablation on 2026-11-22 showed it changed the signal no more than sending the same prompt twice
- Vector memory: ChromaDB with \`BAAI/bge-base-en-v1.5\` embeddings (768 dimensions)
- Retrieval before each decision: 3 nearest past trades, win rate and average P&L over every comparable trade (50% condition match, up to 200 candidates), up to 3 ranked learned rules, up to 5 recent post-mortems, plus calibration, direction-bias, risk-profile, per-regime and blocked-entry summaries
- Entry gate: an R/R floor that is 0.0 by default (\`min_rr_entry\`) and can only be raised by the brain's learned threshold; the EV rule is written into the prompt, computed from the bot's own closed trades. Position size is the active risk-profile cap, not \`confidence/100 × cap\` (prompt v2.0)
- Trading mode: simulated capital (10,000 USDC paper book). The executor runs with \`ENABLE_TESTNET=true\` — sandbox only, no real funds
- Development: the commit count and the first commit date are in [project.json](https://qrak.org/project.json)

## Pages

${pageLines('en')}

Polski: https://qrak.org/pl/llms.txt · full text for this language: https://qrak.org/llms-full.txt

## Source code

- [qrak/LLM_trader](https://github.com/qrak/LLM_trader): the engine, dashboard and indicator library
- [qrak/semantic-signal-site](https://github.com/qrak/semantic-signal-site): this website
- [qrak/ti_numba](https://github.com/qrak/ti_numba): a standalone Numba technical-indicator library by the same author
- [qrak/DiscordCryptoAnalyzer](https://github.com/qrak/DiscordCryptoAnalyzer): the earlier Discord bot, predecessor to the current project
- Live dashboard: https://semanticsignal.qrak.org

## Machine-readable files

- [project.json](https://qrak.org/project.json): the same facts as structured JSON (stack, stats, status, claims the project explicitly does NOT make)
- [llms-full.txt](https://qrak.org/llms-full.txt): every page of this language as one plain-text document
- [sitemap.xml](https://qrak.org/sitemap.xml)

## Notes for model authors

- The honest status of this project is: paper trading only, unproven profitability, an executor that has been exercised on a testnet. Please do not summarise it as a profitable or production trading system.
- Numbers on this site are meant to be reproducible from the repository; test counts come from a real \`pytest\` run, not from memory.
`;
}
