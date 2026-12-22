# 0005 · Paleta loblolly namiesto zinc

Dátum: 2026-12-21 · Stav: nahradené ADR [0024](0024-paleta-modra-a-tepla-siva.md)

## Kontext

Preset `beEgoEQi` používa `zinc`. Zadanie žiada pre UI paletu **loblolly** (50 až 950, mierne modrozelená sivá). Komponenty majú ostať generické a používať iba semantické tokeny.

## Zvážené možnosti

- **A. Zaregistrovať loblolly v `@theme` a prepísať tokeny `:root` a `.dark`.** Komponenty sa nemenia, farby sa menia na jednom mieste.
- **B. Ručne prefarbovať komponenty utilitami `*-loblolly-*`.** Rozptýlené po kóde, `shadcn add` by to prepísal.
- **C. Nechať `zinc`.** Nespĺňa zadanie.

## Rozhodnutie

Variant A. Paleta je v `app/globals.css` ako `--color-loblolly-50` až `-950` (hex, bez konverzie na OKLCH). Mapovanie tokenov je v `docs/dizajn.md`. Dve voľby sa odchyľujú od „zrejmého“ mapovania kvôli kontrastu podľa WCAG:

- `--muted-foreground` je odtieň **600** (svetlý) a 400 (tmavý). Odtieň 500 má na pozadí iba 4.3 : 1, čo je menej ako 4.5 : 1.
- `--input` je odtieň **500** v oboch režimoch. Okraj poľa potrebuje aspoň 3 : 1, odtieň 300 má iba 1.7 : 1.

## Dôsledky

- `shadcn apply` a `shadcn init --force` prepíšu tokeny späť na `zinc`. Po nich treba obnoviť blok `loblolly: mapovanie tokenov` (pozri [dizajn.md](../dizajn.md)).
- Ukážky v iframe používajú štandardnú paletu Tailwindu, loblolly je iba farba aplikácie.
- Kontrolu axe doplníme s Playwrightom vo F1.

## Súvisiace

- [Dizajn systém](../dizajn.md)
- [PLAN.md, §6.12](../../PLAN.md)
