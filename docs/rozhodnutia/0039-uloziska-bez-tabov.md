# 0039 · Úložiská bez ukážky dvoch tabov

Dátum: 2026-12-29 · Stav: prijaté

## Kontext

Časť „Dva taby“ v lekcii o úložiskách ukazovala kópiu `sessionStorage`, `noopener` a udalosť `storage`. Autor webu ju z lekcie vyradil.

## Rozhodnutie

Lekcia má scény A (tri úložiská) a B (čo ide na server). Otázku o udalosti `storage` v kvíze nahrádza otázka, kde ostane hodnota po zatvorení tabu.

## Dôsledky

- Udalosť `storage` a kopírovanie `sessionStorage` lekcia nevysvetľuje.
- `TabsDemo` ostáva v katalógu, kde ho overuje aj E2E test.
