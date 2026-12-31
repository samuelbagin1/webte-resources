# 0031 · Vyradenie lekcie Scope a closures

Dátum: 2026-12-29 · Stav: prijaté

## Kontext

[PLAN.md, §7.0](../../PLAN.md) počíta s lekciou 4.2 Scope a closures (P05 s. 7, 12–14). Autor webu rozhodol, že na webe nemá byť.

## Rozhodnutie

Lekcia je odstránená celá a jej obsah sa nepresúva do iných lekcií. Ostatné súbory sa neprečíslujú, rovnako ako v [ADR 0030](0030-zlucenie-lekcii.md).

## Dôsledky

- Web má 27 lekcií. Adresa `/javascript/scope/` prestala existovať a staré odkazy skončia na stránke 404.
- Porovnanie `var`, `let` a `const`, temporal dead zone a cyklus so `setTimeout` web nevysvetľuje.
- Z glosára vypadli pojmy scope a temporal dead zone. Pojem closure ostal, lebo ho používala lekcia Memory leaks; s ňou neskôr vypadol aj on ([ADR 0049](0049-vyradenie-memory-leaks.md)).
- `ScopeDiagram` a `scopeView` už žiadna lekcia nepoužíva, ostávajú iba v katalógu a v testoch.
