# 0015 · Event loop: poradie behu, pruhy a spúšťanie zobrazeného zdroja

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

Lekcie 4.3 a 4.4 tvrdia, v akom poradí sa vykonajú callbacky. Pôvodný `runTrace` vykonal všetky časovače po skripte bez microtaskov medzi nimi. Ukážky zamrznutého vlákna, stavu Promise a kombinátorov majú bežať naozaj, nie ako model.

## Zvážené možnosti

- **A. Pruhy iba ručne s kontrolou výpisov.** Chybné umiestnenie callbacku vo fronte by test nenašiel.
- **B. Trace generovaný z behu.** Nevie rozlíšiť Web APIs od Task Queue ani zapísať vysvetlenie.
- **C. Ručný trace porovnaný s udalosťami behu.** Autor píše stav, test overí pozorovateľnú časť.

## Rozhodnutie

- Kód lekcie beží vo `vm` kontexte s `microtaskMode: "afterEvaluate"` a virtuálnymi časovačmi (`lib/trace/event-loop.ts`). `queueMicrotask`, `setTimeout` a `console.log` vznikajú vnútri kontextu, lebo reakcia s funkciou hostiteľa by skončila v jeho fronte.
- Pre `verifyLanes` a `verifyChain` sa v kontexte obalia `then`, `catch` a `finally`. Beh zaznamená naplánovanie, spustenie a hodnoty callbackov.
- `verifyLanes` porovná po krokoch udalosti, ktoré tvrdí zmena stavu (nová karta vo fronte, presun na stack, výpis), s udalosťami behu a kontroluje FIFO.
- Interaktívne ukážky zobrazujú ten istý reťazec, ktorý sa spustí cez `new Function` (`lib/async/run-source.ts`). Minifikácia ho nemení. Web Worker vzniká z Blob URL.

## Dôsledky

- Ručne napísané ostávajú rámce na stacku (`skript`, `console.log`), okamih presunu z časovača do Task Queue, fáza event loopu, vykresľovanie a pokračovanie funkcie po `await` (pozorovateľný je iba jeho výpis).
- `then` na nevyrovnanom Promise sa zaznamená pri registrácii, nie pri zaradení do frontu. Úryvky s pruhmi ho preto nepoužívajú.
- Task Queue je jedna; prehliadač ich môže mať viac. Diagram to uvádza.
- Stránka s `Content-Security-Policy` bez `unsafe-eval` a `blob:` by ukážky nespustila. Web takú hlavičku nenastavuje.

## Súvisiace

- [0003 · Scenáre ako trace overený spustením kódu](0003-trace-s-overenim.md)
- [0014 · Trace: pohľady, dva diagramy a overenie](0014-trace-pohlady-a-overenie.md)
- [Trace scenáre a verify](../testovanie.md#trace-scenáre-a-verify)
