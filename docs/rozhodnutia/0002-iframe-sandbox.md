# 0002 · Iframe sandbox a správy cez postMessage

Dátum: 2026-12-21 · Stav: prijaté

## Kontext

Lekcie ukazujú výsledok kódu (HTML, CSS, Tailwind, DOM) a zároveň čo sa zmenilo. Náhľad musí mať čisté predvolené štýly prehliadača, vlastný `document` a nesmie do neho zasahovať CSS aplikácie. Panel „Čo sa zmenilo“ má ukazovať skutočné hodnoty (`getComputedStyle`, rozmery).

## Zvážené možnosti

- **A. `<iframe srcdoc sandbox="allow-scripts">` a most cez postMessage.** Skutočne čisté prostredie, z iframe sa dajú čítať skutočné hodnoty. Cena: komunikácia cez správy.
- **B. Shadow DOM.** Zdieľa `document`, takže ukážky DOM by klamali a predvolené štýly sa správajú inak.
- **C. Renderovať priamo v aplikácii.** Preflight Tailwindu aplikácie by zničil ukážky vanilla CSS.

## Rozhodnutie

Variant A, **bez** `allow-same-origin`. Iframe má opaque origin, takže kód lekcie nemá prístup k aplikácii. Komunikácia ide cez typovaný protokol v `lib/sandbox/protocol.ts` (`zod`), ktorý zdieľa rodič (`bridge.ts`) aj iframe (`runtime/`). Správy rodič → iframe: `ping`, `render`, `patch-css`. Správy iframe → rodič: `ready`, `result`, `changes`, `error`.

Skripty do iframe sa nevkladajú inline. `lib/sandbox/srcdoc.ts` skladá dokument, ktorý načíta `/vendor/sandbox-runtime.js` a voliteľne `/vendor/tailwind-browser.js`. Runtime sa zabalí esbuildom (`scripts/build-runtime.mjs`) do jedného IIFE súboru v `public/vendor/`. Tailwind v prehliadači (`@tailwindcss/browser`) sa kopíruje tam istým skriptom (`scripts/copy-vendor.mjs`).

Prečo takto:

- **Statický export:** žiadny server, súbory v `public/` sa jednoducho nasadia a fungujú offline aj s `basePath` (cesty idú cez `lib/asset.ts`).
- **Turbopack:** runtime potrebuje samostatný skript pre iframe, čo bundler Next nevie vyrobiť, preto ho zbaľuje esbuild pred `dev` aj `build`.
- **Typovaný spoločný protokol:** rodič aj runtime importujú tie isté schémy, takže správy sa nemôžu rozísť.

## Dôsledky

- `public/vendor/sandbox-runtime.js` má ~455 KB, lebo zbalí celé `zod`. Následná úloha vo F1: prejsť na `zod/mini` alebo ľahšiu validáciu v runtime.
- Runtime a Tailwind sa generujú z `npm run vendor`, pred `dev` a `build` sa spúšťajú automaticky (`predev`, `prebuild`).
- Demo `app/spike/` je dočasné a vo F1 sa odstráni.

## Súvisiace

- [PLAN.md, §3.3 a §6.8](../../PLAN.md)
- [0003 · Trace s overením](0003-trace-s-overenim.md)
