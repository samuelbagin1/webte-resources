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

- **Príkazy:** `npm run dev`, `npm run build`, `npm run test`, `npm run lint`, `npm run typecheck`, `npm run vendor` (pozri [README.md](README.md)).
- **Vrstvy a SRP:** hranice vrstiev kontroluje ESLint (`eslint.config.mjs`), zásady sú v [PLAN.md, §6.14](PLAN.md). Podrobný popis bude v `docs/architektura.md` (pripravuje sa vo F1).
- **UI práca:** skilly a prompty podľa [docs/postup-ui.md](docs/postup-ui.md). Paleta a tokeny: [docs/dizajn.md](docs/dizajn.md).
- **Rozhodnutia:** [docs/rozhodnutia/](docs/rozhodnutia/README.md). Odchýlku od plánu zapíš ako nové ADR.
- **Formátovanie:** nespúšťaj `npm run format` na celý repozitár.
