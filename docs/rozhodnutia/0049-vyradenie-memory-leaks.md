# 0049 · Vyradenie lekcie Memory leaks

Dátum: 2026-12-31 · Stav: prijaté

## Kontext

[PLAN.md, §7.0](../../PLAN.md) počíta s lekciou 3.8 Memory leaks (P04 s. 10–15). Autor webu rozhodol, že na webe nemá byť.

## Rozhodnutie

Lekcia je odstránená celá a jej obsah sa nepresúva do iných lekcií.

## Dôsledky

- Web má 24 lekcií. Adresa `/dom/memory-leaks/` prestala existovať a staré odkazy skončia na stránke 404.
- Garbage collector, štyri typické úniky a heap snapshot v DevTools web nevysvetľuje.
- Z glosára vypadli pojmy garbage collection, memory leak a closure.
- `ReachDiagram`, `LeakDemo`, `HolderPath`, `RetainedMeter` a krokovanú ukážku dosiahnuteľnosti už žiadna lekcia nepoužíva, ostávajú v katalógu a v testoch.

## Súvisiace

- [PLAN.md, §7 Obsah](../../PLAN.md)
- [ADR 0031](0031-vyradenie-scope.md)
