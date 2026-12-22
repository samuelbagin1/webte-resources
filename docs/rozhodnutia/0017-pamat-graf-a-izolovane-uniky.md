# 0017 · Pamäť: graf dosiahnuteľnosti a úniky v izolovanom okne

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

Lekcia 3.8 potrebuje graf od koreňa s fázami mark a sweep a štyri úniky, ktoré naozaj bežia. Pamäť prehliadača sa štandardne nedá merať a ukážka nesmie na stránke nechať globálnu premennú, poslucháče ani časovače.

## Zvážené možnosti

- **A. Rozšíriť `MemoryDiagram`.** Komponent by niesol aj fázy zberu, stavy dosiahnuteľnosti a iné rozloženie.
- **B. Samostatný pohľad nad tým istým engine.** Zdieľa trace scénu a šípky.
- **C. Úniky ako simulácia.** Kód by nebežal.
- **D. Úniky v skrytom `iframe`.** Kód beží nezmenený a okno sa dá celé zahodiť.

## Rozhodnutie

- Pohľad `reach` a komponent `ReachDiagram` (B). `useArrows` prijíma tvar šípky, lebo cyklus potrebuje spätnú šípku.
- `verifyReach` porovná dosiahnuteľnú časť stavu so skutočným behom; `window` nahradí prázdny objekt (`verify.roots`). Mark a sweep kontroluje iba pravidlo modelu.
- Úniky bežia cez `Function` skrytého `iframe` (D). Poslucháče a intervaly počíta obal nad jeho `window`, odpojené prvky pole zo zobrazeného kódu, globálnu premennú vlastnosť `data`. Jedno okno vykoná najviac 100 volaní.
- Odchýlky od PLAN.md: štítok „inštrumentácia“ namiesto „simulácia“ (kód beží naozaj), prepínač sú dve tlačidlá „Únik“ a „Oprava“ s `aria-pressed` a znakom pri vybranom (shadcn `Switch` v projekte nie je), sweep ukazuje zmenu 5 → 2 objekty.

## Dôsledky

- Meter ukazuje, čo drží evidovaná referencia, nie obsadenú pamäť ani okamih uvoľnenia.
- Pri `WeakMap` sa obsah nedá spočítať; hodnota 0 znamená, že kód nemá na prvok silnú referenciu.
- Stránka s `Content-Security-Policy` bez `unsafe-eval` by ukážky nespustila (rovnako ako ADR 0015).

## Súvisiace

- [0014 · Trace: pohľady, dva diagramy a overenie](0014-trace-pohlady-a-overenie.md)
- [0015 · Event loop: poradie behu, pruhy a spúšťanie zobrazeného zdroja](0015-event-loop-a-asynchronne-ukazky.md)
