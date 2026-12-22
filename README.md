# WEBTE Interaktívne

Interaktívny študijný web k predmetu WEBTE: ku každej téme (HTML, CSS, DOM, JavaScript, grafika) ukazuje krok po kroku, čo robí kód a ako mení stránku. Je to statický web (Next.js, shadcn/ui na UI SDK, MDX), ktorý nepotrebuje server.

## Požiadavky

- Node.js 22
- npm

## Príkazy

| Príkaz | Čo robí |
|---|---|
| `npm install` | nainštaluje závislosti a skopíruje Tailwind pre náhľad do `public/vendor/` (`postinstall`) |
| `npm run dev` | vývojový server na `http://localhost:3000`. Pred štartom sa spustí `npm run vendor`. |
| `npm run build` | statický export do `out/`. Pred buildom sa spustí `npm run vendor`. |
| `npm run test` | unit a komponentové testy (Vitest) |
| `npm run e2e` | E2E a prístupnosť (Playwright) nad `out/`; najprv `npm run build` |
| `npm run lint` | ESLint (hranice vrstiev, limity veľkosti, TSDoc pri exportoch) |
| `npm run typecheck` | kontrola typov (`tsc --noEmit`) |
| `npm run new -- css flex-wrap "Flex wrap"` | vytvorí novú lekciu zo šablóny |
| `npm run content:check` | skontroluje frontmatter, číslovanie, scenáre a odkazy v `content/` |
| `npm run budget` | po `npm run build` skontroluje veľkosť JavaScriptu prvého načítania |
| `npm run docs` | prepíše generované časti `docs/` (protokol sandboxu, použitie vizualizérov) |
| `npm run docs:check` | skontroluje, či sú generované časti (aj referencie skillu) aktuálne a relatívne odkazy v `docs/` fungujú |
| `npm run skill` | vygeneruje referencie skillu `webte-tutor` (robí to aj `npm run docs`) |
| `npm run llms` | vytvorí `public/llms.txt` a `llms-full.txt`; beží pred `dev` a `build` |
| `npm run vendor` | skopíruje `@tailwindcss/browser` a zbalí runtime sandboxu (esbuild) do `public/vendor/` |

Ak web nasadzuješ pod podadresár (napr. GitHub Pages), nastav `NEXT_PUBLIC_BASE_PATH`, napríklad `NEXT_PUBLIC_BASE_PATH=/webte npm run build`. Cesty k súborom vo `public/` idú cez `lib/asset.ts`.

Príkaz `npm run format` (Prettier) nespúšťaj na celý repozitár, preformátoval by aj súbory, ktoré s tvojou zmenou nesúvisia.

## Štruktúra

| Cesta | Čo tam je |
|---|---|
| `app/` | stránky a rozloženie (App Router) |
| `components/ui/` | komponenty shadcn nad UI SDK |
| `components/learn/` | komponenty pre lekcie (panel s kódom, sandbox) |
| `components/shell/` | navigácia, domovská stránka, glosár, postup študenta |
| `lib/content/` | objavovanie obsahu: scan, load, schema, tree, scény a glosár |
| `lib/ai/` | údaje a šablóny pre skill a `llms.txt` |
| `skills/webte-tutor/` | skill pre AI asistentov |
| `lib/sandbox/` | iframe sandbox: protokol, most, runtime |
| `content/` | lekcie v MDX, kapitoly sú priečinky |
| `scripts/` | skripty pre `npm run vendor`, `docs`, `new`, `content:check` a `budget` |
| `tests/` | testy a fixtures |
| `docs/` | dokumentácia a ADR |

## Ako pridať lekciu

Lekcia je súbor `.mdx` v priečinku kapitoly v `content/` (napr. `content/02-css/07-tabulka.mdx`). Poradie určuje číselná predpona, kapitola má `_meta.json`. V dev režime sa nový súbor objaví po obnovení stránky. Podrobný postup, frontmatter a zápis scény sú v [docs/obsah.md](docs/obsah.md).

## UI skilly pre AI

Pri práci na vzhľade a pohybe sa používajú skilly z kolekcie `emilkowalski/skills`. Inštalácia:

```bash
npx skills@latest add emilkowalski/skills
```

Kedy ktorý použiť, popisuje [docs/postup-ui.md](docs/postup-ui.md).

## AI asistenti

Skill `webte-tutor` dá asistentovi mapu lekcií a pravidlá, ako vysvetľovať. Inštalácia (repozitár musí byť verejný):

```bash
npx skills add samuelbagin1/webte-resources --skill webte-tutor
```

Web má na to stránku `/pre-ai-asistentov/`, súbory `llms.txt` a nástroje WebMCP. Popis je v [docs/ai.md](docs/ai.md).

## Dokumentácia

- [PLAN.md](PLAN.md): plán projektu
- [docs/architektura.md](docs/architektura.md): vrstvy, tok dát, rozširovanie
- [docs/obsah.md](docs/obsah.md): ako napísať lekciu
- [docs/engine.md](docs/engine.md): API a správanie scény
- [docs/vizualizery.md](docs/vizualizery.md): vizualizéry
- [docs/sandbox-protokol.md](docs/sandbox-protokol.md): správy iframe (generované)
- [docs/testovanie.md](docs/testovanie.md): unit, E2E, axe a CI
- [docs/ai.md](docs/ai.md): skill, `llms.txt`, glosár a WebMCP
- [docs/dizajn.md](docs/dizajn.md): paleta loblolly a tokeny
- [docs/postup-ui.md](docs/postup-ui.md): skilly a prompty pri tvorbe UI
- [docs/rozhodnutia/](docs/rozhodnutia/README.md): ADR, prečo sme zvolili ktoré riešenie
