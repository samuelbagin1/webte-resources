# 0034 · Vyradenie scén o reťazi a Promise.all

Dátum: 2026-12-29 · Stav: prijaté

## Kontext

Lekcia 4.4 mala podľa [PLAN.md](../../PLAN.md) päť scén. Autor webu rozhodol, že reťaz `then`, `catch`, `finally` (C) a `Promise.all` s `Promise.race` (E) v nej nemajú byť.

## Rozhodnutie

Obe scény sú odstránené spolu s ich otázkou v kvíze, bodom v zhrnutí a riadkami v ťaháku. Scéna D o `async` a `await` je teraz C. Reťaz ostáva iba ako ľavá strana porovnania zápisov.

## Dôsledky

- `Promise.all`, `race`, `allSettled` a `any` web nevysvetľuje.
- Odkazy `#krok-d-…` do tejto lekcie prestali platiť a `#krok-c-…` vedú na `await`.
- `PromiseCombinators` už žiadna lekcia nepoužíva, ostáva v katalógu, kde ho overuje aj E2E.
- Scenár reťaze je v `tests/fixtures/scenarios/`, aby `verifyChain` ostal otestovaný. `ChainPipeline` používa lekcia Fetch.
