<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Projekt WEBTE Interaktívne

Statický web (Next.js, shadcn/ui na UI SDK, MDX). Dokumentácia je po slovensky a píše sa v tom istom commite ako kód.

### Príkazy

`npm run dev`, `npm run build`, `npm run test`, `npm run lint` (0 chýb, 0 varovaní), `npm run typecheck`, `npm run e2e` (potrebuje predtým `npm run build`), `npm run docs`, `npm run docs:check`, `npm run new`, `npm run content:check`, `npm run budget`, `npm run export:check`, `npm run vendor`. Popis je v [README.md](README.md).

### Vrstvy (SRP)

`app/` → `components/` → `lib/`. `lib/` je čistá logika bez Reactu. Vizualizéry v `components/learn/` dostávajú stav v props a nepoznajú sandbox. `content/` importuje iba `@/lib/scenario/*` a `@/components/mdx/*`. Hranice stráži ESLint (`eslint.config.mjs`), popis je v [docs/architektura.md](docs/architektura.md), zásady v [PLAN.md, §6.14](PLAN.md).

### Kde čo je

- [skills/webte-author/SKILL.md](skills/webte-author/SKILL.md): postup pri pridávaní alebo úprave lekcie, kapitoly, témy, scény alebo vizualizéra. Pred takou úlohou ho prečítaj.
- [skills/webte-author/references/komponenty.md](skills/webte-author/references/komponenty.md): katalóg hotových komponentov a zobrazovačov so zápisom a vzorovou lekciou. Lekciu skladaj z nich, nový komponent píš, až keď žiadny nestačí.
- [docs/obsah.md](docs/obsah.md): ako napísať lekciu.
- [docs/engine.md](docs/engine.md): `Scene`, `StepPlayer`, `CodePanel`, panel zmien, sandbox.
- [docs/testovanie.md](docs/testovanie.md): unit, E2E, axe, CI.
- [docs/vizualizery.md](docs/vizualizery.md): vizualizéry a postup, ako pridať nový.
- [docs/nasadenie.md](docs/nasadenie.md): GitHub Pages a školský server.
- [docs/ai.md](docs/ai.md): skill `webte-tutor`, `llms.txt`, glosár a nástroje WebMCP. Súbory v `skills/webte-tutor/references/` sú generované (`npm run docs`).
- [docs/postup-ui.md](docs/postup-ui.md): skilly a prompty pri práci na UI. Paleta a tokeny: [docs/dizajn.md](docs/dizajn.md).
- [docs/rozhodnutia/](docs/rozhodnutia/README.md): ADR. Odchýlku od plánu zapíš ako nové ADR.

### Pravidlá

- Nespúšťaj `npm run format` na celý repozitár.
- `components/ui/` generuje shadcn CLI, ručne sa neupravuje (výnimka: `aria-label` posuvníka v `slider.tsx`).
- Kvízy (`Quiz`, `OrderQuiz`, `PredictCard`) ostávajú v súboroch lekcií, web ich nevykreslí. V texte na ne neodkazuj.
- Automatické prehrávanie: jeden riadok kódu trvá jednu sekundu. Každá ukážka použije `stepMs` z `lib/step/line-time.ts`, nie vlastný čas.
- Po zmene protokolu sandboxu alebo lekcií spusti `npm run docs`.
