# 0040 · Úložiská v troch krátkych záložkách

Dátum: 2026-12-29 · Stav: prijaté

## Kontext

Scéna A mala jeden program s 9 krokmi, v ktorom sa miešali metódy, JSON, cookies, prechádzanie kľúčov a limit cookie. Lekcia nepovedala, kedy použiť ktoré úložisko. Model ukazoval aj záznamy, ktoré scéna nezapísala, a čísla veľkosti bez vysvetlenia.

## Rozhodnutie

- Lekcia začína porovnávacou tabuľkou: životnosť, server, veľkosť, použitie.
- Scéna A má tri záložky, jednu pre každé úložisko: `localStorage`, `sessionStorage`, `Cookie`. Zápis, čítanie, objekt cez JSON a zmazanie sú v každej z nich.
- Model ukáže iba úložisko danej záložky (`area`) ako karty bez veľkostí a pod nimi konzolu s číslami riadkov. Pred každým krokom sa zmažú všetky záznamy s predponou `webte-demo:`, nielen vymenované.
- Panel zmien píše zmenu slovom a kľúč bez predpony, napríklad `localStorage: pridaný tema = "tmava"`.

## Dôsledky

- Cyklus cez `key(i)` a zahodenú veľkú cookie lekcia neukazuje. Limit 4 KB je v tabuľke.
- `StorageSnippets`, `ModelSnippets` a `TraceSnippets` používajú spoločné záložky `SceneTabs`.
