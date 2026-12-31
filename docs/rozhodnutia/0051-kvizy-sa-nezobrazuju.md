# 0051 · Kvízy sa na webe nezobrazujú

Dátum: 2026-12-31 · Stav: prijaté; nahrádza [ADR 0026](0026-prepinac-testovania.md) a mení [ADR 0020](0020-postup-studenta.md)

## Kontext

Vlastník projektu nechce na webe žiadne testovanie: ani kvíz „Over sa“, ani zoraďovanie fáz udalosti, ani prepínač „Testovanie“. Otázky majú ostať v súboroch lekcií.

## Zvážené možnosti

- **A. Skryť kvízy cez CSS, ako pri vypnutom prepínači.** Otázky aj odpovede by ostali v HTML a kód kvízu by sa ďalej sťahoval.
- **B. Zmazať značky z lekcií.** Otázky by neboli pri lekcii a ich návrat by znamenal úpravu každého súboru.
- **C. V mape MDX komponentov nahradiť cvičenia komponentom, ktorý nič nevykreslí.** Lekcie sa nemenia.

## Rozhodnutie

C. `components/mdx/exercises.ts` priradí značkám `Quiz`, `OrderQuiz` a `PredictCard` serverový komponent, ktorý vráti `null`. Prepínač „Testovanie“, jeho atribút aj štýl sú odstránené. `content:check` otázky ďalej kontroluje a šablóna novej lekcie ich obsahuje.

## Dôsledky

- Otázky nie sú v HTML stránky ani v dátach, ktoré prehliadač stiahne.
- Lekcia sa nedá dokončiť, ostane navštívená. Lekcie dokončené skôr si označenie nechajú.
- Komponenty kvízov ostávajú v katalógu s testami. Zobrazenie sa vráti tak, že sa v `components/learn/lazy.tsx` pridajú ich lenivé importy a v `exercises.ts` nahradia `hidden`.
- `tests/exercises.test.ts` stráži, že cvičenia nič nevykreslia a každá lekcia má kvíz; `tests/e2e/lessons.spec.ts` overí stránku každej lekcie.
