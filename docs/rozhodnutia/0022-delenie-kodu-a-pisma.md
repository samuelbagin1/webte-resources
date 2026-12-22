# 0022 · Delenie kódu podľa vizualizéra a lokálne podmnožiny písiem

Dátum: 2026-12-22 · Stav: prijaté

## Kontext

Všetky lekcie vykresľuje jedna dynamická trasa a jedna mapa MDX komponentov. Každá lekcia preto sťahovala kód všetkých vizualizérov: 466 KiB skriptov po gzipe pri prvom načítaní (domov 270 KiB). Bočný panel prednačítal všetky lekcie, ktoré boli vo výhľade, a písma mali 179 KiB.

## Zvážené možnosti

- **A. Samostatná trasa na lekciu s vlastnými importmi.** Autor by pri každej lekcii udržiaval zoznam komponentov.
- **B. `next/dynamic` pre každý klientský vizualizér v jednom module.** Autor lekcie nerobí nič, rozdelenie sa udržiava na jednom mieste.
- **C. Lenivé časti s hranicou `Suspense`.** Kratšia hydratácia o desiatky milisekúnd, ale zložitejší modul a riziko posunu rozloženia.

## Rozhodnutie

Možnosť B (`components/learn/lazy.tsx`), bez `ssr: false` a bez `loading`: HTML zo servera ostáva v stránke a pri prechode medzi stránkami sa stará stránka drží, kým sa kód nenačíta. K tomu:

- dialóg vyhľadávania sa načíta pri prvom zámere ho otvoriť,
- odkazy v paneli, glosári a mape kapitol sa prednačítajú po prechode ukazovateľom alebo fokusom,
- Shiki sa spustí, keď je panel kódu blízko výhľadu,
- písma sú lokálne podmnožiny Inter (400 až 700, predbežne načítané) a Fira Code (bez prednačítania).

Možnosť C sme zmerali a zamietli: blokovanie hlavného vlákna (CPU 4×) kleslo o 14 až 57 ms na lekciu, čo nestojí za zložitosť.

## Dôsledky

Skripty prvého načítania: domov 263 KiB, lekcia s tabuľkou 380 KiB po gzipe (`npm run budget`). Písma na prvej obrazovke sa zmenšili zo 179 KiB na 37 až 77 KiB.

Nový klientský vizualizér v MDX treba pridať do `lazy.tsx` ([vizualizery.md](../vizualizery.md#ako-pridať-vizualizér)); priamy import odhalí rozpočet v CI. Komponentové testy musia na lenivý komponent počkať (`findByRole`). Spodnú hranicu tvorí Next.js s Reactom a `@ui-sdk/core`, ďalšie delenie vizualizérov ju neznižuje.
