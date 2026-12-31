# 0048 · Vyradenie lekcie Navigácia v strome

Dátum: 2026-12-31 · Stav: prijaté

## Kontext

[PLAN.md, §7.0](../../PLAN.md) počíta s lekciou 3.3 Navigácia v strome (P06 s. 13–17). Autor webu rozhodol, že na webe nemá byť.

## Rozhodnutie

Lekcia je odstránená. Do lekcie [Čo je DOM](../../content/03-dom/02-co-je-dom.mdx) prešli iba dve vety: textové uzly z odsadenia v strome sú, preto `firstChild` môže vrátiť text a prvý prvok vráti `firstElementChild`. Ostatné súbory sa neprečíslujú, rovnako ako v [ADR 0031](0031-vyradenie-scope.md).

## Dôsledky

- Web má 25 lekcií. Adresa `/dom/navigacia/` prestala existovať a staré odkazy skončia na stránke 404.
- Vlastnosti `nextSibling`, `parentNode`, `children` a hodnoty `nodeType` web samostatne nevysvetľuje. Vrstvy rozhraní uzla ([ADR 0030](0030-zlucenie-lekcii.md)) tiež nie.
- Pojmy uzol a textový uzol v glosári odkazujú na lekciu Čo je DOM.
- `DomWalk` a staršie krokované scény o navigácii už žiadna lekcia nepoužíva, ostávajú v katalógu a v testoch.

## Súvisiace

- [PLAN.md, §7 Obsah](../../PLAN.md)
- [ADR 0030](0030-zlucenie-lekcii.md)
