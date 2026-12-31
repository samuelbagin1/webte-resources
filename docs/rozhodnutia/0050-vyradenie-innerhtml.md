# 0050 · Vyradenie mini konzoly, innerHTML a XSS z lekcie 3.6

Dátum: 2026-12-31 · Stav: prijaté

## Kontext

[PLAN.md, §7](../../PLAN.md) počíta v lekcii 3.6 s porovnaním `innerHTML` a DOM API, s ukážkou XSS a s mini konzolou (P06 s. 13 a 24–27). Mini konzola poznala iba niekoľko príkazov a porovnanie zápisov dokazovalo iba rovnaký výsledok. Autor webu rozhodol, že lekcia má mať jednu krokovanú ukážku tvorby, vkladania a odstránenia prvku.

## Rozhodnutie

Mini konzola, porovnanie dvoch zápisov aj časť o `innerHTML` a XSS sú odstránené a ich obsah sa nepresúva do iných lekcií.

## Dôsledky

- Web nevysvetľuje `innerHTML` ani XSS. Z glosára vypadli oba pojmy, `textContent` vedie na krok 2 ukážky.
- `lab: "console"` a `lab: "markup"` z [ADR 0012](0012-obmedzena-dom-konzola.md) nepoužíva žiadna lekcia, ich scény sú v katalógu a v testoch.

## Súvisiace

- [0012 · Obmedzená DOM konzola a inertný vstup](0012-obmedzena-dom-konzola.md)
- [PLAN.md, §7 Obsah](../../PLAN.md)
