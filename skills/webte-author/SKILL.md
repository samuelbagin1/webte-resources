---
name: webte-author
description: "Použi pri práci v repozitári WEBTE Interaktívne (webte-resources), keď treba pridať alebo upraviť obsah či časť webu: lekciu, kapitolu, novú tému alebo látku, krokovanú scénu, kvíz, pojem glosára alebo vizualizér. Príklady požiadaviek: „pridaj lekciu o ...“, „doplň na stránku tému ...“, „add a new topic or lesson“, „new visualizer“. Použi aj pri úprave ukážky v lekcii („navrhni, čo zlepšiť v lekcii ...“). Nie je na vysvetľovanie látky študentovi, na to je skill webte-tutor."
---

# WEBTE autor

Postup, ako pridať obsah tak, aby web fungoval a ostal konzistentný. Pravidlá sú v `docs/`; tento súbor určuje poradie práce a rozhodnutia. Keď sa líši od kódu, platí kód a dokumentáciu oprav.

Potrebuje naklonovaný repozitár. Príkazy sa spúšťajú v jeho koreni.

## Pred začiatkom

1. Prečítaj [AGENTS.md](../../AGENTS.md). Next.js v tomto projekte sa líši od staršieho; pri zmene kódu v `app/` čítaj príslušný návod v `node_modules/next/dist/docs/`.
2. Prečítaj jednu existujúcu lekciu toho istého druhu scény (`content/`, zoznam použití je vo [vizualizery.md](../../docs/vizualizery.md#použitie-v-lekciách)).
3. `npm install`, ak chýba `node_modules`.

## Rozhodnutia

**Kam patrí obsah**

| Situácia | Postup |
|---|---|
| téma patrí do existujúcej kapitoly | nová lekcia cez `npm run new` |
| doplnenie k téme existujúcej lekcie | nová scéna alebo sekcia v jej `.mdx` |
| samostatná oblasť, ktorá do kapitol nepatrí | [nová kapitola](../../docs/obsah.md#nová-kapitola), potom lekcia |

**Ktorý komponent**

Lekcia sa skladá z hotových komponentov. Skôr než napíšeš prvý krok:

1. Prečítaj [katalóg komponentov](references/komponenty.md). Podľa toho, čo chceš ukázať, určí značku, builder, zobrazovač (`overlay`, `lab`, `view`) a lekciu, ktorá je vzorom.
2. Otvor vzor a prevezmi jeho tvar.
3. Komponenty zo sekcie „Vyradené“ dal používateľ väčšinou z lekcií odstrániť. Použi ich, iba keď si ich vypýta.
4. Keď nesedí nič, povedz to používateľovi a až potom píš [nový vizualizér](#nový-vizualizér).

Rýchla voľba:

| Čo chcem ukázať | Komponent v MDX | Scenár |
|---|---|---|
| ako CSS alebo Tailwind mení vzhľad | `<Scene>` | `cssScenario` |
| úpravy hodnôt bez krokov | `<Playground>` | `cssPlayground` |
| JavaScript nad dokumentom, udalosti | `<DomScene>` | `domScenario` |
| strom dokumentu bez krokov | `<DomOverview>` | `domOverview` |
| cestu od HTML k vykresleniu | `<RenderingScene>` | `renderingScenario` |
| beh JavaScriptu: pamäť, event loop, callbacky | `<TraceScene>`, `<TraceSnippets>` | `traceScenario` |
| požiadavku na server a iný stav, ktorý sa vo `vm` nedá spustiť | `<ModelScene>`, `<ModelSnippets>` | `modelScenario` |
| dva zápisy toho istého postupu | `<LinkedCode>` | `linkedCode` |
| SVG a canvas s kódmi vedľa seba | `<ModelScene>` | `compareScenario` |
| localStorage, sessionStorage, cookies | `<StorageSnippets>` | `storageScenario` |
| kreslenie na canvas | `<CanvasScene>`, `<CanvasPlayground>` | `canvasScenario` |

## Tvar lekcie

Lekcia má tieto časti v tomto poradí:

1. **Úvod:** 1 až 2 vety, čo to je a načo to slúži, pre čitateľa, ktorý pojem vidí prvýkrát. Pri viacerých metódach alebo hodnotách pokračuje krátkou tabuľkou.
2. **Ukážky:** každá má vlastný nadpis `##`, ktorý hovorí, čo sa v nej mení, a pod ním pokyn, čo má čitateľ urobiť alebo sledovať. Potom nasleduje komponent. Jediná ukážka lekcie nadpis nepotrebuje.
3. **Zhrnutie:** 3 až 5 odrážok.
4. **Kvíz a ťahák.** Kvíz ostáva iba v súbore, web ho nevykreslí ([ADR 0051](../../docs/rozhodnutia/0051-kvizy-sa-nezobrazuju.md)).

Dobrá ukážka:

- je malá skutočná stránka (zoznam úloh, formulár, karta), na ktorej je výsledok kódu hneď vidieť,
- drží jednu myšlienku a jedny dáta od prvého kroku po posledný,
- má kód s riadkami do 40 znakov, HTML po jednom prvku na riadok a text v náhľade čiernou farbou (`color: black`),
- má v každom kroku neprázdny panel „Čo sa zmenilo“ a hodnoty v ňom sedia s tým, čo robí kód,
- má `explain`, ktorý povie, čo kód urobil, prečo a kam má čitateľ kliknúť, a spomenie iba to, čo je v kroku vidieť.

## Nová lekcia

1. `npm run new -- <kapitola> <slug> "Názov lekcie"`. Vytvorí `content/NN-kapitola/NN-slug.mdx` a `NN-slug.steps.ts` s CSS scénou v dvoch stĺpcoch. Lekcia dostane číslo na konci kapitoly; poradie zmeníš číslom v názvoch oboch súborov. Pri inom druhu scény prepíš celý `.steps.ts` aj značku `<Scene>`.
2. Vyplň [frontmatter](../../docs/obsah.md#frontmatter): `description`, `tags` (šablóna ich nemá, používa ich vyhľadávanie a `llms-full.txt`), `lecture` a `slides` (šablóna ich nechá zakomentované). Zdroje a prácu so slajdmi urč podľa [zdrojov a autorských práv](../../docs/obsah.md#zdroje-a-autorské-práva).
3. Napíš kroky podľa vzoru z katalógu: jedna zmena na krok, 3 až 9 krokov, `explain` 1 až 2 vety ([štýl](../../docs/obsah.md#ako-písať-explain)), každý krok s riadkom v paneli „Čo sa zmenilo“ ([watch](../../docs/obsah.md#watch-a-panel-zmien)). Keď krok nemení sledovanú vlastnosť (napríklad iba deklaruje premennú), zapíš mu ručné `changes` ([polia kroku](../../docs/obsah.md#polia-kroku)).
4. CSS scénu vlož s `columns` (vľavo HTML s CSS, vpravo HTML s Tailwindom). Každému kroku daj `tw` a porovnaj oba zápisy ([zhoda CSS a Tailwind](../../docs/obsah.md#zhoda-záložiek-css-a-tailwind)). Žiadny test zhodu vzhľadu nekontroluje, treba ju pozrieť v prehliadači.
5. Pridaj `## Zhrnutie` s 3 až 5 odrážkami (z nich vzniká `llms-full.txt` a referencie skillu), `<Quiz>` s 3 až 5 otázkami a `<Cheatsheet>`. Na kvíz v texte neodkazuj, čitateľ ho nevidí. Prepíš všetky `TODO` zo šablóny; `content:check` ich nehlási. Otázky do krokov scén nepatria ([ADR 0028](../../docs/rozhodnutia/0028-rozlozenie-ukazky.md)). Text si čitateľ môže vypnúť, preto nech je ukážka zrozumiteľná z [nadpisu](../../docs/obsah.md#čo-skryje-prepínač-vysvetlenie).
6. Text píš po slovensky, vecne: príčina a efekt, bez príbehov, postáv a metafor. Technické názvy ako `kód`.
7. Nové pojmy zapíš do `content/_glossary.json` ([tvar](../../docs/ai.md#glosár)). Pojem z inej kapitoly označ pri prvom použití `<Term>`.
8. Kresba na karte lekcie je nepovinná, bez nej sa použije ikona kapitoly ([kresba](../../docs/obsah.md#kresba-na-karte-lekcie)).
9. Lekciu doplň do tabuľky v [TODO.md](../../TODO.md). Odchýlku od osnovy zapíš do [PLAN.md](../../PLAN.md) k lekcii ako „**Zmena:**“, väčšie rozhodnutie ako [ADR](../../docs/rozhodnutia/README.md).

Prístupnosť: tabuľka má `th` a `caption`, oblasť s vodorovným posunom má `tabIndex={0}` a prístupný názov, farba nikdy nie je jediná informácia, pohyb rešpektuje `prefers-reduced-motion`. Stránka sa musí zmestiť do šírky 360 px.

## Úprava existujúcej lekcie

- Najprv prejdi každý krok v prehliadači a porovnaj kód, náhľad, „Čo sa zmenilo“ a vysvetlenie. Až potom navrhuj zmeny.
- Zmena id scény alebo počtu krokov mení odkazy `#krok-…`. Oprav ich v `content/_glossary.json` a v `tests/`.
- Vyradený komponent ani jeho testy nemaž. Scenár presuň do `tests/fixtures/scenarios/` a v katalógu komponentov ho presuň do sekcie „Vyradené“.

## Nový vizualizér

Iba ak žiadny existujúci nestačí. Postup je v [ako pridať vizualizér](../../docs/vizualizery.md#ako-pridať-vizualizér) (katalóg, `components/learn/lazy.tsx`, `VISUALIZERS`). Vrstvy a zakázané importy sú v [architektura.md](../../docs/architektura.md#vrstvy-a-smer-importov), farby a tokeny v [dizajn.md](../../docs/dizajn.md). Vizualizér so vstupom od používateľa musí mať `data-user-input` ([WebMCP](../../docs/ai.md#nástroje-webmcp)). Nový komponent s krokovanou scénou doplň do `lib/content/scene-tags.ts` a každý nový komponent do [katalógu](references/komponenty.md). Automatické prehrávanie používa `stepMs` z `lib/step/line-time.ts` (jeden riadok kódu za sekundu). Po zmene `lib/sandbox/` spusti `npm run vendor`, inak bežiaci server používa starý náhľad. Súbor má najviac 250 riadkov. `components/ui/` sa ručne neupravuje. Nové rozhodnutie zapíš ako [ADR](../../docs/rozhodnutia/README.md).

## Testy

- Lekcia dostane E2E test sama ([ako sa nachádzajú lekcie](../../docs/testovanie.md#ako-sa-nachádzajú-lekcie)).
- Trace scéna a nový pojem narážajú na [testy s pevným počtom](../../docs/testovanie.md#testy-s-pevným-počtom); prečítaj ich skôr, ako budeš upravovať test.
- Nová logika v `lib/` a nový vizualizér potrebujú vlastný test ([testovanie.md](../../docs/testovanie.md)).
- Test neoslabuj a pravidlá lintu a axe nevypínaj.

## Hotovo

Spusti v tomto poradí, každý príkaz musí prejsť:

```bash
npm run content:check   # 0 chýb aj 0 upozornení k tvojej lekcii
npm run docs            # prepíše docs/ a skills/webte-tutor/references/; zmeny patria do commitu
npm run docs:check
npm run typecheck
npm run lint            # 0 chýb, 0 varovaní
npm run test
npm run build           # vytvorí aj llms.txt
npm run budget
npm run export:check
npm run e2e             # po builde bez NEXT_PUBLIC_BASE_PATH
```

Jednu lekciu overíš rýchlo príkazom `npx playwright test tests/e2e/lessons.spec.ts -g "Názov lekcie"`; pred odovzdaním aj tak prejde celý E2E (lokálne alebo v CI). Potom lekciu pozri cez `npm run dev` (ak server už beží, použi ho): všetky kroky, oba stĺpce kódu, klikanie v náhľade, klávesnica, úzka šírka, tmavý režim. Zoznam podmienok je v [hotová lekcia](../../docs/obsah.md#hotová-lekcia).

Nahlás, čo si spustil a s akým výsledkom. Nespustenú kontrolu neuvádzaj ako úspešnú.

## Publikovanie

Commit a push rob, iba keď to používateľ chce. Nasadí sa až po zlúčení do `main` a úspešnom CI ([nasadenie.md](../../docs/nasadenie.md#ako-funguje-nasadenie)).

## Časté chyby

| Chyba | Ako sa prejaví | Kontrola |
|---|---|---|
| GFM tabuľka v `.mdx` | build obsahu zlyhá | `npm run content:check` |
| nový komponent, hoci podobný existuje | dva zobrazovače na to isté | [katalóg komponentov](references/komponenty.md) |
| CSS scéna bez `columns` | chýba Tailwind vedľa CSS | pohľad v prehliadači |
| krok bez `tw`, hoci iné ho majú | záložka Tailwind sa líši od CSS | `npm run content:check` |
| krok bez `watch` a `changes` | prázdny panel zmien | upozornenie v `npm run content:check` |
| `TODO` zo šablóny ostalo v lekcii | text je na webe aj v `llms.txt` | `grep -rn "TODO" content` |
| nová kapitola chýba v `skills/webte-tutor/SKILL.md` | asistent študenta nevie o jej referencii | `npm run test` |
| zmenená lekcia bez `npm run docs` | zastarané referencie skillu | `npm run docs:check` |
| import z `components/` alebo `lib/` mimo `lib/scenario` v `.steps.ts` | chyba vrstiev | `npm run lint` |
| priamy import klientského komponentu do `components/mdx/index.ts` | väčší JavaScript každej lekcie | `npm run budget` |
| `[text]({premenna})` v MDX | nefunkčný odkaz | `npm run content:check` |
| cesta k súboru z `public/` bez `asset()` | na GitHub Pages 404 | `npm run export:check` s [podadresárom](../../docs/nasadenie.md#skúška-podadresára-na-vlastnom-počítači) |
| ručná úprava `llms.txt` alebo `references/` | pri ďalšom generovaní sa stratí | uprav generátor alebo obsah |

## AGENTS.md alebo tento skill

Do [AGENTS.md](../../AGENTS.md) patrí, čo platí pri každej práci v repozitári (príkazy, vrstvy, zákazy, kde čo je). Sem patrí postup pri pridávaní obsahu. Do `docs/` patrí samotné pravidlo. Nekopíruj text, odkáž naň.
