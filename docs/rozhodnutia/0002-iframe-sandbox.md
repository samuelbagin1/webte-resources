# 0002 · Iframe sandbox a správy cez postMessage

Dátum: 2026-12-21 · Stav: prijaté

## Kontext

Lekcie ukazujú výsledok kódu (HTML, CSS, Tailwind, DOM) a zároveň čo sa zmenilo. Náhľad musí mať čisté predvolené štýly prehliadača, vlastný `document` a nesmie do neho zasahovať CSS aplikácie. Panel „Čo sa zmenilo“ má ukazovať skutočné hodnoty (`getComputedStyle`, rozmery).

## Zvážené možnosti

- **A. `<iframe srcdoc sandbox="allow-scripts">` a most cez postMessage.** Skutočne čisté prostredie, z iframe sa dajú čítať skutočné hodnoty. Cena: komunikácia cez správy.
- **B. Shadow DOM.** Zdieľa `document`, takže ukážky DOM by klamali a predvolené štýly sa správajú inak.
- **C. Renderovať priamo v aplikácii.** Preflight Tailwindu aplikácie by zničil ukážky vanilla CSS.

## Rozhodnutie

Variant A, **bez** `allow-same-origin`. Iframe má opaque origin, takže kód lekcie nemá prístup k aplikácii. Komunikácia ide cez typovaný protokol v `lib/sandbox/protocol.ts` (`zod/mini`), ktorý zdieľa rodič (`bridge.ts`, `client.ts`) aj iframe (`runtime/`). Správy rodič → iframe: `ping`, `render`, `patch-css`, `set-classes`, `highlight`, `query`, `measure`. Správy iframe → rodič: `ready`, `result` (s voliteľným `count`, `paths`, `boxes`), `changes`, `error`, `click`, `size`. Rodič používa typované volania z `lib/sandbox/client.ts` (`render`, `patchCss`, `setClasses`, `highlight`, `query`, `measure`) a odber `on` pre `click` a `size`.

Vstupné skripty sandboxu sa do iframe nevkladajú inline. Výnimku pre dôveryhodný skript lekcie v správe `render` popisuje [ADR 0010](0010-siet-a-skript-v-nahlade.md). `lib/sandbox/srcdoc.ts` skladá dokument, ktorý načíta `/vendor/sandbox-runtime.js` a voliteľne `/vendor/tailwind-browser.js`. Runtime sa zabalí esbuildom (`scripts/build-runtime.mjs`) do jedného IIFE súboru v `public/vendor/`. Tailwind v prehliadači (`@tailwindcss/browser`) sa kopíruje tam istým skriptom (`scripts/copy-vendor.mjs`).

Prečo takto:

- **Statický export:** žiadny server, súbory v `public/` sa jednoducho nasadia a fungujú offline aj s `basePath` (cesty idú cez `lib/asset.ts`).
- **Turbopack:** runtime potrebuje samostatný skript pre iframe, čo bundler Next nevie vyrobiť, preto ho zbaľuje esbuild pred `dev` aj `build`.
- **Typovaný spoločný protokol:** rodič aj runtime importujú tie isté schémy, takže správy sa nemôžu rozísť.

## Dôsledky

- **Veľkosť runtime-u:** pôvodne ~455 KB, lebo zbalil celé `zod`. Protokol teraz používa `zod/mini` (tá istá knižnica a tie isté schémy, ale stromovo vyskladateľná), takže `public/vendor/sandbox-runtime.js` má ~27 KB aj so všetkými handlermi. Ručne písaný validátor sme nezvolili, lebo by znamenal druhý zdroj pravdy a test zhody; `zod/mini` zachová jeden protokol a odvodené typy.
- Runtime a Tailwind sa generujú z `npm run vendor`, pred `dev` a `build` sa spúšťajú automaticky (`predev`, `prebuild`).
- Dočasné demo `app/spike/` je odstránené (F1). Správy sandboxu overujú `tests/sandbox-*.test.ts`, použitie v praxi ukazuje lekcia 2.7.

## Súvisiace

- [PLAN.md, §3.3 a §6.8](../../PLAN.md)
- [0003 · Trace s overením](0003-trace-s-overenim.md)
