# 0036 · Prehrávanie: jeden riadok kódu za sekundu

Dátum: 2026-12-29 · Stav: prijaté

## Kontext

Plán určoval 1 200 ms na krok bez ohľadu na to, koľko kódu krok ukazuje. Autor webu chce pri automatickom prehrávaní jednu sekundu na riadok.

## Rozhodnutie

Krok trvá toľko sekúnd, koľko neprázdnych riadkov v kóde zvýrazní, inak pridá, zmení alebo odstráni. Krok bez riadkov trvá sekundu. Pravidlo je v `lib/step/line-time.ts` a používa ho `StepPlayer` aj `PromiseCard`.

## Dôsledky

- Prop `autoplayMs` zanikol, scéna odovzdá `linesAt`.
- Pri CSS scéne rozhoduje záložka CSS; ak v nej krok nič nemení, HTML.
- Kroky s dlhým blokom kódu trvajú dlhšie. Ručný posun počas prehrávania dá novému kroku celý jeho čas.
