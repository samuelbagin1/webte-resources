# 0044 · Úvod bez scény Cesta stránky

Dátum: 2026-12-30 · Stav: prijaté

## Kontext

Lekcia 0.1 začínala simuláciou HTTP so 60 riadkami správ, hlavičiek a súborov. Autor webu rozhodol, že na začiatku kurzu nemá byť.

## Rozhodnutie

Lekcia má jedinú ukážku, Tri vrstvy. Ťahák, kvíz a zhrnutie hovoria o HTML, CSS a JavaScripte namiesto formátu HTTP správ.

## Dôsledky

- Surové HTTP správy web neukazuje. Požiadavku, odpoveď, stav a telo vysvetľuje lekcia 4.5, kam vedú aj pojmy glosára.
- Odkazy `#krok-a-…` do lekcie 0.1 prestali platiť.
- `NetworkScene` ostáva v katalógu, kde ho overuje aj E2E. Jeho scenár je v `tests/fixtures/scenarios/cesta-stranky.ts`.

## Súvisiace

- [ADR 0010](0010-siet-a-skript-v-nahlade.md)
- [Vizualizéry](../vizualizery.md)
