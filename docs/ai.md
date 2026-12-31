# AI asistenti

Tu nájdeš, ako vzniká skill `webte-tutor`, na čo je skill `webte-author`, ako vznikajú súbory `llms.txt`, čo smie agent v prehliadači cez WebMCP a ako sa nastaví adresa webu.

## Skill webte-tutor

```text
skills/webte-tutor/
  SKILL.md              ručne písané, okrem bloku s adresou webu
  references/mapa.md    generované: kapitoly, lekcie, cesty, popisy, tagy
  references/<kapitola>.md  generované: zhrnutia, pojmy, scény a kroky s hashmi
  references/glosar.md  generované z content/_glossary.json
```

- `npm run docs` (alebo `npm run skill`) prepíše generované súbory. `npm run docs:check` zlyhá, ak sú zastarané alebo ak v `references/` zostal súbor, ktorý sa už negeneruje.
- Údaje skladá `lib/ai/course.ts` z toho istého stromu obsahu ako web (`lib/content`). Zhrnutie sú odrážky sekcie `## Zhrnutie`. Scény sú značky zo zoznamu `lib/content/scene-tags.ts`; ich kroky sa berú z exportov `.steps.ts`, ktoré lekcia importuje.
- Nový komponent so scénou treba doplniť do `SCENE_TAGS`.

Inštalácia: `npx skills add samuelbagin1/webte-resources --skill webte-tutor`. Repozitár musí byť verejný a skill musí byť vo vetve `main`. Syntax je z [dokumentácie nástroja skills](https://github.com/vercel-labs/skills).

## Skill webte-author

`skills/webte-author/SKILL.md` je postup pre agenta, ktorý pridáva alebo upravuje obsah: rozhodnutia (kapitola, komponent), tvar lekcie, poradie práce, kontroly a časté chyby ([ADR 0027](rozhodnutia/0027-pomoc-pre-agentov-a-autorov.md)). Je celý písaný ručne a pravidlá neopakuje, iba na ne odkazuje do `docs/`. Vedľa neho je `references/komponenty.md`, katalóg hotových komponentov so zápisom a vzorovou lekciou. Potrebuje naklonovaný repozitár, lebo odkazy sú relatívne. Agent pracujúci v repozitári ho nájde cez `AGENTS.md`. Inštalovať sa dá rovnako ako skill pre študentov, keď je vo vetve `main`:

```bash
npx skills add samuelbagin1/webte-resources --skill webte-author
```

`tests/author-skill.test.ts` overuje, že cesty, príkazy `npm`, komponenty a buildery scén uvedené v skille existujú. Overuje aj to, že katalóg má každý komponent, prekrytie a režim scény a že vyradené sú práve tie, ktoré žiadna lekcia nepoužíva. Odkazy a kotvy kontroluje `npm run docs:check`.

## Adresa webu

Adresa webu je na jednom mieste, `SITE_URL` v `lib/site.ts`: celá adresa koreňa vrátane podadresára, bez koncovej lomky. Po jej doplnení spusti `npm run docs`; vyplní sa blok v `SKILL.md`. Referencie obsahujú iba cesty, preto sa nemenia.

## llms.txt

`npm run llms` vytvorí `public/llms.txt` (formát [llmstxt.org](https://llmstxt.org/)) a `public/llms-full.txt`. `llms.txt` má pre agenta, ktorý web nepozná, opis webu, tvar odkazu na krok, nástroje WebMCP (mená a popisy z `lib/agent.ts`), hranice, zoznam lekcií a odkazy na skilly; text je v `lib/ai/llms-guide.ts`. Stránky webu ho ohlasujú v hlavičke cez `<link rel="alternate" type="text/plain">`. Súbory nie sú v gite, lebo odkazy závisia od nastavenia buildu; `npm run dev` a `npm run build` ich vytvoria samy.

| Premenná | Vplyv na odkazy |
|---|---|
| žiadna | úplné adresy z `SITE_URL`; pri prázdnej `SITE_URL` cesty od koreňa, napríklad `/css/box-model/` |
| `NEXT_PUBLIC_BASE_PATH` | musí byť koncom adresy webu; pri prázdnej adrese cesty s podadresárom |
| `NEXT_PUBLIC_SITE_URL` | úplné adresy; prepíše `SITE_URL` a musí sa končiť hodnotou `NEXT_PUBLIC_BASE_PATH` |

## Glosár

`content/_glossary.json` je zoznam položiek `term`, `definition` (jedna veta s bodkou), `lesson` (`kapitola/lekcia`) a voliteľne `step` (`#krok-a-3`). Schéma je v `lib/content/glossary.ts`. `npm run content:check` overí, že lekcia aj krok existujú.

Glosár na webe:

- `/glosar/` (`app/glosar/`) vypíše pojmy v slovenskom abecednom poradí s filtrom a odkazom na lekciu a krok.
- Každý pojem má kotvu `#pojem-<pojem bez diakritiky>` (`termAnchor` v `lib/content/nav.ts`). Premenovaním pojmu sa kotva zmení.
- Vyhľadávanie (`⌘K`) ponúka pojmy, keď je zadaný dotaz; hľadá iba v názve pojmu.
- `<Term>` v lekcii ukáže definíciu ([obsah.md](obsah.md#mdx-komponenty)).

## Nástroje WebMCP

Registrujú sa iba v prehliadači s `document.modelContext.registerTool`. Kód nástrojov sa inde nesťahuje.

| Nástroj | Vstup | Čo robí |
|---|---|---|
| `list_lessons` | | zoznam lekcií |
| `open_lesson` | `path` | otvorí lekciu zo zoznamu |
| `read_step` | | scény stránky: krok, názov, kód platný v kroku, zmeny, vysvetlenie |
| `next_step` | `scene?` | ďalší krok |
| `previous_step` | `scene?` | predchádzajúci krok |
| `go_to_step` | `step`, `scene?` | krok s číslom od 1 |
| `set_code_language` | `language` | `css` alebo `tailwind` |

Hranice:

- Všeobecné nástroje UI SDK (`snapshot`, `query`, `act`) sa neregistrujú ([ADR 0019](rozhodnutia/0019-uzke-nastroje-webmcp.md)).
- Kroky posúva UI SDK bridge. Jeho `allow` povolí iba `next`, `prev` a `goTo` na prehrávači krokov.
- Vstup s neznámym poľom sa odmietne. `open_lesson` prijme iba cestu zo zoznamu.
- Pri scéne s mini konzolou `read_step` nevráti zmeny, lebo môžu obsahovať text používateľa.
- `read_step` číta stránku cez atribúty `data-step-*`, `data-change`, `data-code` a `data-user-input`. Vysvetlenie vráti aj vtedy, keď ho čitateľ skryl prepínačom. Nový vizualizér, do ktorého sa píše text, musí mať `data-user-input`.

Kde to je: `lib/agent.ts` (nástroje), `lib/agent-steps.ts` (bridge), `components/shell/agent/` (registrácia a čítanie stránky).

## Ako to overiť

`tests/glossary.test.ts`, `tests/ai-content.test.ts`, `tests/agent.test.ts`, `tests/author-skill.test.ts`, `tests/components/ai-page.test.tsx` a `tests/e2e/ai.spec.ts`. E2E nahrádza `document.modelContext` vlastným objektom a otvorí z hashu posledný krok každej scény.

## Súvisiace

- [Ako napísať lekciu](obsah.md)
- [Architektúra](architektura.md)
- [ADR 0019: úzke nástroje WebMCP](rozhodnutia/0019-uzke-nastroje-webmcp.md)
