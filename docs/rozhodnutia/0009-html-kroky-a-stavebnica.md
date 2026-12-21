# 0009 · HTML kroky bez iframe a stavebnica iba nad `createTransfer`

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

Lekcie 1.1 a 1.2 krokujú zmeny HTML, nie CSS. PLAN.md pre 1.2 uvádza trace scenár s `verify` a pre stavebnicu `createTransfer` aj `createReorder`.

## Zvážené možnosti

- **A. Úplný `domScenario`.** Patrí do F4 a rieši JavaScript operácie, ktoré tieto lekcie nemajú.
- **B. Dve malé rozšírenia.** `add` a `frame` v `cssScenario` (skutočný náhľad, meranie v iframe) a `htmlScenario` so stavmi HTML (nákres, orientačné body a zmeny rátané z kódu).

## Rozhodnutie

B. `htmlScenario` nemá `verify`: nič sa nespúšťa a orientačné body sa rátajú funkciou `landmarks`, ktorú overujú testy. Stavebnica používa iba `createTransfer`, lebo ten presúva aj v rámci jedného zoznamu; dva behaviory nad tými istými položkami by sa bili o klávesy aj ukazovateľ.

## Dôsledky

Vnorené zoznamy vyžadujú prihlasovanie od najhlbšieho (`components/learn/builder/nested-lists.ts`); pri aktualizácii ui-sdk to treba overiť (test `tests/e2e/html.spec.ts`). `domScenario` vo F4 môže použiť `Wireframe` a `CodePanel`, ale nie `htmlScenario`.
