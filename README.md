# WEBTE Interaktívne

Interaktívny študijný web k predmetu WEBTE: ku každej téme (HTML, CSS, DOM, JavaScript, grafika) ukazuje krok po kroku, čo robí kód a ako mení stránku. Je to statický web (Next.js, shadcn/ui na UI SDK, MDX), ktorý nepotrebuje server.

## Požiadavky

- Node.js 22 (rovnaká verzia ako v CI)
- npm

## Prvé spustenie

```bash
npm install
npm run dev                        # http://localhost:3000
npx playwright install chromium    # raz, iba pre E2E testy
```

## Príkazy

| Príkaz | Čo robí |
|---|---|
| `npm install` | nainštaluje závislosti a skopíruje Tailwind pre náhľad do `public/vendor/` (`postinstall`) |
| `npm run dev` | vývojový server na `http://localhost:3000`. Pred štartom sa spustia `npm run vendor` a `npm run llms`. |
| `npm run build` | statický export do `out/`. Pred buildom sa spustia `npm run vendor` a `npm run llms`. |
| `npm run test` | unit a komponentové testy (Vitest) |
| `npm run e2e` | E2E a prístupnosť (Playwright) nad `out/`; najprv `npm run build` bez `NEXT_PUBLIC_BASE_PATH` |
| `npm run e2e:full` | build a E2E naraz |
| `npm run lint` | ESLint (hranice vrstiev, limity veľkosti, TSDoc pri exportoch) |
| `npm run typecheck` | kontrola typov (`tsc --noEmit`) |
| `npm run new -- css flex-wrap "Flex wrap"` | vytvorí novú lekciu zo šablóny |
| `npm run content:check` | skontroluje frontmatter, číslovanie, scenáre a odkazy v `content/` |
| `npm run budget` | po `npm run build` skontroluje veľkosť JavaScriptu prvého načítania |
| `npm run export:check` | po `npm run build` skontroluje, či odkazy a súbory v `out/` existujú a ležia pod podadresárom |
| `npm run docs` | prepíše generované časti `docs/` (protokol sandboxu, použitie vizualizérov) |
| `npm run docs:check` | skontroluje, či sú generované časti (aj referencie skillu) aktuálne a relatívne odkazy a kotvy v dokumentácii fungujú |
| `npm run skill` | vygeneruje referencie skillu `webte-tutor` (robí to aj `npm run docs`) |
| `npm run llms` | vytvorí `public/llms.txt` a `llms-full.txt`; beží pred `dev` a `build` |
| `npm run vendor` | skopíruje `@tailwindcss/browser` a zbalí runtime sandboxu (esbuild) do `public/vendor/` |

## Nasadenie

Web sa publikuje na GitHub Pages z vetvy `main` po úspešnom CI. Jednorazové nastavenie, ručné publikovanie, návrat na staršiu verziu a školský server sú v [docs/nasadenie.md](docs/nasadenie.md). Pod podadresárom sa web zostavuje s `NEXT_PUBLIC_BASE_PATH`; cesty k súborom vo `public/` idú cez `lib/asset.ts`.

Príkaz `npm run format` (Prettier) nespúšťaj na celý repozitár, preformátoval by aj súbory, ktoré s tvojou zmenou nesúvisia.

## Štruktúra

| Cesta | Čo tam je |
|---|---|
| `app/` | stránky a rozloženie (App Router) |
| `components/ui/` | komponenty shadcn nad UI SDK |
| `components/learn/` | komponenty pre lekcie: scény, panel s kódom, vizualizéry, sandbox |
| `components/mdx/` | komponenty dostupné v lekciách bez importu |
| `components/shell/` | navigácia, domovská stránka, glosár, postup študenta |
| `lib/content/` | objavovanie obsahu: scan, load, schema, tree, scény a glosár |
| `lib/scenario/` | buildery scén, ktoré používajú lekcie |
| `lib/diff/` | riadky panelu „Čo sa zmenilo“ |
| `lib/ai/` | údaje a šablóny pre skill a `llms.txt` |
| `skills/webte-tutor/` | skill pre AI asistentov študentov |
| `skills/webte-author/` | skill na pridávanie obsahu |
| `lib/sandbox/` | iframe sandbox: protokol, most, runtime |
| `content/` | lekcie v MDX, kapitoly sú priečinky |
| `public/` | statické súbory, napríklad ukážkové `api/` |
| `scripts/` | skripty príkazov `npm run` a statický server `serve-out.mjs` |
| `tests/` | testy a fixtures |
| `docs/` | dokumentácia a ADR |
| `.github/workflows/` | CI (`ci.yml`) a nasadenie (`deploy.yml`) |

## Ako pridať lekciu

Lekcia je súbor `.mdx` v priečinku kapitoly v `content/` (napr. `content/02-css/07-tabulka.mdx`). Poradie určuje číselná predpona, kapitola má `_meta.json`. V dev režime sa nový súbor objaví po obnovení stránky. Podrobný postup, frontmatter a zápis scény sú v [docs/obsah.md](docs/obsah.md), postup pre AI agenta v [skills/webte-author](skills/webte-author/SKILL.md).

## Prepínače lekcie

„Vysvetlenie“ v hornej lište lekcie skryje text, zhrnutie, ťahák a vysvetlenia krokov; ostane popis lekcie a ukážky ([ADR 0029](docs/rozhodnutia/0029-prepinac-vysvetleni.md)). Rovnako sa pamätá zbalenie bočného panela.

Na konci lekcie je kvíz „Over sa“. Prepínač „Testovanie“ v hornej lište lekcie kvízy skryje alebo ukáže vo všetkých lekciách; voľba sa pamätá v tomto prehliadači ([ADR 0026](docs/rozhodnutia/0026-prepinac-testovania.md)).

## AI asistenti

Skill `webte-tutor` dá asistentovi mapu lekcií a pravidlá, ako vysvetľovať. Inštalácia (repozitár musí byť verejný a skill musí byť vo vetve `main`):

```bash
npx skills add samuelbagin1/webte-resources --skill webte-tutor
```

Web má na to stránku `/pre-ai-asistentov/`, súbory [llms.txt](https://samuelbagin1.github.io/webte-resources/llms.txt) a nástroje WebMCP. Popis je v [docs/ai.md](docs/ai.md).

Pridávanie obsahu s asistentom vedie skill [webte-author](skills/webte-author/SKILL.md).

## Dokumentácia

- [PLAN.md](PLAN.md): plán projektu
- [docs/architektura.md](docs/architektura.md): vrstvy, tok dát, rozširovanie
- [docs/obsah.md](docs/obsah.md): ako napísať lekciu
- [docs/engine.md](docs/engine.md): API a správanie scény
- [docs/vizualizery.md](docs/vizualizery.md): vizualizéry
- [docs/sandbox-protokol.md](docs/sandbox-protokol.md): správy iframe (generované)
- [docs/testovanie.md](docs/testovanie.md): unit, E2E, axe a CI
- [docs/ai.md](docs/ai.md): skill, `llms.txt`, glosár a WebMCP
- [docs/nasadenie.md](docs/nasadenie.md): GitHub Pages a školský server
- [docs/dizajn.md](docs/dizajn.md): paleta loblolly a tokeny
- [docs/postup-ui.md](docs/postup-ui.md): skilly pre AI a prompty pri tvorbe UI
- [docs/rozhodnutia/](docs/rozhodnutia/README.md): ADR, prečo sme zvolili ktoré riešenie
