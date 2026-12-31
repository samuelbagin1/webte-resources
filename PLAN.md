# WEBTE Interaktívne — plán webu

> Interaktívny web, ktorý **vizuálne ukazuje, čo robí daný kód a ako mení stránku**: HTML, CSS (vanilla aj Tailwind), DOM a JavaScript.
> Čisto frontendová statická aplikácia. Obsah sa načítava zo súborového systému: nový súbor alebo priečinok v `content/` sa sám objaví ako lekcia alebo kapitola.
> Rozsah **B**: témy z pôvodného zoznamu plus látka, ktorá vysvetľuje ich „prečo“ (špecificita, kópie a closures, event loop, render a accessibility tree, SVG).

---

## Obsah

0. [TL;DR](#0-tldr)
1. [Zámer, ciele, ne-ciele](#1-zámer-ciele-ne-ciele)
2. [Obmedzenia](#2-obmedzenia)
3. [Zvážené prístupy a rozhodnutia](#3-zvážené-prístupy-a-rozhodnutia)
4. [Princípy vizuálneho učenia (keep it simple)](#4-princípy-vizuálneho-učenia-keep-it-simple)
5. [Formát vysvetlenia: kód → efekt](#5-formát-vysvetlenia-kód--efekt)
6. [Architektúra](#6-architektúra)
7. [Osnova a detailný návrh lekcií](#7-osnova-a-detailný-návrh-lekcií)
8. [AI skill pre agentov](#8-ai-skill-pre-agentov)
9. [Testovanie a kvalita](#9-testovanie-a-kvalita)
10. [Nasadenie](#10-nasadenie)
11. [Fázy implementácie](#11-fázy-implementácie)
12. [Riziká a otvorené body](#12-riziká-a-otvorené-body)
13. [Rozhodnutia na kontrolu](#13-rozhodnutia-na-kontrolu)
14. [Prílohy](#14-prílohy)

---

## 0. TL;DR

- **Čo:** 30 interaktívnych lekcií v 6 kapitolách (Úvod, HTML, CSS, Prehliadač a DOM, JavaScript, Grafika). Každá lekcia je séria krokov, kde je **vľavo kód** a vpravo **stránka alebo vizualizácia, na ktorej vidno, čo presne ten krok zmenil**.
- **Bez príbehu a postáv.** Vysvetlením je samotný vizuál: zvýraznená zmena v kóde, zvýraznený efekt na stránke, panel **„Čo sa zmenilo“** (napr. `šírka: 200 → 240 px`) a jedna až dve vecné vety.
- **Rozloženie:** kód je **vždy vľavo** a dá sa klikať po krokoch, živý výsledok vpravo, ovládanie krokov dole. Pri CSS je vždy prepínač **CSS ↔ Tailwind** s rovnakými krokmi.
- **Príklady** preberáme priamo z prednášok, kde existujú (tabuľka z P02, `student` z P05, `<p>Prvý odsek…` z P06, Code 1–3 z P07, `fetchData()` z P08). Inde je neutrálny obsah (Lorem ipsum, generické položky).
- **Stack:** Next.js (App Router, `output: 'export'`) zo šablóny `shadcn init --preset beEgoEQi --base ui-sdk --template next`, Tailwind v4, shadcn/ui nad UI SDK, ikony lucide-react, MDX na obsah, Shiki na zvýrazňovanie syntaxe a `motion` na animácie. Farby UI sú z vlastnej palety (teplá sivá a modrá), ktorá nahrádza `zinc` z presetu ([§6.12](#612-dizajn-systém)).
- **Obsah = súbory:** `content/<NN-kapitola>/<NN-lekcia>.mdx` plus voliteľný `<NN-lekcia>.steps.ts` so scenárom krokov.
- **Jadro:** jeden `StepPlayer`, štyri typy scenárov (CSS, DOM, trace, canvas) a asi tucet vizualizérov, ktoré sa opakujú naprieč lekciami.
- **AI:** skill `skills/webte-tutor` pre študentov a ich AI asistentov, `public/llms.txt` a ovládanie lekcií cez WebMCP (bridge `createAgent` z UI SDK).
- **Kód a dokumentácia:** implementácia dodržiava **Single Responsibility Principle**: každý modul má jeden dôvod na zmenu, logika je oddelená od zobrazenia a hranice stráži ESLint ([§6.14](#614-zásady-implementácie-single-responsibility-principle)). Ku kódu patrí **písaná dokumentácia** v `docs/` a TSDoc. Časti, ktoré sa dajú vygenerovať z kódu, sa generujú a CI kontroluje, či sú aktuálne ([§6.15](#615-dokumentácia)).
- **Postup pri tvorbe UI:** pri implementácii sa používajú skilly `/ui-research`, `/pick-ui-library`, `/animation-vocabulary`, `/animate`, `/apple-design` a `/emil-design-eng` a prompty z [aiforui.dev/prompts](https://aiforui.dev/prompts), každý v presne určenej chvíli ([§6.16](#616-postup-pri-tvorbe-ui-skilly-a-prompty)).
- **Poradie práce:** najprv jeden prierez celým systémom (engine plus lekcia *Tabuľka*), potom kapitoly jedna po druhej.

---

## 1. Zámer, ciele, ne-ciele

### Zámer

Študenti predmetu **Webové technológie 1 (FEI STU)** sa učia z prednášok, kde je veľa pojmov podaných textom a statickými obrázkami. Ukážky prof. Žákovej (`tabulka.html`, `kopie.html`) dokazujú, že **krokovanie kódu s okamžitým vizuálnym efektom** učí lepšie. Tento web rozširuje ten prístup na celú kľúčovú látku: študent pri každom riadku vidí, čo ten riadok naozaj spraví so stránkou, s DOM stromom alebo s pamäťou.

### Pre koho

- **Primárne:** študenti WEBTE1 pri príprave na prednášky, zadania a skúšku, od začiatočníkov po pokročilých.
- **Sekundárne:** ich AI asistenti cez skill a `llms.txt`, aby vedeli študenta nasmerovať na správnu lekciu a krok.
- **Terciárne:** prispievatelia (spolužiaci), ktorí pridajú lekciu pridaním súboru.

### Ciele

1. Každý pojem z rozsahu B má aspoň jednu **interaktívnu scénu**, kde vidno príčinu (kód) a následok (zmenu na stránke) zároveň.
2. Študent sa sám preklikne krok po kroku: dopredu, dozadu, kliknutím na riadok kódu alebo autoplayom.
3. Pri CSS je každá scéna vo **vanilla CSS aj Tailwinde** s rovnakými krokmi.
4. Obsah sedí s prednáškami. Každá lekcia odkazuje na číslo prednášky a stranu.
5. Pridať lekciu znamená pridať súbor, bez úprav navigácie a routingu.
6. Web beží úplne bez backendu a dá sa nasadiť na akýkoľvek statický hosting vrátane školského servera.

### Ne-ciele

- Nie je to náhrada prednášok ani kompletná referencia (tou je MDN).
- Nie je to online IDE. Voľné „Vyskúšaj“ režimy sú malé a ohraničené.
- Žiadne účty, prihlasovanie ani backend. Progres sa ukladá iba do `localStorage`.
- **Žiadny rámcový príbeh, postavy ani metafory.** Vysvetlenie je čo kód robí a ako to vyzerá.
- V rozsahu B nie sú Sass, Bootstrap do hĺbky, TypeScript, Web Components, MPA/SPA/SSR, bundlery, XML/DTD, IndexedDB/OPFS/PWA ani mikrodáta (to by bol rozsah C, architektúra ho unesie, pozri [§12](#12-riziká-a-otvorené-body)).

### Anti-ciele (čo by bolo zlyhaním, aj keby to technicky fungovalo)

- **Vizuálny hluk:** animácie pre efekt, ktoré odvádzajú pozornosť od kódu.
- **Klamlivá vizualizácia:** diagram, ktorý tvrdí niečo, čo prehliadač nerobí. Simulované veci musia byť označené „simulácia“ a overené testom.
- **Lekcia, ktorá sa dá iba pozerať:** bez možnosti krokovať, predpovedať alebo meniť hodnoty.
- **Stena textu:** keď sa lekcia číta namiesto toho, aby sa pozerala a skúšala.
- **Odpisovanie slajdov.** Parafrázujeme, odkazujeme na zdroj a obrázky kreslíme vlastné.
- **Skill, ktorý rieši hodnotené zadania za študenta.** Skill má učiť, nie odovzdávať (v prednáške 1: „plagiátorstvo nie je tolerované“).

---

## 2. Obmedzenia

| Obmedzenie | Dôsledok |
|---|---|
| Len frontend, bez backendu | `output: 'export'`, žiadne route handlery, server actions ani runtime API. „API“ pre lekciu o fetch tvoria statické JSON súbory v `public/api/`. |
| Obsah zo súborového systému | Lekcie sa objavujú podľa súborov v `content/`. Načítajú sa pri builde, v dev režime po obnovení stránky (overí sa v spike, pozri [§12](#12-riziká-a-otvorené-body)). |
| Všetky ovládacie prvky cez shadcn / UI SDK | Tlačidlá, slidery, taby, stromy, drag and drop aj dialógy sú shadcn komponenty nad UI SDK. **Vlastné sú iba vizualizácie** (SVG diagramy, plátna) a aj tie používajú na ovládanie shadcn časti. |
| Preset `beEgoEQi` | style `luma`, base color a theme `zinc`, ikony `lucide`, font `inter`, radius `default`. Overené cez `npx shadcn@latest preset decode beEgoEQi`. |
| Farby UI: teplá sivá a modrá (ADR 0024) | Po `init` sa `zinc` z presetu nahradí vlastnou paletou v `app/globals.css` (mapovanie v [§6.12](#612-dizajn-systém)). Komponenty ďalej používajú iba semantické tokeny (`bg-background`, `text-muted-foreground`, …). |
| Base `ui-sdk` | Platia pravidlá `shadcn/rules/ui-sdk.md`: `@layer ui-sdk;` musí byť prvý riadok CSS, `render` namiesto `asChild`, Slider dostáva pole hodnôt, toasty cez `toast()`, žiadne providery, a pre boolean `data-*` atribúty sa používa zápis `data-[x]:`. |
| Slovenčina | UI, obsah aj komentáre v ukážkach sú po slovensky, ako v prednáškach. Identifikátory v kóde ukážok sú tiež slovenské (`kruh`, `uzol`, `zobrazVypis`), lebo prednášky to tak robia. |
| Autorské práva | Slajdy neprepisujeme doslova a obrázky z nich nepreberáme (sú často prevzaté z quirksmode, medium a codeburst). Vsade daj odkaz alebo ako zdroj WEBTE1|

---

## 3. Zvážené prístupy a rozhodnutia

Používateľ zadal stack aj požiadavky na obsah. Technické „ako“ nechal na mňa, preto pri každej voľbe uvádzam, čo som zvažoval a čo som vybral.

### 3.1 Formát lekcie

| Možnosť | Výhody | Nevýhody |
|---|---|---|
| **A. MDX a vedľa neho `*.steps.ts`** ✅ | Krátky text sa píše prirodzene, scenáre sú typované (autocomplete aj validácia). Lekcia môže importovať aj vlastnú špeciálnu vizualizáciu. | Dva súbory pri zložitých lekciách. |
| B. Čistý JSON/TS a generické šablóny | Jednotnosť, ľahko sa validuje. | Strnulé, každá výnimka láme šablónu. |
| C. Ručne písaná React stránka pre každú lekciu | Maximálna voľnosť. | Žiadna konzistencia, nefunguje princíp „pridám súbor a je tam“ a obsah ťažko píše niekto iný. |

**Výber: A.** Jednoduché lekcie stačí napísať v jednom `.mdx` (krátke scenáre inline). Zložité majú `.steps.ts`.

### 3.2 Objavovanie obsahu

| Možnosť | Poznámka |
|---|---|
| **A. Čítanie `fs` v Server Components pri builde a `generateStaticParams`** ✅ | Najjednoduchšie a oficiálny vzor Next.js pre MDX s dynamickým importom `import(\`@/content/${…}.mdx\`)`. |
| B. Generovaný index (`.content-index.ts`) a watcher | **Záloha**, ak sa v spike ukáže, že Turbopack nevidí nové súbory bez reštartu. |
| C. Vite a `import.meta.glob` | Okamžitý HMR, ale opúšťa šablónu Next zo zadania. |

### 3.3 Izolácia náhľadu (preview)

| Možnosť | Poznámka |
|---|---|
| **A. `<iframe srcdoc sandbox="allow-scripts">` a most cez postMessage** ✅ | Skutočne čisté prostredie: predvolené štýly prehliadača (dôležité pre „surové HTML“), vlastný `document` pre DOM lekcie a žiadny únik Tailwind preflightu aplikácie. Z iframe sa dajú čítať skutočné hodnoty (`getComputedStyle`, rozmery, DOM), takže panel „Čo sa zmenilo“ ukazuje pravdu. |
| B. Shadow DOM | Zdieľa `document`, takže DOM lekcie by klamali. Predvolené štýly prehliadača sa správajú inak. |
| C. Renderovať priamo v aplikácii | Preflight aplikácie by zničil ukážky vanilla CSS. |

### 3.4 Vizualizácia asynchrónneho kódu (event loop, Promise, fetch, kópie)

| Možnosť | Poznámka |
|---|---|
| **A. Vopred napísané stavy (trace) overené testom** ✅ | Každý krok popisuje stav vizualizácie. Test kód naozaj spustí (Node `vm`) a porovná poradie výpisov s posledným krokom. Je to deterministické, krokuje sa dozadu a nemôže klamať. |
| B. Inštrumentácia skutočného behu | Event loop sa nedá pozastaviť po krokoch, riešenie by bolo krehké a zložité. |
| C. Vložiť jsv9000.app | Bez kontroly nad vzhľadom a krokmi. Necháme ho iba ako odkaz „pozri aj“. |

### 3.5 Zvýrazňovanie kódu

**Shiki na klientovi** (`shiki/core`, JS regex engine, jazyky html, css, javascript, json, http), načítaný lenivo. Kód sa mení za behu (Tailwind HTML sa generuje), preto statické zvýraznenie pri builde nestačí.

---

## 4. Princípy vizuálneho učenia (keep it simple)

Tieto pravidlá platia pre každú lekciu. Sú to kritériá pri review.

1. **Jedna zmena = jeden krok.** Krok pridá alebo zmení jednu vec v kóde (jedno pravidlo, jeden riadok, jedno volanie). Scéna má 4–9 krokov. Ak má viac, rozdelí sa na dve scény.
2. **Kód vľavo, efekt vpravo a sú prepojené obojsmerne.** Hover nad riadkom zvýrazní prvok vpravo, klik na prvok vpravo zvýrazní riadok vľavo a klik na riadok skočí na krok, ktorý ho zavádza.
3. **Najprv zamier, potom zmeň.** Pred aplikovaním CSS pravidla na 600 ms bliknú prvky, ktoré selektor vyberie. Až potom sa zmení ich štýl. Študent tak vidí *koho* sa pravidlo týka aj *čo* robí.
4. **Zmena musí byť viditeľná aj merateľná.** Každý krok má panel **„Čo sa zmenilo“** s konkrétnymi hodnotami (vypočítané štýly, rozmery, uzly DOM, výpisy). Kde sa dá, počítajú sa zo skutočného stavu, pozri [§5](#5-formát-vysvetlenia-kód--efekt).
5. **Animuje sa iba zmena.** Pohyb znamená, že sa niečo stalo. Rešpektujeme `prefers-reduced-motion` (`MotionConfig reducedMotion="user"`).
6. **Najprv predpovedaj, potom ukáž.** V kľúčových krokoch (výpisy, víťaz špecificity, poradie event loopu) sa najprv opýtame a až potom ukážeme odpoveď.
7. **Konzistentné farby konceptov** naprieč webom, pozri [§6.12](#612-dizajn-systém). Farba však nikdy nie je jediný nosič informácie: vždy je pri nej text alebo ikona (prednáška 12, pravidlo 2).
8. **Vecný jazyk, žiadne príbehy.** Text kroku hovorí *čo* kód urobil a *prečo* to stránka takto zobrazila. Bez postáv, prirovnaní a výplne.
9. **Žiadne skryté kúzla.** Ak sa dá, vizualizácia číta skutočný stav prehliadača (iframe, `getComputedStyle`, `MutationObserver`). Simulácia je označená `Badge` „simulácia“.
10. **Ovládanie ako vo videu:** ◀ ▶ ⏵ ↺, časová os, klávesy ← → medzera R a odkaz priamo na krok (`#krok-a-3`).

---

## 5. Formát vysvetlenia: kód → efekt

Každý krok má štyri vrstvy. Prvé tri sú vizuálne, štvrtá je krátky text.

| Vrstva | Kde | Čo ukazuje | Príklad (box model, krok „padding“) |
|---|---|---|---|
| **1. Zmena v kóde** | vľavo, `CodePanel` | nový alebo zmenený riadok je zvýraznený (`+`, zelené pozadie) a ostatné sú stlmené | `+ padding: 20px;` |
| **2. Efekt na stránke** | vpravo, náhľad alebo vizualizácia | zasiahnuté prvky bliknú a vrstva, ktorá sa zmenila, je zvýraznená (napr. zelená vrstva paddingu v box overlay) | karta narastie a zelený pás okolo obsahu svieti |
| **3. Čo sa zmenilo** | panel pod náhľadom | zoznam konkrétnych rozdielov medzi krokom N−1 a N | `.karta  šírka 200 → 240 px` · `výška 20 → 60 px` · `padding 0 → 20px` |
| **4. Vysvetlenie** | pod panelom | 1–2 vecné vety: *prečo* to prehliadač takto zobrazil | „Padding sa pripočíta k šírke obsahu z oboch strán: 200 + 20 + 20 = 240 px.“ |

**Ako vzniká panel „Čo sa zmenilo“:**

| Typ scenára | Zdroj rozdielov |
|---|---|
| CSS | Runtime v iframe si pred zmenou a po nej uloží snímku `getComputedStyle` (sledované vlastnosti z kroku) a `getBoundingClientRect` cieľových prvkov a vráti iba rozdiely. **Skutočné hodnoty.** |
| DOM | Rozdiel dvoch `dom-snapshot`ov: uzly pridané, odobrané, presunuté, zmenené atribúty a text. **Skutočné hodnoty.** |
| Trace (async, pamäť) | Rozdiel dvoch napísaných stavov: čo pribudlo v stacku alebo frontách, ktorá šípka sa zmenila, nový výpis. Overené testom. |
| Canvas | Zaznamenané volania `ctx` v kroku: `bod pera (125,100) → (150,60)`, `cesta: 2 úsečky (nenakreslené)`. |

Text kroku (`explain`) je jediná ručne písaná časť a musí sedieť s rozdielmi (kontroluje sa pri review).

---

## 6. Architektúra

### 6.1 Stack a závislosti

| Oblasť | Voľba | Prečo |
|---|---|---|
| Framework | Next.js zo šablóny shadcn (`--template next`), App Router, `output: 'export'` | Je v zadaní. Statický export sa dá nasadiť kamkoľvek. |
| UI | shadcn/ui, base `ui-sdk`, preset `beEgoEQi` | Je v zadaní. UI SDK pridáva Tree, Waterfall, Meter, drag and drop behaviory a agent bridge. |
| Ikony | `lucide-react` | Je v zadaní aj v presete. |
| Štýly | Tailwind CSS v4 (zo šablóny) | Je v zadaní. |
| Obsah | `@next/mdx`, `remark-frontmatter`, `remark-mdx-frontmatter` (zapísané ako reťazce kvôli Turbopacku), `gray-matter` na index | Frontmatter je najznámejší formát pre ľudí aj AI. |
| Validácia | `zod` | Schéma frontmatteru aj scenárov. Build zlyhá so zrozumiteľnou chybou. |
| Kód | `shiki` (klient, lenivo) | Kvalitné zvýraznenie syntaxe aj pre HTTP. |
| Animácie | `motion` (`motion/react`) | Presun kariet medzi „pruhmi“ cez `layoutId`. |
| Strom | `d3-hierarchy` (iba výpočet rozloženia) | Grafová podoba DOM stromu v SVG. |
| Tailwind v náhľade | `@tailwindcss/browser` (self-hosted v `public/vendor/`) | Tailwind tab v iframe funguje offline a so skutočným preflightom. |
| HTTP knižnica | `axios` | Kvôli porovnaniu v lekcii o fetch. |
| Testy | Vitest, Testing Library, jsdom, Playwright, `@axe-core/playwright` | Pozri [§9](#9-testovanie-a-kvalita). |

### 6.2 Štruktúra repozitára

```
webte-resources/
├─ app/
│  ├─ layout.tsx                    # shell: Sidebar, téma, Toaster, agent bridge
│  ├─ page.tsx                      # domov: mapa kapitol, „pokračuj kde si skončil“
│  ├─ [chapter]/page.tsx            # prehľad kapitoly (karty lekcií)
│  ├─ [chapter]/[lesson]/page.tsx   # lekcia: dynamický import MDX, generateStaticParams, dynamicParams = false
│  ├─ glosar/page.tsx               # glosár pojmov
│  ├─ katalog/page.tsx              # živý katalóg vizualizérov s fixtures (dokumentácia, noindex, nie je v navigácii)
│  └─ not-found.tsx
├─ content/                         # ⇦ SÚBOROVÝ SYSTÉM = OBSAH
│  ├─ _glossary.json
│  ├─ 00-uvod/
│  │  ├─ _meta.json
│  │  └─ 01-ako-funguje-web.mdx
│  ├─ 01-html/ …
│  ├─ 02-css/
│  │  ├─ _meta.json
│  │  ├─ 05-box-model.mdx
│  │  ├─ 05-box-model.steps.ts
│  │  └─ …
│  ├─ 03-dom/ …
│  ├─ 04-javascript/ …
│  └─ 05-grafika/ …
├─ components/
│  ├─ ui/                           # shadcn (generuje CLI, ručne neupravovať)
│  ├─ shell/                        # AppSidebar, SearchCommand, ThemeToggle, LessonHeader, LessonPager
│  ├─ learn/                        # ENGINE a VIZUALIZÉRY
│  │  ├─ step-player/               # primitive.ts (UI SDK definePrimitive), parts.tsx, controls.tsx, use-step.ts
│  │  ├─ scene.tsx                  # skladá CodePanel, Preview, ChangeLog, Explain, Controls
│  │  ├─ code-panel/                # code-panel.tsx, scrub-number.tsx, line-link.ts
│  │  ├─ sandbox/                   # sandbox.tsx (iba <iframe> a jeho životný cyklus), use-sandbox.ts (hook nad lib/sandbox/bridge), overlays/
│  │  ├─ change-log.tsx             # panel „Čo sa zmenilo“
│  │  ├─ explain.tsx                # 1–2 vety vysvetlenia kroku
│  │  ├─ dom-tree/                  # tree-view.tsx (UI SDK Tree), tree-graph.tsx (SVG + d3-hierarchy)
│  │  ├─ memory-diagram/            # stack/heap so šípkami, graf dosiahnuteľnosti
│  │  ├─ lane-board/                # pruhy s kartami (event loop, Promise)
│  │  ├─ network/                   # NetworkWire (pakety), WaterfallView (UI SDK Waterfall)
│  │  ├─ json-viewer.tsx, console-panel.tsx, quiz.tsx, predict.tsx
│  │  ├─ property-controls.tsx      # slidery a prepínače naviazané na CSS hodnoty
│  │  ├─ specificity/, nth/, box-model/   # malé špecializované vizualizéry
│  │  └─ canvas-stage/              # plátno s mriežkou, perom a nenakreslenou cestou
│  └─ mdx/                          # mapovanie MDX komponentov (Scene, Quiz, Term, Cheatsheet, …)
├─ lib/
│  ├─ content/                      # scan.ts (nájde súbory), load.ts (číta a validuje), schema.ts, tree.ts (skladá strom kapitol), slug.ts, types.ts, index.ts
│  ├─ scenario/                     # css.ts, dom.ts, trace.ts, canvas.ts, types.ts (iba dáta: kroky → stavy, bez Reactu a iframe)
│  ├─ diff/                         # style-diff.ts, dom-diff.ts, trace-diff.ts (čisté funkcie pre ChangeLog)
│  ├─ sandbox/
│  │  ├─ protocol.ts                # typy a zod schémy správ (jediný zdroj pravdy o protokole)
│  │  ├─ bridge.ts                  # doručenie správy a odpovede na strane rodiča (id, timeout), bez Reactu
│  │  └─ runtime/                   # beží v iframe: index.ts (dispatcher), handlers/<sprava>.ts (jeden súbor na správu)
│  ├─ highlight.ts                  # lenivý Shiki
│  ├─ specificity.ts, nth.ts        # čisté funkcie s unit testami
│  ├─ icons.ts                      # whitelist lucide ikon pre frontmatter
│  ├─ progress.ts                   # localStorage progres
│  └─ agent.ts                      # createAgent + registerTools (WebMCP), iba na klientovi
├─ public/
│  ├─ api/                          # falošné „API“: data.json, data.xml, polozky.json …
│  ├─ vendor/tailwind-browser.js    # kopíruje scripts/copy-vendor.mjs
│  ├─ llms.txt, llms-full.txt       # generuje scripts/build-llms.mjs
├─ scripts/
│  ├─ copy-vendor.mjs               # postinstall
│  ├─ new-lesson.mjs                # `npm run new -- css flex-wrap "Flex wrap"`
│  ├─ check-content.mjs             # lint obsahu (vysvetlenie pri každom kroku, parita Tailwind, …)
│  ├─ build-skill.mjs               # generuje skills/webte-tutor/references/*
│  ├─ build-llms.mjs
│  └─ build-docs.mjs                # generuje časti docs/ z kódu (protokol, použitie vizualizérov); --check pre CI
├─ docs/                            # písaná dokumentácia (pozri §6.15)
│  ├─ architektura.md, obsah.md, engine.md, vizualizery.md, dizajn.md, testovanie.md, nasadenie.md, ai.md, postup-ui.md
│  ├─ sandbox-protokol.md           # generovaný
│  └─ rozhodnutia/                  # ADR: 0001-mdx-a-steps.md, 0002-iframe.md, …
├─ skills/webte-tutor/              # AI skill (pozri §8)
├─ tests/ (unit/, components/, e2e/, fixtures/content/, fixtures/visualizers/)
├─ mdx-components.tsx               # @next/mdx ho vyžaduje v koreni projektu
├─ next.config.ts
├─ README.md                        # čo to je, spustenie, build, testy, nasadenie, odkazy do docs/
├─ AGENTS.md                        # krátky návod pre AI agentov v repozitári (príkazy, pravidlá, odkazy do docs/)
└─ PLAN.md                          # pôvodný plán; po F1 je zdrojom pravdy docs/
```

### 6.3 Súborový systém = obsah

**Pravidlá:**

| Čo | Pravidlo |
|---|---|
| Kapitola | Priečinok `content/NN-slug/`. `NN` určuje poradie, `slug` sa stane URL (`/css`). |
| Meta kapitoly | Voliteľný `_meta.json`: `{ "title": "CSS", "icon": "palette", "description": "…", "color": "css" }`. Bez neho sa názov vytvorí zo slugu. |
| Lekcia | `NN-slug.mdx` v kapitole (URL `/css/box-model`). **Lekciou je iba `.mdx`.** Ostatné súbory v priečinku (`.steps.ts`, `.demo.tsx`, `.tags.ts`) sú pomocné a skener ich ignoruje. |
| Scenár | Voliteľný `NN-slug.steps.ts` vedľa MDX. MDX ho importuje relatívne. |
| Vlastná vizualizácia | Voliteľný `NN-slug.demo.tsx` vedľa MDX (pre jedinečné prípady). |
| Ignorované | Súbory a priečinky začínajúce `_` (okrem `_meta.json` a `_glossary.json`) a `draft: true` v produkcii. |
| Obrázky | `public/lessons/<chapter>/<lesson>/…` |

**Frontmatter lekcie (zod schéma `lib/content/schema.ts`):**

```yaml
---
title: Box model                    # povinné
description: Ako margin, border a padding menia veľkosť prvku   # povinné, ide aj do llms.txt
lecture: [2]                        # čísla prednášok (odkaz v hlavičke)
slides: "P02 s. 13"                 # voliteľné, presný odkaz
icon: box                           # z whitelistu lib/icons.ts (lucide)
tags: [css, layout]
minutes: 10
level: zaklad                       # zaklad | stredne | pokrocile
draft: false
---
```

**Správanie:**

- **Build:** `lib/content/scan.ts` prejde `content/` a vytvorí strom `Chapter[] → Lesson[]` (cez `gray-matter`, bez kompilácie MDX). Strom používajú `generateStaticParams`, Sidebar, vyhľadávanie, `llms.txt` aj skill. Neplatný frontmatter zastaví build s chybou typu `content/02-css/05-box-model.mdx: chýba "title"`.
- **Dev:** layout číta strom pri každom requeste, takže nový súbor alebo priečinok je po obnovení stránky v navigácii aj na novej URL. Cieľ je, aby sa to dialo automaticky. Overí sa v spike F0, záloha je B z [§3.2](#32-objavovanie-obsahu).
- **Scaffolder:** `npm run new -- css 11-animacie "Animácie"` vytvorí MDX zo šablóny s kostrou (úvodná veta, Scene, Zhrnutie, Kvíz).

### 6.4 Routing a statický export

- `next.config.ts`: `output: 'export'`, `images.unoptimized: true`, `trailingSlash: true` (kvôli statickým hostingom), `basePath` z `NEXT_PUBLIC_BASE_PATH` (GitHub Pages), `pageExtensions: ['ts','tsx','mdx']`.
- `app/[chapter]/[lesson]/page.tsx`:
  ```ts
  export const dynamicParams = false
  export async function generateStaticParams() { return listLessons().map(l => ({ chapter: l.chapterSlug, lesson: l.slug })) }
  export default async function Page({ params }) {
    const { chapter, lesson } = await params
    const entry = getLesson(chapter, lesson)
    const { default: Lesson } = await import(`@/content/${entry.dir}/${entry.file}`)
    return <LessonLayout entry={entry}><Lesson /></LessonLayout>
  }
  ```
- Odkaz na krok je v hashi: `/css/box-model/#krok-a-3` (scéna `a`, krok 3). Nevyžaduje server a dá sa zdieľať.

### 6.5 Anatómia stránky lekcie

```
┌──────────────┬─────────────────────────────────────────────────────────────────────┐
│ WEBTE        │ CSS › Box model                          [Prednáška 2]   ⌘K   ◐     │
│              ├─────────────────────────────────────────────────────────────────────┤
│ 00 Úvod      │ Ako margin, border a padding menia veľkosť prvku.                   │
│ 01 HTML      ├──────────────────────────────┬──────────────────────────────────────┤
│ 02 CSS     ▾ │ [CSS] [Tailwind] [HTML]      │  ┌─────────── margin ───────────┐    │
│   Anatómia   │  1  .karta {                 │  │ ┌────────── border ────────┐ │    │
│   Selektory  │  2    width: 200px;          │  │ │ ┌─────── padding ──────┐ │ │    │
│ ● Box model  │+ 3    padding: ‹20›px;       │  │ │ │       Obsah          │ │ │    │
│   Text       │  4    border: 5px solid;     │  │ │ └──────────────────────┘ │ │    │
│   …          │  5  }                        │  │ └──────────────────────────┘ │    │
│ 03 DOM       │                              │  └──────────────────────────────┘    │
│ 04 JS        │                              ├──────────────────────────────────────┤
│ 05 Grafika   │                              │ ČO SA ZMENILO                        │
│              │                              │ .karta  šírka 200 → 240 px           │
│              │                              │         padding 0 → 20px             │
│              │                              │ Padding sa pripočíta z oboch strán:  │
│              │                              │ 200 + 20 + 20 = 240 px.              │
│              ├──────────────────────────────┴──────────────────────────────────────┤
│              │ ◀  ▶  ⏵  ↺    ●───●───◉───○───○───○    krok 3/6 · Padding           │
│              ├─────────────────────────────────────────────────────────────────────┤
│              │ VYSKÚŠAJ · ZHRNUTIE · KVÍZ · ŤAHÁK          ← Selektory   Text →     │
└──────────────┴─────────────────────────────────────────────────────────────────────┘
```

- **Navigačný sidebar** (shadcn `Sidebar`, `collapsible="icon"`) je v lekcii predvolene zbalený, aby bol priestor pre kód. Rozbalí sa na ⌘B.
- **Pracovná plocha** je `ResizablePanelGroup`: vľavo `CodePanel` (sticky), vpravo náhľad alebo vizualizácia a pod ňou panel **Čo sa zmenilo** s vysvetlením. Pomer 40 : 60 si web pamätá v `localStorage`.
- **Mobil (< 768 px):** `Tabs` [Kód | Výsledok], panel zmien pod výsledkom a ovládanie krokov ako fixný panel dole.
- **Sekcie pod scénou:** *Vyskúšaj* (voľný režim), *Zhrnutie* (3–5 bodov), *Kvíz* (iba v súbore, ADR 0051), *Ťahák* (karta s kódom na skopírovanie) a odkazy na predchádzajúcu a ďalšiu lekciu.

### 6.6 Engine: `StepPlayer`

Jadro všetkých scén. Postavený ako vlastný primitive z `@ui-sdk/core` podľa skillu UI SDK (cesta 2, vzor *Stepper*: zoznam tlačidiel s jedným tab stopom, aktuálny krok má `aria-current="step"`).

```ts
// components/learn/step-player/primitive.ts (náčrt)
definePrimitive({
  name: "step-player",
  options: { value: "number", defaultValue: "number", onValueChange: "callback", count: "number", linesAt: "callback" },
  state: …, sync: …,
  api: (ctx) => ({ next, prev, goTo, reset, play, pause }),
  slots: {
    root:   { role: "group", attrs: …, },             // aria-label = názov scény
    step:   { role: "button", attrs: (s, i) => ({ "aria-current": s.value === i ? "step" : undefined }), press: … },
    prev:   { role: "button", press: … }, next: { role: "button", press: … }, play: { role: "button", press: … },
  },
  agent: { actions: ["next", "prev", "goTo", "reset", "play", "pause"], closed: true, items: (api) => api.steps.map(s => ({ value: s.id, label: s.title })) },
})
```

- **Stav:** `index`, `playing` a `direction` (pre smer animácie). Kontext poskytuje `step` všetkým deťom scény.
- **Klávesy** (iba keď je fokus v scéne alebo na `body`): ← → krok, medzera prehrať alebo pauza, R reset, T prepnúť CSS ↔ Tailwind, ? nápoveda (`Dialog` so skratkami, `Kbd`).
- **URL:** hash `#krok-<scena>-<n>` sa synchronizuje cez `history.replaceState`, takže história prehliadača sa nezahlcuje.
- **Autoplay:** 1 sekunda na riadok kódu, ktorý krok ukazuje ([ADR 0036](docs/rozhodnutia/0036-sekunda-na-riadok.md)). Na poslednom kroku sa zastaví.
- **Časová os:** shadcn `Slider` (`value={[index]}`), body krokov s tooltipom (názov kroku) a progress.
- **Prístupnosť:** po zmene kroku sa názov kroku, zmeny a vysvetlenie oznámia cez `aria-live="polite"`.

### 6.7 Engine: `CodePanel`

- **Taby** (shadcn `Tabs`): ľubovoľná kombinácia `html`, `css`, `tailwind`, `js` a `http`. Vybraný tab si web pamätá globálne (kto chce Tailwind, vidí Tailwind všade).
- **Riadky:** `index` (zvýrazniť), `focus` (aktuálny krok, ľavý okraj vo farbe konceptu a ▶), `new` (pridané v tomto kroku, zelené pozadie a „+“), `changed` (zmenené, žlté pozadie a „~“), `dim` (zatiaľ neaplikované, 40 % opacity, ako v `tabulka.html`).
- **Klik na riadok** skočí na krok, ktorý ho zavádza (mapovanie `line → stepIndex` zostaví scenár).
- **Hover nad riadkom** pošle `highlight(selector)` do náhľadu. Klik na prvok v náhľade pošle späť `click(path)`, panel nájde riadok a zvýrazní ho.
- **Posuvné čísla** (`‹20›px`): čísla v kóde sa dajú ťahať myšou alebo meniť šípkami ↑↓. Pod kapotou je UI SDK `NumberInput` (dostupný pre klávesnicu aj agenta), vizuálne zarovnaný do riadku kódu. Náhľad aj panel zmien sa menia naživo.
- **Tailwind mapovanie:** pri hoveri nad `padding: 20px` sa v Tailwind tabe zvýrazní `p-5` a naopak, s tooltipom `p-5 = 1.25rem = 20px`.
- **Kopírovať** (tlačidlo s `Copy` ikonou a toastom „Skopírované“).

### 6.8 Engine: `Sandbox` (iframe a most)

`<iframe sandbox="allow-scripts" srcdoc=…>` beží bez `allow-same-origin`, takže má nepriehľadný origin a nedostane sa k úložisku aplikácie. V iframe beží runtime z `lib/sandbox/runtime/`: dispatcher a jeden handler na každý typ správy, zbalené do jedného skriptu vloženého do `srcdoc`. Typy správ definuje iba `lib/sandbox/protocol.ts`. Doručenie na strane rodiča rieši `lib/sandbox/bridge.ts` a React komponent `sandbox.tsx` iba drží `<iframe>`.

**Rodič → iframe:**

| Správa | Účel |
|---|---|
| `render { html, css, js?, tailwind }` | Úplný reset dokumentu. Pri `tailwind: true` sa načíta `/vendor/tailwind-browser.js`. |
| `patch-css { css, watch? }` | Výmena `<style id="lesson">` bez resetu (plynulé kroky v CSS). S `watch: { selector, props }` vráti rozdiely vypočítaných štýlov a rozmerov pred zmenou a po nej (panel „Čo sa zmenilo“). |
| `set-classes { map: { selector: classes }, watch? }` | Tailwind kroky: pridá alebo odoberie triedy prvkom podľa selektora. Rovnaké `watch` ako vyššie. |
| `highlight { selector, tone, ms }` | Bliknutie prvkov pri „zamier a zmeň“ a pri hoveri v kóde. |
| `measure { selector }` | Vráti box metriky (content, padding, border, margin, `getComputedStyle`). Kreslí sa z nich prekrytie v štýle DevTools. |
| `query { selector }` | Vráti počet zhôd, cesty a chybu pri neplatnom selektore (pre „Selektorový golf“). |
| `run { code, lines? }` | Spustí JS a zachytí `console.*` aj chyby s číslom riadku (prepis `console.log` ako v `kopie.html`). |
| `dom-snapshot { mode: "node" | "element", whitespace }` | Serializovaný strom s `nodeType`, `nodeName`, `nodeValue` a cestou. |
| `proto-chain { selector }` | Reťaz `Object.getPrototypeOf` (mená konštruktorov) pre lekciu o rozhraniach. |
| `force-state { selector, state }` | Simuluje `:hover`, `:focus` a podobne: runtime zduplikuje pravidlá `:hover` na triedu `.is-hover`. |

**Iframe → rodič:** `ready`, `result { id, … }`, `changes { items }` (rozdiely pre panel zmien), `mutation { tree }` (z `MutationObserver`, s debounce 50 ms), `console { level, args, line }`, `error { message, line }`, `click { path }`, `size { w, h }`.

**Výkon:** iframe sa nevytvára pri každom kroku. Kroky sú `patch-css` alebo `set-classes`. `render` sa volá iba pri DOM scenároch (viď krok N nižšie) a pri zmene tabu.

### 6.9 Scenáre (dátový model krokov)

Všetky typy zdieľajú základ:

```ts
type StepBase = {
  id: string                  // stabilné (do URL), napr. "padding"
  title: string               // krátky názov na časovej osi
  explain: string             // 1–2 vecné vety „prečo to takto vyzerá“ (inline markdown), povinné
  watch?: { selector: string; props: string[] }   // čo sledovať pre panel „Čo sa zmenilo“ (CSS a DOM)
  changes?: Change[]          // ručne zadané zmeny tam, kde sa nedajú vyrátať (trace)
  math?: string               // voliteľný výpočet, napr. "200 + 20 + 20 = 240"
  predict?: Predict           // voliteľná otázka pred zobrazením odpovede
  focus?: Partial<Record<TabId, LineRange>>   // ručné zvýraznenie riadkov, keď ho nevyrátame automaticky
}
```

| Typ | Builder | Ako funguje krok N | Zdroj „Čo sa zmenilo“ | Použité v |
|---|---|---|---|---|
| **CSS kumulatívny** | `cssScenario({ html, steps: [{ css, tw, target?, watch?, … }] })` | Aplikujú sa pravidlá 1..N (`patch-css`) a pri Tailwinde triedy 1..N (`set-classes`). Pred zmenou sa zamieri na `target`. | rozdiel vypočítaných štýlov a rozmerov (skutočný) | 1.1, 2.1–2.10 |
| **DOM (krok N od nuly)** | `domScenario({ html, code })` | `render(html)` a potom `run(riadky 1..N)`, výsledok je `dom-snapshot`. Krok späť je to isté s N−1. **Žiadny rozdielový stav.** | rozdiel snímok DOM (skutočný) | 3.2–3.7 |
| **Trace (vopred napísaný)** | `traceScenario({ code, steps: [{ line, state }], verify })` | `state` je to, čo zobrazí vizualizácia (napr. `{ stack, microtasks, tasks, webApis, console }`). `verify` je kód, ktorý test spustí, a porovná výpisy s posledným krokom. | rozdiel stavov (overený testom) | 1.2, 3.1, 3.8, 4.1–4.5, 5.1 |
| **Canvas (krok N od nuly)** | `canvasScenario({ code, size })` | Vymaže plátno a spustí riadky 1..N s obalenými metódami `ctx` (zaznamenávajú cestu a pero). | zaznamenané volania `ctx` | 5.2 |
| **Voľná scéna** | bez krokov | Iba interaktívne ovládanie. | živé hodnoty | 1.2 (stavebnica), 1.3 (atlas), ihriská |

> Princíp **„krok N = znova od nuly po N“** robí engine jednoduchým aj spoľahlivým. Je to presne trik z `tabulka.html` (kumulatívne triedy `step-N`), len zovšeobecnený.

### 6.10 Knižnica vizualizérov

| Vizualizér | Čo zobrazuje | Z čoho je postavený | Lekcie |
|---|---|---|---|
| `ChangeLog` | Panel „Čo sa zmenilo“: `vlastnosť stará → nová`, `+ uzol`, `− uzol`, nový výpis | `changes` zo sandboxu alebo scenára, `Badge` | všade |
| `BoxOverlay` | Margin, border, padding a content ako v DevTools, s číslami | `measure` a absolútne SVG nad iframe | 2.5, 2.6, 2.9 |
| `SelectorLens` | Zhody selektora v stránke aj v strome a počítadlo | `query`, `highlight`, UI SDK `Tree` | 2.2, 2.3, 2.7, 3.5 |
| `SpecificityBoard` | Skóre (ID, trieda, prvok), víťaz a prečiarknuté deklarácie | `lib/specificity.ts` a `Card` | 2.4 |
| `NthRuler` | Číslovanie riadkov a buniek a tabuľka „n → an+b“ | `lib/nth.ts` a `Badge` | 2.7, 2.2 |
| `AxisOverlay` | Hlavná a priečna os pri flexe, čísla čiar a oblasti pri gride | `measure` a SVG | 2.9, 2.10 |
| `DomTree` | Strom v štýle DevTools (UI SDK `Tree`) alebo ako graf (SVG a `d3-hierarchy`), farby podľa `nodeType` | `dom-snapshot` a `mutation` | 3.1–3.7, 5.1 |
| `LayerStack` | Vrstvy rozhraní EventTarget → … → HTMLButtonElement | `proto-chain` a `Card` | 3.4 |
| `MemoryDiagram` | Stack (premenné) a heap (objekty) so šípkami, graf dosiahnuteľnosti od `window`, scope a closure väzby | SVG a `motion` | 3.8, 4.1, 4.2 |
| `LaneBoard` | Pruhy (Call Stack, Web APIs, Microtask Queue, Task Queue, Console) s kartami, ktoré sa presúvajú | `motion` (`layoutId`) a `Card` | 4.3, 4.4 |
| `PromiseCard` | Stav Promise (pending, fulfilled, rejected), zámok po vyrovnaní a vetvy `then` a `catch` | `Badge`, `Button` | 4.4 |
| `NetworkWire` | Prehliadač ⇄ server, pakety s hlavičkami a kúskami tela | SVG a `motion` | 0.1, 4.5, 4.6 |
| `WaterfallView` | Časovanie requestov (čakanie, sťahovanie) | UI SDK `Waterfall` | 0.1, 4.5 |
| `JsonViewer` | Rozbaľovací strom JSON a prepojenie na XML | UI SDK `Tree` | 4.5 |
| `ConsolePanel` | Výpisy s označením `[Riadok N]` (ako `kopie.html`) | `ScrollArea` | 3.x, 4.x |
| `StorageInspector` | Živé tabuľky cookies, localStorage a sessionStorage (merač kvóty vyradený, ADR 0040) | `Table` | 4.6 |
| `CanvasStage` | Mriežka súradníc, pero, nenakreslená cesta pred `stroke`, uhlomer pre `arc` a úchyty gradientov | `<canvas>`, `Slider` | 5.1, 5.2 |
| `FpsMeter` | Plynulosť hlavného vlákna (rAF) | UI SDK `Meter` | 4.3, 5.1 |
| `Predict` / `Quiz` | Predpoveď pred odhalením, kvíz na konci | `RadioGroup`, poradie cez `createReorder` | všade |

### 6.11 Mapovanie na shadcn / UI SDK

| Potreba | Komponent |
|---|---|
| Navigácia | `Sidebar`, `Breadcrumb`, `Pagination` (predchádzajúca a ďalšia lekcia), `Command` v `Dialog` (⌘K vyhľadávanie) |
| Scéna | `ResizablePanelGroup`, `Tabs` (CSS/Tailwind/HTML/JS), `ScrollArea`, `Card` |
| Ovládanie krokov | vlastný primitive `StepPlayer`, `Button` s `data-icon`, `Slider`, `Tooltip`, `Kbd` |
| Zmena hodnôt | `Slider` (box model), `ToggleGroup` (flex a grid vlastnosti, `display`), `Switch` (únik ↔ oprava, obrysy), `Checkbox` (zapnutie pravidiel ako v DevTools), `NumberInput` (posuvné čísla) |
| Panel zmien a vysvetlenie | `Card`, `Badge` (`+`, `−`, `→`, „simulácia“, „Prednáška 2“), `Separator` |
| Strom | UI SDK `Tree` (DOM, JSON) |
| Sieť | UI SDK `Waterfall` |
| Merače | UI SDK `Meter` (pamäť, kvóta, FPS), `Progress` |
| Drag and drop | vlastné komponenty na `createTransfer` (paleta → plátno) a `createReorder` (preusporiadanie, poradie výpisov v predpovedi) |
| Kvíz | `RadioGroup`, `Field`, `Alert` (spätná väzba), `toast()` |
| Detail tagu, nápoveda | `Sheet`, `Dialog`, `HoverCard` (glosár `Term`), `Popover` |
| Prázdny stav | `Empty` |
| Tabuľky porovnaní | `Table` |

> Pred použitím overiť dostupnosť: `npx shadcn@latest search <názov>` a `npx shadcn@latest docs <názov>`. Dokumentácia UI SDK je v `node_modules/@ui-sdk/react/docs/llms.txt`.

### 6.12 Dizajn systém

- **Základ:** preset `luma` / `inter`, ale farby UI sú z vlastnej palety (teplá sivá a modrá `#0071DD`) namiesto `zinc`. Pôvodnú paletu loblolly nahradil používateľ 2026-12-22 (ADR 0024).

**Paleta** (zadaná používateľom) a jej mapovanie na shadcn tokeny:

| Rola | Svetlý | Tmavý | Tokeny |
|---|---|---|---|
| Brand blue | `#0071DD` | `#0071DD` | `--primary`, `--sidebar-primary` (výplne tlačidiel a stavov, text na nej je biely, 4,8 : 1) |
| Background | `#FDFDFC` | `#111110` | `--background`; vo svetlom režime aj `--popover` |
| Surface | `#F9F9F8` | `#191918` | `--card`, `--sidebar` |
| Elevated surface | `#F1F0EF` | `#222221` | `--muted`, `--secondary`; v tmavom režime aj `--popover` |
| Hover surface | `#E9E9E7` | `#2A2A28` | `--accent`, `--sidebar-accent`, `--input-fill` |
| Subtle border | `#E2E1DE` | `#31312E` | `--sidebar-border` |
| Default border | `#DAD9D6` | `#3B3A37` | `--border` |
| Muted text | `#82827C` | `#7C7B74` | `--input` (okraj poľa, 3,8 : 1 a 4,5 : 1). Na text nestačí, ten potrebuje 4,5 : 1 na každej ploche. |
| Secondary text | `#43423D` | `#B5B3AD` | `--muted-foreground`, `--node-comment` (najmenej 8,3 : 1 a 6,9 : 1) |
| Primary text | `#21201C` | `#FFFFFF` | `--foreground` a všetky `*-foreground` okrem `--muted-foreground` a `--primary-foreground` |
| Heading | `#000000` | `#FFFFFF` | `--heading` (`h1` až `h6`, utilita `text-heading`) |
| Accent blue | `#0D74CE` | `#70B8FF` | `--link`, farba odkazov (`text-primary`) |
| Focus ring | `#349DFE` | `#349DFE` | `--ring`, `--sidebar-ring` (vo svetlom režime 2,8 : 1, v tmavom 6,7 : 1) |

- Komponenty a aplikácia používajú **iba semantické tokeny**.
- **Ukážky v iframe** (Tailwind tab v lekciách) používajú štandardnú paletu Tailwindu (`text-zinc-800`, `bg-sky-100`), aby sa dal kód skopírovať do akéhokoľvek projektu. Paleta je farba aplikácie, nie obsahu lekcií.
- Kontrasty sú vypočítané podľa WCAG z hex hodnôt. Po `init` ich ešte overí axe.
- **Mono font:** `Fira Code` (cez `next/font`, rovnako ako v ukážkach prof. Žákovej).
- **Farby konceptov** ako vlastné tokeny v `globals.css` (`@theme inline`), nikdy surové farby v komponentoch aplikácie:

| Token | Význam | Použitie |
|---|---|---|
| `--html` (oranžová) | HTML | kapitola, tab, ikona |
| `--css` (modrá) | CSS | kapitola, tab |
| `--js` (žltá) | JavaScript | kapitola, tab |
| `--dom` (zelená) | DOM | kapitola, strom |
| `--diff-added`, `--diff-changed`, `--diff-removed` | Zmena v kroku | riadky kódu, ChangeLog, uzly stromu |
| `--box-margin`, `--box-border`, `--box-padding`, `--box-content` | Box model (farby ako v DevTools) | BoxOverlay, box diagram |
| `--node-element` (červená), `--node-text` (modrá), `--node-comment` (sivá) | `nodeType` (ako na slajde P06 s. 16) | DomTree |
| `--state-pending`, `--state-fulfilled`, `--state-rejected` | Stav Promise | PromiseCard |
| `--lane-stack`, `--lane-micro`, `--lane-task`, `--lane-webapi` | Pruhy event loopu | LaneBoard |

- Obsah v iframe (ukážkové stránky) tokeny aplikácie nevidí, preto v ňom používame konkrétne hodnoty.
- **Tmavý režim** cez semantické tokeny (žiadne ručné `dark:`).
- **Pohyb:** trvania 150 / 300 / 600 ms, krivka `easeOut` a presuny cez `layout`. Pri `prefers-reduced-motion` sa nahradia prechodom priehľadnosti.

### 6.13 Prístupnosť, mobil, výkon

- Každá vizualizácia má textovú alternatívu (`role="img"` s `aria-label` súhrnom stavu). Panel „Čo sa zmenilo“ je zároveň textová podoba efektu a oznamuje sa cez `aria-live`.
- Všetko sa dá ovládať klávesnicou vrátane drag and drop (behaviory UI SDK to podporujú) a posuvných čísel.
- Kontrast 4.5 : 1 pre text a 3 : 1 pre okraje vstupných polí, focus a stavy (preto `--muted-foreground` je „Secondary text“ a `--input` je „Muted text“), kontroluje axe.
- Výkon: Shiki a `tailwind-browser.js` sa načítajú lenivo (Tailwind iba po otvorení tabu), iframe sa recykluje a MDX sa rozdelí podľa routy.
- Cieľ Lighthouse ≥ 95 vo všetkých kategóriách na domovskej stránke a vzorovej lekcii.

### 6.14 Zásady implementácie: Single Responsibility Principle

Každý modul (súbor, funkcia, komponent) má **jednu zodpovednosť, teda jeden dôvod na zmenu**. Test pri písaní aj review: *dá sa modul opísať jednou vetou bez „a“?* Cieľ je, aby sa obsah, engine a vizualizácie dali meniť nezávisle a aby nový vizualizér, typ scenára alebo správa pre iframe **pridal súbor, nie zmenil existujúce**.

**Vrstvy a smer závislostí** (šípka znamená „smie importovať“):

```
app/  ──►  components/  ──►  lib/
 │                            ▲
 └──►  content/  ─────────────┘   (lekcie používajú iba buildery z lib/scenario a MDX komponenty)
```

| Vrstva | Jediná zodpovednosť | Smie importovať | Nesmie |
|---|---|---|---|
| `app/` | routy, načítanie lekcie, poskladanie layoutu | `components/`, `lib/` | obsahovať výpočty a parsovanie |
| `components/learn/` vizualizéry | vykresliť stav, ktorý dostanú v props | `components/ui`, typy z `lib/` | sandbox, scenáre, `fs`, globálny stav |
| `components/learn/scene.tsx` | poskladať časti scény a prepojiť ich cez hooky | ostatné časti `learn/`, hooky | počítať rozdiely, poznať protokol iframe |
| hooky (`use-step`, `use-sandbox`) | prepojiť React so službou z `lib/` | `lib/` | renderovať UI |
| `lib/` | čistá logika a dáta | iba `lib/` | React, `components/`, DOM aplikácie |
| `lib/sandbox/runtime/` | vykonať jednu správu v iframe | `lib/sandbox/protocol.ts` | čokoľvek z aplikácie |
| `content/` | obsah lekcií | buildery z `lib/scenario`, MDX komponenty | ostatný kód |

**Rozdelenie zodpovedností v jadre:**

| Modul | Robí | Nerobí |
|---|---|---|
| `lib/content/scan.ts` | nájde súbory kapitol a lekcií | nevaliduje, neskladá strom |
| `lib/content/schema.ts` | overí frontmatter a vráti chybu s cestou | nečíta súbory |
| `lib/content/tree.ts` | zoradí a poskladá kapitoly a lekcie | nepozná `fs` |
| `lib/scenario/css.ts` | z krokov vyrobí stavy (CSS 1..N, mapovanie riadok → krok) | neposiela nič do iframe |
| `lib/diff/style-diff.ts` | porovná dve snímky štýlov | nevie, odkiaľ snímky sú |
| `lib/sandbox/protocol.ts` | definuje správy a ich tvar | neposiela ich |
| `lib/sandbox/bridge.ts` | doručí správu a spáruje odpoveď | nepozná kroky ani lekcie |
| `runtime/handlers/patch-css.ts` | vymení štýl a vráti zmenené hodnoty | nič iné |
| `StepPlayer` | index kroku, prehrávanie, klávesy, hash v URL | nevie, čo krok obsahuje |
| `CodePanel` | zobrazí kód a označenie riadkov | nepočíta, ktoré riadky sú nové (dostane to zo scenára) |
| `ChangeLog` | zobrazí zoznam zmien | nepočíta zmeny |
| vizualizéry (`DomTree`, `LaneBoard`, …) | props → SVG alebo HTML | nenačítavajú dáta, nemajú vedľajšie efekty |

**Pravidlá:**

- **Jeden exportovaný komponent alebo jedna hlavná funkcia na súbor.** Názov súboru zodpovedá exportu (`change-log.tsx` → `ChangeLog`).
- **Logika mimo komponentov.** Čo sa dá otestovať bez Reactu, patrí do `lib/` a má unit test.
- **Vizualizéry sú „hlúpe“:** dostanú stav a vrátia obraz. Preto sa dajú ukázať v `/katalog` s fixtures a testovať bez iframe.
- **Rozširovanie pridaním:** nová správa pre iframe = záznam v `protocol.ts` a nový súbor v `handlers/`. Nový typ scenára = nový builder v `lib/scenario/`. Nový vizualizér = nový priečinok v `components/learn/`.
- **Automatická kontrola** (ESLint):
  - `no-restricted-imports`: `lib/` nesmie importovať `react` ani `components/` a vizualizéry nesmú importovať `lib/sandbox`.
  - `max-lines` 250 na súbor, `max-lines-per-function` 60 a `complexity` 10, všetko ako varovanie. Prekročenie je signál, že súbor robí viac vecí, nie automatická chyba.
- **Keep it simple:** SRP neznamená súbor na každý riadok ani abstrakcie „pre istotu“. Delí sa podľa dôvodu zmeny, nie podľa počtu riadkov. Rozhranie s jedinou implementáciou vzniká iba vtedy, keď ho treba na testy.

### 6.15 Dokumentácia

Dokumentácia je **súčasť hotovej práce**: píše sa v tom istom commite ako kód, ktorý popisuje, a je po slovensky. Čo sa dá vygenerovať z kódu, sa generuje, aby sa dokumentácia s kódom nerozišla.

| Dokument | Pre koho | Obsah | Kedy vzniká |
|---|---|---|---|
| `README.md` | každý | čo to je, spustenie (`npm i`, `npm run dev`), build, testy, nasadenie, odkazy do `docs/` | F0, priebežne |
| `docs/architektura.md` | vývojár | vrstvy a smer závislostí, tok dát (súbor → strom obsahu → scenár → sandbox → diff → vizualizér) s diagramom, pravidlá z §6.14 | F1 |
| `docs/obsah.md` | autor lekcie | pravidlá súborov, frontmatter, typy scenárov s príkladmi, štýl `explain` (vecne: príčina → efekt), Definition of Done, `npm run new` | F1 |
| `docs/engine.md` | vývojár | `Scene`, `StepPlayer`, `CodePanel`, `ChangeLog`: API, props, klávesy, hash v URL | F1 |
| `docs/sandbox-protokol.md` | vývojár | všetky správy, polia a odpovede s príkladmi | **generuje** `scripts/build-docs.mjs` z `lib/sandbox/protocol.ts` |
| `docs/vizualizery.md` | vývojár, autor | každý vizualizér: čo ukazuje, props, snímka a zoznam lekcií, ktoré ho používajú (zoznam sa generuje) | F1–F6 priebežne |
| `docs/dizajn.md` | vývojár | paleta a mapovanie tokenov, farby konceptov, pohyb, prístupnosť | F0 |
| `docs/testovanie.md` | vývojár | spúšťanie testov, písanie `verify` pre trace, E2E a agent testy | F1 |
| `docs/nasadenie.md` | správca | GitHub Pages, `basePath`, školský server | F8 |
| `docs/ai.md` | vývojár | skill `webte-tutor`, `llms.txt`, nástroje WebMCP | F7 |
| `docs/postup-ui.md` | vývojár a jeho AI agent | kedy ktorý UI skill a prompt použiť, poradie krokov pri novom vizuálnom prvku (z §6.16) | F0 |
| `docs/rozhodnutia/NNNN-nazov.md` (ADR) | vývojár | prečo sme vybrali X: kontext, zvážené možnosti, rozhodnutie, dôsledky. Prvé ADR: MDX a steps, iframe, trace s overením, objavovanie obsahu (výsledok spiku), paleta loblolly | F0 a pri každom väčšom rozhodnutí |
| `AGENTS.md` | AI agenti v repozitári | stručne: príkazy, pravidlá SRP, kde čo je, odkazy na `docs/obsah.md` a `docs/postup-ui.md` | F1 |
| TSDoc v kóde | vývojár, IDE | každý export v `lib/` a `components/learn/`: jedna veta, čo robí, parametre a pri netriviálnych príklad | spolu s kódom |
| `/katalog` | vývojár, autor | živý katalóg vizualizérov s fixtures z `tests/fixtures/visualizers/` | F1, priebežne |

**Pravidlá písania:**

- Komentáre v kóde vysvetľujú **prečo**, nie čo (to má povedať názov a TSDoc).
- Každý `docs/*.md` začína jednou vetou „čo tu nájdeš“ a končí sekciou „Súvisiace“.
- Príklady v dokumentácii pochádzajú z testov alebo fixtures, takže sú overené.
- `PLAN.md` je plán. Od F1 je zdrojom pravdy o skutočnom stave `docs/` a odchýlky od plánu sa zapisujú ako ADR.

**Kontrola v CI:** `eslint-plugin-jsdoc` vyžaduje TSDoc pri exportoch v `lib/` a `components/learn/`, `scripts/build-docs.mjs --check` zlyhá, ak generované časti nie sú aktuálne, a kontroluje sa, či relatívne odkazy v `docs/` vedú na existujúce súbory.

### 6.16 Postup pri tvorbe UI: skilly a prompty

Pri implementácii používa AI agent šesť skillov z kolekcie `emilkowalski/skills` a prompty z [aiforui.dev/prompts](https://aiforui.dev/prompts). Rovnako to platí pre človeka, ktorý pracuje s AI. Cieľ je, aby rozhodnutia o vzhľade a pohybe mali podklad (prieskum a presné hodnoty), nie odhad. Postup je zapísaný aj v `docs/postup-ui.md` a `AGENTS.md` naň odkazuje, takže ho agenti v repozitári nájdu sami.

**Inštalácia:** `npx skills@latest add emilkowalski/skills`. Na tomto počítači je kolekcia už nainštalovaná v `~/.agents/skills/` (overené 2026-12-21).

**Skilly a kedy ich použiť:**

| Skill | Kedy | Kde v projekte |
|---|---|---|
| `/ui-research` | pred stavbou nového vizualizéru alebo interakcie. Zistí, ako to riešia najlepšie produkty a knižnice, a vráti jedno odporúčanie s presnými hodnotami (stavy, klávesnica, pohyb, texty). | `StepPlayer` a časová os, prepojenie kód ↔ náhľad, `BoxOverlay` a `DomTree` (vzor: DevTools), `LaneBoard` (existujúce vizualizéry event loopu), stavebnica s drag and drop, posuvné čísla |
| `/pick-ui-library` | keď treba knižnicu na úlohu, ktorú **nepokrýva shadcn ani UI SDK** | Najprv vždy `npx shadcn@latest search` a dokumentácia UI SDK (obmedzenie z §2). V F0 ním overiť aj už zvolené knižnice (`motion`, `d3-hierarchy`, `shiki`). |
| `/animation-vocabulary` | keď treba pohybový efekt presne pomenovať v zadaní, prompte alebo dokumentácii | názvy efektov v `docs/vizualizery.md`: bliknutie zhôd selektora, presun karty medzi pruhmi, rast stromu, paket na drôte |
| `/animate` | pri **každej** novej animácii: či animovať vôbec, účel, nástroj (CSS alebo `motion`), vlastnosti, krivka a trvanie, prerušenie, odchod | všetky pohyby podľa §4 bod 5 („animuje sa iba zmena“) s tokenmi trvania z §6.12 |
| `/apple-design` | gestá, pružiny, ťahanie, prerušiteľné prechody, `prefers-reduced-motion` | stavebnica 1.2, úchyty gradientu 5.2, `Resizable` panely, ťahanie časovej osi a posuvných čísel |
| `/emil-design-eng` | doladenie hotového komponentu: stavy stlačenia a hoveru, oneskorenie tooltipov, pôvod popoveru, transition vs keyframes. Výstup je tabuľka Pred / Po / Prečo. | ovládanie krokov, body na časovej osi, `CodePanel`, `ChangeLog`. Záverečný prechod v každej fáze. |

**Poradie pri novom vizuálnom prvku:**

1. Prompt *Make it verifiable*: dohodnúť, ako sa overí, že prvok funguje (test, snímka, agent test).
2. `/ui-research` → jedno odporúčanie s presnými hodnotami.
3. `/pick-ui-library`, iba ak shadcn a UI SDK nestačia.
4. Implementácia podľa §6.14.
5. `/animation-vocabulary` pomenuje efekt, `/animate` ho postaví, pri gestách a pružinách s `/apple-design`.
6. `/emil-design-eng` doladí detaily.
7. Prompt *Could this be simpler?*

**Prompty z aiforui.dev/prompts.** Text promptu sa kopíruje zo stránky, kde sú uvedení aj autori. Tu je iba to, kedy ktorý prompt v projekte použiť:

| Skupina | Prompt | Kedy v tomto projekte |
|---|---|---|
| Doladenie | **Polish pass** | koniec každej fázy na lekciách danej kapitoly: viac šírok, dotyk, pomalé 3G, snímky pred a po |
| | **Fix layout shift** | F1 a F8: načítanie iframe, Shiki a Tailwindu nesmie posúvať stránku. Panel „Čo sa zmenilo“ s rôznym počtom riadkov nesmie posúvať ovládanie krokov (rezervovaná výška). |
| | **Size skeletons to the real UI** | `Skeleton` pre lenivo načítaný kód, náhľad a vizualizéry |
| | **Keyboard only** | F1 (ovládanie krokov, `CodePanel`, posuvné čísla), F3 (stavebnica), F8 (celý web) |
| Uberanie | **Cut the extra words** | texty `explain`, popisky a úvodné vety lekcií (princíp 8: vecný jazyk) |
| | **Remove the slop** | review každej lekcie: preč všetko, čo nepomáha vidieť efekt kódu |
| | **Rebuild on a scale** | iba škála medzier a typografie. Limit 5 farieb tu **neplatí**, lebo farby konceptov, zmien a box modelu nesú význam (§6.12). |
| Stav a architektúra | **Implicit state machines** | `StepPlayer` (hrá, pauza, koniec), sandbox (načítava, pripravený, chyba), `Predict` (otázka, odpoveď, odhalenie) |
| | **Learn from last week's bugs** | na konci každej fázy, výstup ako ADR |
| Výkon | **The missing 10x** | sandbox: „krok N = znova od nuly“ pri DOM a canvas scenároch, `patch-css` vs `render` |
| | **A smaller first load** | F8 (cieľ Lighthouse ≥ 95): veľkosť JS a LCP pred a po |
| | **Faster web fonts** | Inter a Fira Code: podmnožina znakov musí obsahovať **slovenskú diakritiku** (latin-ext: ľ, š, č, ť, ž, ô, ä, ĺ, ŕ …) |
| Kontrola práce | **Make it verifiable** | pred každou úlohou z implementačného plánu |
| | **Hand off the plan** | keď sa úloha odovzdá inému agentovi, napr. písanie lekcií podľa `docs/obsah.md` |
| | **Everything that's broken** | koniec fázy, pred jej commitom |
| | **Could this be simpler?** | po každej väčšej zmene, spolu s §6.14 |
| | **A little delusional** | príležitostne pri výkone a veľkosti kódu. Výsledok vždy overiť testami. |

Voliteľne v F8 je k dispozícii aj reťaz z [aiforui.dev/polish](https://aiforui.dev/polish) z tej istej kolekcie: `/break-ui` → `/fix-layout-shift` → `/mobile-native` → `/review-animations` → `/emil-design-eng`.

---

## 7. Osnova a detailný návrh lekcií

### 7.0 Prehľad (rozsah B, 30 lekcií)

Lekcie 2.3 a 3.4 sú zlúčené do susedných, z ďalších sa vyradil opakovaný materiál ([ADR 0030](docs/rozhodnutia/0030-zlucenie-lekcii.md)). Lekcia 4.2 je vyradená ([ADR 0031](docs/rozhodnutia/0031-vyradenie-scope.md)). Lekcia 3.3 je vyradená ([ADR 0048](docs/rozhodnutia/0048-vyradenie-navigacie.md)). Lekcia 3.8 je vyradená ([ADR 0049](docs/rozhodnutia/0049-vyradenie-memory-leaks.md)). Web má 24 lekcií.

| # | Lekcia | Prednáška | Scenár | Hlavný vizualizér |
|---|---|---|---|---|
| **00 Úvod** | | | | |
| 0.1 | Ako funguje web | P01 | trace + CSS | NetworkWire, Waterfall |
| **01 HTML** | | | | |
| 1.1 | Kostra a blokové vs riadkové prvky | P01 | CSS | obrysy, `display` prepínač |
| 1.2 | Sémantické tagy a stavebnica | P01 | trace + voľná | drag and drop builder, landmarky |
| 1.3 | Atlas HTML tagov | P01 | voľná | karty, predvolené štýly |
| **02 CSS** | | | | |
| 2.1 | Anatómia pravidla, pripojenie CSS a Tailwind | P02, P11 | CSS | rozklad pravidla |
| 2.2 | Selektory | P02, P03 | CSS | SelectorLens |
| 2.3 | Dedičnosť, hromadná a kontextová deklarácia | P02 | CSS | šírenie hodnoty stromom |
| 2.4 | Špecificita a kaskáda | P03 | CSS | SpecificityBoard |
| 2.5 | Box model | P02 | CSS | BoxOverlay |
| 2.6 | Text pred CSS a po ňom | P01, P02 | CSS | DevTools checkboxy |
| 2.7 | Tabuľka | P02 | CSS | NthRuler |
| 2.8 | Layout | P02, P03 | CSS | karty float a position |
| 2.9 | Flexbox | P03 | CSS | karty kontajnera a položiek |
| 2.10 | Grid a responzivita | P03, P11 | CSS | čiary a oblasti, karty `auto-fit` a `@media` |
| **03 Prehliadač a DOM** | | | | |
| 3.1 | Od HTML k pixelom (DOM, CSSOM, render a accessibility tree) | P03 | trace | tri stromy |
| 3.2 | Čo je DOM a jeho história | P06, P04 | DOM | parser animácia, časová os |
| 3.3 | Navigácia v strome: Node vs Element | P06 | DOM | DomTree navigátor |
| 3.4 | Hierarchia rozhraní | P06 | DOM | LayerStack |
| 3.5 | Hľadanie prvkov | P06 | DOM | SelectorLens a kolekcie |
| 3.6 | Tvorba, vkladanie, odstraňovanie | P06 | DOM | DomTree so zónou „mimo stromu“ |
| 3.7 | Udalosti | P06, P04 | DOM + trace | cesta udalosti |
| 3.8 | Memory leaks | P04 | trace | MemoryDiagram (GC) |
| **04 JavaScript** | | | | |
| 4.1 | Kópie a referencie | P05 | trace | MemoryDiagram |
| 4.2 | Scope a closures | P05 | trace | vnorené scope a väzba closure |
| 4.3 | Event loop | P07, P04 | trace | LaneBoard, FpsMeter |
| 4.4 | Callback → Promise → async/await | P07, P08 | trace | PromiseCard, LaneBoard |
| 4.5 | Fetch, AJAX a Axios | P08 | trace | NetworkWire, Waterfall, JsonViewer |
| 4.6 | Cookies, localStorage, sessionStorage | P09 | voľná + trace | StorageInspector |
| **05 Grafika** | | | | |
| 5.1 | SVG vs Canvas | P11 | trace | dve plochy vedľa seba |
| 5.2 | Kreslíme na canvas | P11 | canvas | CanvasStage |

### 7.1 Šablóna popisu lekcie

Každá lekcia nižšie má tieto body: **Zdroj** (prednáška a strana) · **Čo ukazuje** (jedna veta: ktorý kód a aký efekt) · **Scény** (vľavo kód, vpravo vizuál, zoznam krokov a čo sa pri každom zmení) · **Vyskúšaj** (voľný režim) · **Tailwind** (pri CSS) · **Predpoveď/Kvíz** · **Pozor na** (časté chyby).

Pri každom kroku platí formát z [§5](#5-formát-vysvetlenia-kód--efekt): zmena v kóde, efekt na stránke, panel „Čo sa zmenilo“ a krátke vysvetlenie. Pri CSS krokoch navyše „zamier a zmeň“ a parita s Tailwindom.

**Ukážkový obsah:** kde prednáška má príklad, použijeme ho. Inde je neutrálny obsah: Lorem ipsum (ako na slajdoch P03), generické položky („Položka 1“), jednoduchá stránka s hlavičkou, navigáciou, článkom, bočným panelom a pätou.

---

### 00 · Úvod

#### 0.1 Ako funguje web

- **Zdroj:** P01 s. 4–5 (WWW, klient/server, HTTP, štyri technológie).
- **Čo ukazuje:** čo sa deje medzi zadaním URL a vykreslenou stránkou a čo k stránke pridá HTML, CSS a JS.
- **Scéna A · Cesta stránky** (vyradená, [ADR 0044](docs/rozhodnutia/0044-uvod-bez-cesty-stranky.md); `NetworkWire`, `Waterfall`). Vľavo je surový HTTP text (request a response) so zvýraznením aktuálnych riadkov.
  1. URL v adresnom riadku.
  2. Prehliadač pošle paket `GET /index.html` (hlavičky `Host` a `Accept`). *Zmenilo sa:* `+1 request (čaká)`.
  3. Server odpovie `200 OK` s `Content-Type: text/html` a telom. *Zmenilo sa:* `request 1: 200, 1.2 kB`.
  4. Prehliadač číta HTML a nájde `<link href="styly.css">` a `<script src="app.js">`. Vyrazia ďalšie dva pakety. *Zmenilo sa:* `+2 requesty`.
  5. Waterfall ukáže tri requesty v čase (HTML musí prísť prvé).
  6. Stránka sa vykreslí.
- **Scéna B · Tri vrstvy** (CSS kumulatívny). Rovnaká jednoduchá stránka a tri `Switch` prepínače: **HTML** / **CSS** / **JS**. Bez CSS je surový dokument s predvolenými štýlmi, bez JS tlačidlo „Pridať“ nereaguje (panel zmien: „po kliknutí: žiadna zmena v DOM“). Taby v kóde ukazujú tri súbory.
- **Kvíz:** „Čo prehliadač stiahne ako prvé?“ a „Ktorá vrstva zariadi, že tlačidlo reaguje?“
- **Pozor na:** HTML nie je programovací jazyk (P01 s. 6).

---

### 01 · HTML

#### 1.1 Kostra dokumentu a blokové vs riadkové prvky

- **Zdroj:** P01 s. 11–13 (syntax, kostra), s. 16 (`div` vs `span`).
- **Zmena:** „Vyskúšaj“ je v 2.5 (kroky 5 až 7 boli vyradené), do kostry pribudli významové prvky ([ADR 0045](docs/rozhodnutia/0045-display-v-box-modeli.md)).
- **Čo ukazuje:** ako `display` určuje, či prvok zaberie celý riadok, alebo tečie v texte.
- **Scéna** (CSS kumulatívny; náhľad má zapnuté **obrysy so štítkami tagov** cez `Switch`):
  1. Kostra `<!DOCTYPE html>`, `<html lang="sk">`, `<head>`, `<body>` a malý strom vedľa (head a body sú dve vetvy).
  2. `<div>` zaberie celú šírku. *Zmenilo sa:* `div šírka = 100 % rodiča (720 px)`.
  3. Druhý `<div>` ide pod prvý. *Zmenilo sa:* `div#2 y: 0 → 24 px`.
  4. `<span>` v odseku tečie v riadku textu. *Zmenilo sa:* `span šírka = šírka textu (86 px)`.
  5. `span { width: 200px }`: **nič sa nestane**. *Zmenilo sa:* `žiadna zmena`, vysvetlenie: na riadkové prvky sa `width` neuplatňuje.
  6. `display: inline-block`: šírka už funguje, ale prvok zostáva v riadku. *Zmenilo sa:* `span šírka 86 → 200 px`.
  7. `display: block`: `span` zaberie celý riadok a text za ním sa posunie pod neho.
- **Vyskúšaj:** klikni na prvok v náhľade a `ToggleGroup` `block | inline | inline-block | none` mu zmení tok.
- **Tailwind:** `block`, `inline`, `inline-block`, `hidden`. Poznámka o preflighte: v Tailwinde majú všetky prvky „vynulované“ predvolené štýly.
- **Kvíz:** „Ktoré z týchto prvkov sú predvolene blokové? `p`, `a`, `li`, `strong`, `section`“
- **Pozor na:** `div` a `span` nenesú význam. To je most k 1.2.

#### 1.2 Sémantické tagy a stavebnica (drag and drop)

> Lekcia je zrušená, stavebnica je v 1.1 a scéna A je vyradená ([ADR 0046](docs/rozhodnutia/0046-stavebnica-v-kostre.md)).

- **Zdroj:** P01 s. 17–18 a obrázok štruktúry stránky v HTML4 vs HTML5.
- **Čo ukazuje:** výmena `div`ov za sémantické tagy nezmení vzhľad, ale zmení, čo o stránke vie prehliadač a čítačka.
- **Scéna A · Z `div`ov na sémantiku** (trace: každý krok je ďalší stav HTML). Vľavo je kód v HTML4 (`<div id="header">`…), vpravo **wireframe** (bloky so štítkami) a panel **„Orientačné body pre čítačku“** (zoznam landmarkov).
  1. Všetko sú `div`y a zoznam landmarkov je prázdny.
  2. `div#header` sa zmení na `<header>`: blok sa animovane premenuje. *Zmenilo sa:* `+ landmark banner`, `vzhľad: bez zmeny`.
  3. `div#nav` → `<nav>` (`+ navigation`).
  4. `div.article` → `<article>`, `div.section` → `<section>`.
  5. `div#sidebar` → `<aside>` (`+ complementary`).
  6. `div#footer` → `<footer>` (`+ contentinfo`).
  7. Súhrn: vzhľad sa ani raz nezmenil, zmenil sa význam pre čítačky, vyhľadávače a ľudí, ktorí kód čítajú.
- **Scéna B · Stavebnica** (voľná). Kód je vľavo a generuje sa živo.
  - **Paleta** (lišta nad plátnom): `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `h1`–`h3`, `p`, `figure`, `address`, `div`, `span`. Každá karta má ikonu, názov a jednu vetu o účele (z P01 s. 18).
  - **Plátno:** bloky sa vnárajú pustením *do* kontajnera (`createTransfer`) a preusporadúvajú ťahaním (`createReorder`). Klávesnicou: vyber blok a zvoľ `Menu` „Presuň do…“.
  - **Jemná validácia** (pravidlá z P01): `header` nesmie byť vnorený do `footer`, `address` ani `header`, `main` môže byť iba jeden a `article` by mal mať nadpis. Pri chybe sa zobrazí `Badge` s varovaním na bloku a vysvetlenie v `Popover`.
  - **Výzva:** „Postav rozloženie z obrázka“ (cieľová štruktúra). Tlačidlo „Skontroluj“ porovná stromy a ukáže rozdiely.
- **Pozor na:** `section` nie je náhrada `div`u na štýlovanie. Má mať tému, ideálne aj nadpis.

#### 1.3 Atlas HTML tagov

- **Zdroj:** P01 s. 12 (párové a nepárové tagy, atribúty), s. 19 (písmo), s. 20 (odkazy), s. 21–24 (obrázky).
- **Čo ukazuje:** všetky bežné tagy na jednom mieste. Každý má živú ukážku a predvolený štýl, ktorý mu dá prehliadač.
- **Rozloženie:** filter (`Input` a `ToggleGroup` kategórií: Štruktúra, Text, Zoznamy, Odkazy a médiá, Tabuľky, Formuláre, Sémantika) a mriežka kariet.
- **Karta tagu:** názov, `Badge` párový/nepárový a blokový/riadkový, jedna veta účelu a malá živá ukážka (zdieľaný iframe s predvolenými štýlmi prehliadača).
- **Detail** (`Sheet`): príklad kódu, **predvolený štýl prehliadača** ako panel zmien oproti `div`u (napr. `h1: font-size 16 → 32 px, margin 0 → 21.4 px`), dôležité atribúty, „kedy použiť / kedy nie“ (`b` vs `strong`, `i` vs `em`, `q` vs `blockquote`) a absolútny vs relatívny odkaz s interaktívnym diagramom ciest (`../`).
- **Dáta:** `content/01-html/03-atlas-tagov.tags.ts` (pole objektov). Pridať tag znamená pridať jeden objekt.
- **Kvíz:** veta so zvýrazneným slovom, študent vyberie správny tag (`strong`, `em`, `mark`, `code`, `kbd`, `cite`).

---

### 02 · CSS

#### 2.1 Anatómia pravidla, pripojenie CSS a Tailwind

> Scéna o Tailwinde je vyradená na žiadosť autora webu (2026-12-30), lekcia sa volá „Anatómia pravidla a pripojenie CSS“. Triedy ukazuje pravý stĺpec prvej ukážky ([ADR 0047](docs/rozhodnutia/0047-css-ukazka-v-dvoch-stlpcoch.md)).

- **Zdroj:** P02 s. 2–6 (CSS, prepojenie HTML a CSS, základné pojmy), P11 s. 9 (Tailwind).
- **Čo ukazuje:** z čoho sa skladá CSS pravidlo, ktorá časť čo ovplyvní, a že Tailwind triedy sú nakoniec tiež CSS.
- **Scéna A · Rozklad pravidla.** `p { color: blue; font-size: 120%; }` (príklad z P02 s. 6)
  1. **Selektor** `p` sa zvýrazní a v náhľade bliknú všetky odseky. *Zmenilo sa:* `vybrané: 3× p`.
  2. **Deklarácia** (zátvorky a bodkočiarky).
  3. **Vlastnosť** `color`.
  4. **Hodnota** `blue`. *Zmenilo sa:* `p color: rgb(0,0,0) → rgb(0,0,255)`.
  5. Druhá deklarácia `font-size: 120%`. *Zmenilo sa:* `p font-size 16 → 19.2 px`.
  Popisky sú ako na slajde P02 s. 6 a pri hoveri sa ukáže časť pravidla.
- **Scéna B · Kam s CSS:** taby *inline* / *interný* / *externý*. Výsledok je rovnaký. Vizuálne vidno, **kde CSS je** (ikona súboru `index.html` vs `styly.css`) a koľko requestov to stojí (odkaz na 0.1).
- **Scéna C · To isté v Tailwinde:** `<h1 class="text-blue-700 text-2xl">`. Prepojenie pri hoveri `color: … ↔ text-blue-700`. Tlačidlo **„Ukáž vygenerované CSS“** prečíta štýly, ktoré vygeneroval `@tailwindcss/browser` v iframe.
- **Kvíz:** pomenuj časti pravidla (presuň štítky na správne miesto, `createTransfer`).
- **Pozor na:** chýbajúca bodkočiarka zruší aj nasledujúcu deklaráciu (krok s chybou, panel zmien ukáže, že sa neuplatnila). *(Vyradené na žiadosť autora webu 2026-12-30.)*

#### 2.2 Selektory

- **Zdroj:** P02 s. 10 (typ, trieda, id, univerzálny, pseudotrieda), P03 s. 2–6 (pseudoprvky, CSS2.1 a CSS3 selektory, potomok, súrodenec, atribúty).
- **Čo ukazuje:** ktoré prvky daný selektor vyberie, zároveň v stránke aj v DOM strome.
- **Scéna** (`SelectorLens`). Vľavo je HTML s dvoma zoznamami (jeden vnorený), nadpismi a odsekmi (Lorem ipsum ako na slajde P03 s. 4) a nad náhľadom riadok so selektorom. Vpravo je náhľad a mini strom vedľa seba a zhody svietia v oboch. Panel zmien ukazuje počet zhôd a ich cesty.
  1. `li`: všetky položky (`9 zhôd`).
  2. `.cena`: trieda.
  3. `#akcia`: id, jedna zhoda.
  4. `ul li`: **potomok**, vrátane vnoreného zoznamu (v strome šípky cez viac úrovní).
  5. `ul > li`: **dieťa**, iba priame deti (vnorené zhasnú, `9 → 6 zhôd`). Najdôležitejší kontrast lekcie.
  6. `h2 + p`: **susedný súrodenec** (iba prvý odsek za nadpisom).
  7. `h2 ~ p`: všetci nasledujúci súrodenci.
  8. `[data-akcia]`, `a[href^="https"]`: atribúty.
  9. `li:nth-child(odd)`, `li:first-child`, `li:not(.vypredane)`: štrukturálne pseudotriedy.
  10. `a:hover`: prejdi myšou (alebo `force-state`).
- *Selektorový golf je vyradený na žiadosť autora webu (2026-12-30), `SelectorGolf` ostáva v katalógu.*
- **Vyskúšaj:** **Selektorový golf**, päť výziev („Vyber iba položky s atribútom `data-akcia` v druhom zozname“). Študent píše do `Input`, zhody sa ukazujú naživo, neplatný selektor má zrozumiteľnú hlášku a pri zhode s cieľom sa výzva splní. Krátky selektor dostane bonusovú hviezdičku.
- **Tailwind:** triedy priamo na prvkoch. Štruktúra cez varianty `first:`, `odd:`, `hover:`, `[&>li]:`, `group-hover:`, `peer-checked:`. Tabuľka „CSS selektor → Tailwind zápis“.
- **Kvíz:** „Ktoré prvky vyberie `div > p`?“ (klik na prvky v náhľade).

#### 2.3 Dedičnosť, hromadná a kontextová deklarácia

> Zlúčené do 2.2 a 2.4 ([ADR 0030](docs/rozhodnutia/0030-zlucenie-lekcii.md)).

- **Zdroj:** P02 s. 12 a slajd „Deklarácie“.
- **Čo ukazuje:** ktoré hodnoty sa šíria z rodiča na potomkov, a ako čiarka a medzera v selektore menia, čo sa vyberie.
- **Scéna A · Šírenie hodnoty stromom** (strom a náhľad):
  1. `body { color: brown }`: hodnota sa animovane šíri stromom do všetkých textov. *Zmenilo sa:* `color: 14 prvkov (zdedené)`.
  2. `body { border: 1px solid }`: **nešíri sa**, rámik má iba `body`. *Zmenilo sa:* `border: 1 prvok`.
  3. Tabuľka dedí / nededí: `color`, `font-*`, `line-height`, `visibility` vs `margin`, `padding`, `border`, `background`, `width`.
  4. `aside { color: gray }`: v podstrome sa hodnota prepíše.
  5. `border: inherit` na dieťati: vynútená dedičnosť.
- **Scéna B · Čiarka a medzera:**
  1. `h1, h2, h3, .cervena { color: red }`: čiarka znamená „a aj“ a svieti všetko.
  2. **Pasca:** `h1 h2 { … }` bez čiarky je kontextový selektor a **nič sa nevyberie** (`0 zhôd`).
  3. `li a { font-weight: bold }`: kontextová deklarácia.
  4. `a li`: opačné poradie, nič. „Záleží na poradí“ (P02 s. 12).
- **Tailwind:** dedičnosť funguje rovnako (`text-amber-900` na rodičovi). Hromadnú deklaráciu Tailwind nemá: použije sa komponent alebo `@apply` (P11 s. 9), kontext cez `[&_a]:font-bold` na `li`.

#### 2.4 Špecificita a kaskáda

- **Zdroj:** P03 s. 7–9.
- **Čo ukazuje:** keď viac pravidiel nastavuje tú istú vlastnosť toho istého prvku, ktoré vyhrá a prečo.
- **Scéna** (`SpecificityBoard`). Vľavo sú pravidlá pre jeden `<h1 id="header" class="title">` (príklad z P03 s. 7). Vpravo je nadpis a pod ním karty pravidiel so skóre (ID, trieda, prvok) zoradené podľa sily. Víťaz svieti a porazené deklarácie sú **prečiarknuté ako v DevTools**. Panel zmien ukazuje výslednú hodnotu a ktoré pravidlo ju dodalo.
  1. `h1 { color: black }` (0,0,1), jediné pravidlo.
  2. **Predpoveď:** pridáme `.title { color: red }`. Ktoré vyhrá? Odhalenie: (0,1,0) > (0,0,1). *Zmenilo sa:* `color black → red (z .title)`.
  3. `#header { color: blue }` (1,0,0). Porovnáva sa zľava, takže jedno ID prebije ľubovoľný počet tried.
  4. Remíza: dve pravidlá (0,1,0). Vyhrá **neskoršie** a šípkami ↑↓ sa dá zmeniť poradie.
  5. `style="color: green"`: inline štýl stojí nad celou tabuľou.
  6. `color: purple !important` prebije všetko. Varovanie, prečo to v praxi nepoužívať.
  7. `:where(.title)` má 0 a `:is(#header)` preberá najsilnejší argument.
  8. `*` a kombinátory (`>`, `+`, `~`) majú 0.
- *Kalkulačka, hra „Ktoré vyhrá?“ a ihrisko „Dedenie farby“ sú vyradené na žiadosť autora webu (2026-12-30), komponenty ostávajú v katalógu. Remíza je iba krok prvej scény, scéna o `:where` a `:is` má tri kroky.*
- **Vyskúšaj:** **kalkulačka špecificity**. Študent napíše selektor a ten sa rozfarbí na tokeny (ID červené, triedy modré, prvky sivé) s vektorom. Potom mini hra „Ktoré vyhrá?“ (5 kôl, dva selektory, vyber víťaza).
- **Tailwind:** utility majú takmer všetky rovnakú špecificitu (0,1,0). Rozhoduje **poradie v štýlovom hárku, nie v atribúte `class`**. Prekvapenie: `class="text-blue-500 text-red-500"` aj `class="text-red-500 text-blue-500"` dajú rovnaký výsledok. Na vynútenie slúži `!`. *(Vyradené z lekcie, `GeneratedCss` ostáva v katalógu.)*
- **Pozor na:** „neskoršie vyhráva“ platí iba pri rovnakej špecificite.

#### 2.5 Box model

- **Zdroj:** P02 s. 13 a obrázky blokového modelu a príkladu `ul`/`li`.
- **Čo ukazuje:** ako `width`, `padding`, `border`, `margin` a `box-sizing` menia skutočnú veľkosť prvku a priestor okolo neho.
- **Scéna A** (`BoxOverlay` a box diagram ako v DevTools Computed). Vľavo kód s **posuvnými číslami**.
  1. Iba obsah (`width: 200px`), modrá plocha.
  2. `padding: 20px`: zelená vrstva. *Zmenilo sa:* `šírka 200 → 240 px`, výpočet `200 + 20 + 20 = 240`.
  3. `border: 5px solid`: žltá vrstva. *Zmenilo sa:* `šírka 240 → 250 px`.
  4. `margin: 16px`: oranžový priestor **mimo** prvku. *Zmenilo sa:* `šírka bez zmeny`, `pozícia x 0 → 16 px`.
  5. Pozadie končí na borderi, margin je priehľadný (zapnuté pozadie, aby to bolo vidno).
  6. **Kolaps marginov:** dva prvky pod sebou, medzera `16 + 16 = 16`, nie 32 (šípky, **predpoveď**).
  7. `box-sizing: border-box`. *Zmenilo sa:* `celá šírka 250 → 200 px`, `obsah 200 → 150 px`.
- **Scéna B · `ul` a `li`** (príklad zo slajdu): `ul padding` vs `li margin` vs `li padding`. Pri hoveri popisky a štyri prepínače zapnú každú vrstvu zvlášť.
- **Vyskúšaj:** `Slider` pre `width`, `padding`, `border`, `margin`, prepínač strán (všetky / hore / vpravo / dole / vľavo) a `ToggleGroup` `content-box | border-box`. Panel zmien sa prepočítava naživo.
- **Tailwind:** `w-[200px] p-5 border-[5px] m-4 box-border`. Pri slideri sa trieda prepisuje naživo a ukáže sa škála (`p-5 = 1.25rem = 20px`, jednotka 0.25rem).
- **Kvíz:** „Aká je celková šírka?“ (výpočet so štyrmi hodnotami).
- **Zmena:** pozadie je súčasťou prvého kroku, scéna A má šesť krokov bez posuvných čísel; scéna B má navyše `li padding` a únik marginu z rodiča ([ADR 0047](docs/rozhodnutia/0047-css-ukazka-v-dvoch-stlpcoch.md)).

#### 2.6 Text pred CSS a po ňom (iteratívne)

- **Zdroj:** P01 s. 19–20 (tagy pre text, odkazy), P02 s. 11 (štýly odkazov, poradie L-V-F-H-A), s. 18–19 (písmo, `@font-face`), s. 23 (jednotky).
- **Čo ukazuje:** ako jednotlivé textové vlastnosti postupne menia surový HTML článok.
- **Scéna** (CSS kumulatívny a **checkboxy ako v DevTools**: každé pravidlo sa dá kedykoľvek vypnúť alebo zapnúť, nielen lineárne). Vpravo článok (Lorem ipsum) s `h1`, `p`, `a`, `blockquote`, `pre>code`, `ul`, `strong`, `em`.
  0. Surové HTML s predvolenými štýlmi prehliadača.
  1. `font-family`: systémový font namiesto Times. *Zmenilo sa:* `font-family Times → system-ui`.
  2. `color` a `background`: tmavý text na svetlom pozadí (merač kontrastu, napr. `kontrast 21 → 12.6 : 1`).
  3. `font-size` a `font-weight`: hierarchia nadpisov.
  4. `line-height` a `max-width: 65ch` (P02 s. 18: riadok má asi 52 znakov). *Zmenilo sa:* `znakov na riadok ~140 → ~65`.
  5. `margin`: rytmus medzi odsekmi.
  6. Odsadenie zľava a sprava (`margin-inline`, `text-indent`, `padding-left` pre citát).
  7. `blockquote`: `padding`, pozadie, ľavý `border`.
  8. Odkazy: stavy `:link`, `:visited`, `:focus-visible`, `:hover`, `:active`. `ToggleGroup` „simuluj stav“. **Pasca L-V-F-H-A:** prehodíme poradie a `:hover` prestane fungovať. Panel zmien ukáže, ktoré pravidlo vyhralo (rovnaká špecificita, rozhoduje poradie, odkaz na 2.4).
  9. `pre` a `code`: `font-family: monospace`, pozadie, `overflow-x: auto`, `white-space`.
  10. `border` na obrázku a kartičke.
  11. `border-radius`.
  12. Bonus: `@font-face` s vlastným písmom a `font-display: swap`.
- **Tailwind:** triedy pribúdajú na prvkoch (`font-sans`, `text-zinc-800`, `text-4xl font-bold`, `leading-relaxed max-w-prose`, `hover:underline`, …). **Zastávka:** porovnanie vedľa seba „predvolené štýly prehliadača vs preflight“. V Tailwinde je `h1` na začiatku rovnako veľký ako `p`.
- **Pozor na:** `px` vs `rem` (prístupnosť pri zväčšení písma).
- **Zmena:** kroky o farbe odkazu a bloku kódu (`pre`, `code`) boli vyradené; jednotky porovnávajú `px`, `rem`, `em` a triedy Tailwindu. Pravidlá sa nedajú vypínať políčkami, odsadenie prvého riadku je vyradené a stavy odkazu sú tabuľka `LinkStatesTable` so živými odkazmi, jednotky prepočítava `FontUnits` (simulácia `LinkStates` ostáva v katalógu).

#### 2.7 Tabuľka (prepracovaná `tabulka.html`)

- **Zdroj:** P02 s. 26, ukážka prof. Žákovej (odkaz „Pôvodná ukážka“).
- **Čo ukazuje:** ako 11 CSS pravidiel s pseudotriedami postupne zmení surovú HTML tabuľku.
- **Dáta:** rovnaké ako v pôvodnej ukážke (tovar, cena, množstvo, spolu, medzisúčet, zľava 5 %, výsledná cena).
- **Scéna:** 11 krokov presne podľa pôvodnej ukážky (`table { width; border-collapse }` → … → `tr:nth-last-child(-n+3) td { text-align: right }`) a autoplay, ako bolo v origináli „Spustiť automaticky“. **Vylepšenia:**
  - **Zamier a zmeň:** pred každým pravidlom bliknú vybrané bunky. Napríklad `td:nth-child(n+2)` rozsvieti stĺpce 2–4.
  - **NthRuler:** pri `nth-*` krokoch sa na riadkoch a bunkách objavia čísla (1, 2, 3…) a mini tabuľka `n = 0, 1, 2 → 2, 3, 4`. Pri `nth-last-child` sa čísluje od konca.
  - **Panel zmien:** napr. `td:nth-child(n+2): 18 buniek, text-align left → right`.
  - Vysvetlenie preloží vzorec: „`n+2` = od druhého ďalej“, „`-n+3` = posledné tri“.
- **Vyskúšaj:** **nth ihrisko**: `Input` so vzorcom `an+b` a voľba `nth-child | nth-of-type | nth-last-child` rozsvieti riadky.
- **Zmena:** kód je v dvoch stĺpcoch, ihrisko vyfarbuje skutočné odseky medzi nadpismi, má hotové vzorce, CSS aj Tailwind a pri každom prvku dôvod. Odkaz „Pôvodná ukážka“ je z lekcie odstránený.
- **Tailwind:** `even:bg-zinc-100` na `tr`, `[&_td:nth-child(n+2)]:text-right` na `table`, `last:font-bold`. Úprimné porovnanie: štrukturálne selektory sú v Tailwinde dlhšie. Kedy je čisté CSS lepšie (P11 s. 9: Tailwind „vyžaduje dobrú znalosť natívneho CSS“).

#### 2.8 Layout

- **Zdroj:** P03 s. 16 (kedysi: tabuľky, absolútne pozíciovanie, floaty; dnes: flexbox a grid), P02 s. 14–17 (floaty), P11 s. 7 (Bootstrap: od floatov k flexboxu).
- **Čo ukazuje:** to isté rozloženie (hlavička, navigácia, obsah, bočný panel, päta) postavené piatimi technikami a ako sa každá správa pri zmenách.
- **Scéna:** **časová os** (`Slider` s bodmi rokov). Kód vľavo sa mení podľa éry a výsledok vpravo vyzerá rovnako.

  | Éra | Technika | Typické „hacky“ (anotácie v kóde) |
  |---|---|---|
  | 1997 | `<table>` layout | `spacer.gif`, `cellpadding`, vnorené tabuľky |
  | 2000 | `position: absolute` | ručné výpočty `top` a `left` |
  | 2005 | `float` | clearfix, kolaps rodiča |
  | 2015 | flexbox | (pre 1D, na celú stránku to nie je ideálne) |
  | 2017 | grid | `grid-template-areas`, bez hackov |

- **Záťažový test** (`Switch` prepínače): „dlhý text v bočnom paneli“, „úzke okno (mobil)“, „prehoď poradie“. Každá éra zlyhá inak a panel zmien to ukáže číslami (napr. `prekrytie: obsah × bočný panel 120 px`, `výška rodiča 0 px`). Absolútne prvky sa prekrývajú, floaty kolabujú, tabuľka nie je responzívna a čítačka ju číta ako dáta. Grid sa prispôsobí.
- **Hodnotenie éry** (`Badge`): sémantika / responzivita / riadky kódu.
- **Tailwind:** pri ére flexbox a grid.
- **Zmena:** lekcia sa volá „Layout“ a má dve časti. `FloatCard` ukazuje obtekanie obrázka a `clear`, `PositionCards` štyri hodnoty `position` s posuvníkmi x a y. Porovnanie techník podľa období a výška rodiča s plávajúcimi stĺpcami sú vyradené. `Timeline` ostáva v katalógu.

#### 2.9 Flexbox

- **Zdroj:** P03 s. 16 (1D layout).
- **Čo ukazuje:** ako vlastnosti flex kontajnera a položiek rozmiestnia prvky v jednom smere.
- **Ukážka:** navigačná lišta (logo a tri odkazy).
- **Scéna** (`AxisOverlay` so šípkami hlavnej a priečnej osi):
  1. `display: flex`: položky sa zoradia do riadku. *Zmenilo sa:* `4 položky: pod sebou → v riadku`.
  2. Osi a `flex-direction: column`: šípky sa otočia (**predpoveď:** kam pôjde `justify-content`?).
  3. `justify-content: space-between`: logo vľavo, odkazy vpravo.
  4. `align-items: center`.
  5. `gap`.
  6. `flex-wrap: wrap`: zalomenie pri úzkom okne (náhľad sa dá zúžiť cez `Resizable`).
  7. `flex: 1`: rozdelenie voľného miesta (vizuál grow, shrink a basis s číslami).
  8. Trik `margin-left: auto`.
- **Vyskúšaj:** ihrisko s `ToggleGroup` pre každú vlastnosť kontajnera, +/− položky a klik na položku nastaví `flex-grow` a `order`.
- **Tailwind:** `flex justify-between items-center gap-4 flex-wrap` sa mapuje naživo.
- **Zmena:** kroky a ihrisko nahradili karty s ovládačmi. `FlexContainer` má smer, zarovnanie a medzeru so šípkami osí, `FlexItems` má `flex-wrap`, `flex-grow` a `margin-left: auto`. Hodnoty `-reverse`, `order` a počet položiek sú vyradené. `AxisOverlay` v režime `flex` ostáva v katalógu.

#### 2.10 Grid a responzivita

- **Zdroj:** P03 s. 15 (viewport meta), s. 16 (2D grid), P11 s. 7 (12 stĺpcov, breakpointy).
- **Čo ukazuje:** ako grid rozdelí stránku na riadky a stĺpce a ako media query a viewport menia rozloženie na mobile.
- **Scéna A** (čiary mriežky s číslami ako v DevTools):
  1. `display: grid; grid-template-columns: 200px 1fr 200px`. *Zmenilo sa:* `stĺpce: 200 | 320 | 200 px`.
  2. `grid-template-rows`.
  3. `gap`.
  4. Umiestnenie podľa čísel čiar `grid-column: 1 / 3` (čísla čiar svietia).
  5. `grid-template-areas`: pomenované oblasti ako farebné plochy. Pri hoveri nad slovom v ASCII mape v kóde sa rozsvieti oblasť.
  6. `fr` (proporčné pruhy s výpočtom).
  7. `repeat(auto-fit, minmax(150px, 1fr))`: kartičky sa preusporiadajú pri zmene šírky.
- **Scéna B · Responzivita:**
  1. `@media (max-width: 600px)`: oblasti sa preskupia pod seba. Šírka náhľadu sa ťahá úchytom (`Resizable`) a indikátor breakpointu sa prepne.
  2. **Viewport meta:** „telefón“ s meta tagom a bez neho. Bez neho sa vykreslí 980 px plocha s mikroskopickým textom (P03 s. 15).
- **Tailwind:** `grid grid-cols-[200px_1fr_200px] max-md:grid-cols-1` a tabuľka breakpointov (Tailwind `sm/md/lg` vs Bootstrap `col-md-6`).
- **Zmena:** `auto-fit` a `@media` sú karty s ovládačmi (`AutoFitCard`, `MediaCard`) namiesto krokov. Rozmery položiek ukazuje prekrytie priamo v náhľade. Simulácia telefónu bez viewport meta je vyradená, ostala veta pri media queries a otázka v kvíze.

---

### 03 · Prehliadač a DOM

#### 3.1 Od HTML k pixelom

- **Zdroj:** P03 s. 10–14 (DOM, CSSOM, render tree, accessibility tree, ARIA, vizuálna prístupnosť).
- **Čo ukazuje:** ako prehliadač z HTML a CSS spraví pixely a aký vplyv majú rôzne spôsoby skrývania a ARIA na tri stromy.
- **Scéna A · Potrubie** (trace). Päť staníc: HTML → **DOM**, CSS → **CSSOM** → **render tree** → **layout** (boxy s rozmermi) → **paint** (pixely). Dáta tečú a aktuálna stanica svieti.
- **Scéna B · Tri stromy.** Prvok (banner) a prepínače `display: none`, `visibility: hidden`, `opacity: 0`, `hidden` a `aria-hidden="true"`. Tri stĺpce **DOM / Render / Accessibility** sa aktualizujú (✓/✗ ako v tabuľke P03 s. 10) a panel zmien hovorí, z ktorého stromu prvok zmizol. DOM je skutočný, render tree sa odvodí z vypočítaných štýlov a accessibility tree je **zjednodušený model** (`Badge` „zjednodušené“).
- **Scéna C · ARIA** (príklad z P03 s. 13):
  1. `<div onclick>☰</div>`: v accessibility tree je iba text „☰“, Tab sa naň nedostane.
  2. Pridané `role="button"`, `tabindex="0"`, `aria-label="Otvoriť menu"` a `aria-expanded="false"`. *Zmenilo sa:* `role: — → button`, `name: ☰ → Otvoriť menu`, `focusable: nie → áno`.
  3. Rovnaké s natívnym `<button>`: **prvé pravidlo ARIA** („ak existuje natívny prvok, použi ho“).
  Panel „Čo prečíta čítačka“ a tlačidlo **„Prečítaj nahlas“** (Web Speech API, P08 s. 19).
- **Kvíz:** „Ktorá vlastnosť skryje prvok aj pred čítačkou?“
- **Zmena:** scénu B nahradila karta `HideCard`: jeden zvolený spôsob skrytia namiesto kombinácií, skutočné tlačidlá, tabuľka a kód v CSS aj v Tailwinde.
- **Zmena:** scéna C je vyradená aj s odhadom textu čítačky a hlasom. `ReaderPreview` ostáva v katalógu.

#### 3.2 Čo je DOM a jeho história

- **Zdroj:** P06 s. 2, 8–9 (DOM ako model, Living Standard, „DOM nie je HTML“), P04 s. 4 (DOM Level 1–3).
- **Čo ukazuje:** ako parser z HTML textu postaví strom objektov a ako sa k nemu pristupovalo v rôznych obdobiach.
- **Scéna A · Parser** (DOM scenár). Vľavo HTML text s kurzorom, ktorý prechádza token po tokene. Vpravo **strom rastie uzol po uzle** a dole je malý zásobník otvorených prvkov. Panel zmien: `+ uzol <p>`, `+ text "…"`.
  1. `<html>`: koreň (push).
  2. `<head>`, `<title>`, text a `</title>` (pop).
  3. `<body>`, `<p>`, text…
  4. Chybné HTML `<p>bez konca<p>ďalší`: parser sám uzavrie prvý `p`.
  5. `<table><tr>` bez `<tbody>`: **parser doplní `tbody`** (`Badge` „pridal parser“).
  6. Súhrn: „HTML je text, DOM je objektový strom vytvorený z neho“ (P06 s. 9).
- **Scéna B · Časová os** (vertikálne karty s ukážkou prístupu v danej dobe):
  - DOM Level 0 (Netscape): `document.forms[0].elements[0]`. **Interakcia:** prehoď poradie formulárov a adresa ukáže na zlý prvok („Problém: čo v prípade zmeny dokumentu?“, P06 s. 5).
  - Prístup cez mená: `document.myForm.stlacMa`.
  - DOM Level 1 (1998): `getElementById`. Level 2: udalosti a CSS. Level 3: načítanie a validácia.
  - Selectors API: `querySelector`.
  - WHATWG Living Standard: jedna priebežne aktualizovaná špecifikácia, W3C DOM4 ukončené v roku 2020.
- **Zmena:** scéna A (parser) aj cvičenie s dokumentom bez značiek kostry sú vyradené, ostáva graf stromu. Parser je v katalógu.

#### 3.3 Navigácia v strome: Node vs Element

> Vyradené ([ADR 0048](docs/rozhodnutia/0048-vyradenie-navigacie.md)).

- **Zdroj:** P06 s. 13–17 (vlastnosti Node, `nodeType`, Node vs Element, príklad z quirksmode, adresovanie prvkov).
- **Čo ukazuje:** kam ukáže každá navigačná vlastnosť a prečo `firstChild` niekedy vráti text namiesto prvku.
- **Ukážka:** `<p>Prvý odsek so <b>zvýrazneným slovom</b></p><p>Druhý odsek</p>` (P06 s. 16–17).
- **Scéna A · Navigátor** (`DomTree` ako graf: prvky v červených rámikoch, texty v modrých). Kurzor je na aktuálnom uzle. `ToggleGroup` alebo tlačidlá `parentNode`, `firstChild`, `lastChild`, `nextSibling`, `previousSibling` a `childNodes[i]`. Každý klik posunie kurzor a **pripíše `.firstChild` do výrazu** v kóde. Panel zmien ukazuje `nodeName`, `nodeType` a `nodeValue` aktuálneho uzla. Kroky prehrajú riadky z P06 s. 17 (`document.firstChild.lastChild.firstChild.childNodes[1].nodeName = b`).
- **Scéna B · Biele znaky:** `Switch` „HTML naformátované s odsadením“. Objavia sa textové uzly `#text "\n  "` (`+ 6 textových uzlov`) a `firstChild` zrazu vráti text, nie `p`. **Element režim** (`children`, `firstElementChild`, `nextElementSibling`) ich preskočí. Porovnanie vedľa seba ako na slajde Node vs Element.
- **Legenda `nodeType`:** 1, 3, 8, 9, 11 (tabuľka P06 s. 14).
- **Vyskúšaj:** výzva „Dostaň sa k ‚Druhý odsek‘ na čo najmenej krokov“ s počítadlom krokov.
- **Zmena:** scény A a B nahradila jedna ukážka `DomWalk` bez krokov (graf, zápis HTML a vlastnosti sa prepínajú), časť o rozhraniach je vyradená. Pôvodné krokované scény sú v katalógu.

#### 3.4 Hierarchia rozhraní

> Zlúčené do 3.3 ([ADR 0030](docs/rozhodnutia/0030-zlucenie-lekcii.md)).

- **Zdroj:** P06 s. 10–11 (Web IDL hierarchia a vrstvy HTMLButtonElement).
- **Čo ukazuje:** z ktorej vrstvy rozhraní pochádza každá vlastnosť a metóda prvku.
- **Scéna** (`LayerStack`, päť kariet ako na slajde: EventTarget → Node → Element → HTMLElement → HTMLButtonElement):
  1. Klik na tlačidlo v náhľade rozsvieti vrstvy zdola nahor.
  2. Každá metóda (`addEventListener`, `appendChild`, `classList`, `click()`, `disabled`) sa zvýrazní vo svojej vrstve.
  3. `instanceof` riadky sa vykonajú v konzole (true × 5).
  4. Výber iného prvku (`<input>`, `<a>`, `<div>`): mení sa iba posledná vrstva (panel zmien: `HTMLButtonElement → HTMLInputElement`).
  5. Výber **textového uzla**: reťaz končí pri Node → CharacterData → Text. Preto text nemá `classList`.
- **Skutočné dáta:** `proto-chain` číta reťaz `Object.getPrototypeOf` priamo v iframe, nie je ručne napísaná.

#### 3.5 Hľadanie prvkov

- **Zdroj:** P06 s. 4–7 a 18 (prístup k prvkom, rozhranie Document).
- **Čo ukazuje:** čo každá metóda vráti (jeden prvok, kolekcia, `null`) a ktoré prvky to sú.
- **Scéna** (`SelectorLens` a panel výsledku s typom a dĺžkou):
  1. `getElementById('mContainer')`: jeden prvok, typ `HTMLDivElement`.
  2. `getElementsByClassName('polozka')`: `HTMLCollection(4)`, všetky svietia.
  3. `getElementsByTagName('li')`.
  4. `querySelector('.polozka')`: **iba prvá zhoda** (odznak „1.“).
  5. `querySelectorAll('.polozka')`: `NodeList(4)`.
  6. **Živá vs statická kolekcia:** tlačidlo „Pridaj položku“. *Zmenilo sa:* `HTMLCollection.length 4 → 5`, `NodeList.length 4 → 4` (dve počítadlá vedľa seba).
  7. `getElementById('neexistuje')` vráti `null` a ďalší riadok spadne s chybou „Cannot read properties of null“. Najčastejšia chyba v zadaniach.
- **Kvíz:** „Ktorá metóda vráti živú kolekciu?“
- **Zmena:** jedna zo štyroch položiek nemá triedu, aby sa výsledky metód líšili (trieda 3, značka 4). Krok 7 s chýbajúcim prvkom je vyradený, `null` a `?.` ostali v tabuľke, zhrnutí a ťaháku. Pridané položky ostávajú aj po prechode na iný krok. Pred ukážkou je tabuľka metód.

#### 3.6 Tvorba, vkladanie, odstraňovanie

- **Zdroj:** P06 s. 18–29 (Document, DocumentFragment, vkladanie a odstraňovanie, `setAttribute`, `innerHTML` vs DOM).
- **Čo ukazuje:** ako každé volanie DOM API zmení strom aj stránku.
- **Scéna A · Kód zo slajdu po riadkoch** (DOM scenár, `DomTree` so **zónou „mimo stromu“**):
  1. `uzol = document.firstChild.lastChild`: šípka (ukazovateľ) na `body`.
  2. `uzol.removeChild(uzol.childNodes[1])`: druhý `p` vypadne zo stromu. *Zmenilo sa:* `− <p>Druhý odsek</p>`.
  3. `y = document.createElement('hr')`: uzol sa objaví v zóne „mimo stromu“ (prerušovaný rámik). *Zmenilo sa:* `+ <hr> (nepripojený)`, `stránka: bez zmeny`.
  4. `….firstChild.appendChild(y)`: uzol sa presunie na miesto a v náhľade sa objaví čiara. *Zmenilo sa:* `<hr> pripojený do <p>`.
  5. `insertBefore(y, z)`: vloží sa pred prvý `p`.
  6. `setAttribute('src', …)`: obrázok sa vymení (P06 s. 22).
- **Scéna B · `innerHTML` vs DOM API** (dva stĺpce, štyri kroky z P06 s. 24–27): vytvor `div`, s textom, s odkazom, s handlerom. Výsledný strom je rovnaký (panel zmien to potvrdí), cesta iná: reťazec, ktorý sa parsuje, vs explicitné uzly.
- **Scéna C · XSS:** `Input` „meno používateľa“ s hodnotou `<img src=x onerror=…>`. Pri `innerHTML` sa ukáže červený panel „Skript by sa spustil!“ (v sandboxe zachytené, nič sa nevykoná) a panel zmien ukáže `+ <img onerror>`. Pri `textContent` sa zobrazí iba text (`+ text`). Pravidlo: na text používať `textContent` (P06 s. 13: „bezpečný pred XSS“).
- **Scéna D · DocumentFragment:** pridanie 100 položiek. Počítadlo zápisov do živého DOM: 100 vs 1 (P06 s. 20).
- **Vyskúšaj:** mini konzola (`Input` a tlačidlo „Spusti“) nad sandboxom. Strom a panel zmien sa aktualizujú cez `MutationObserver`.
- **Zmena:** ostala iba scéna A. V deviatich krokoch z nej vznikne zoznam úloh (`createElement`, `append`, `prepend`, `before`, `cloneNode`, `classList.toggle`, `remove`), ktorý si čitateľ v krokoch 8 a 9 ovláda sám. Starší zápis z P06 je v tabuľke pred ňou. Scény B, C, D a mini konzola sú vyradené ([ADR 0050](docs/rozhodnutia/0050-vyradenie-innerhtml.md)).

#### 3.7 Udalosti

- **Zdroj:** P06 s. 12 (EventTarget), P07 s. 8–9 (callback interface, `handleEvent`), P04 s. 15 (AbortController).
- **Čo ukazuje:** kto počúva na ktorom prvku, ktoré poslucháče sa spustia, v akom poradí a čo nesie objekt udalosti.
- **Scéna A · Poslucháči:**
  1. `addEventListener('click', pridaj)`: na prvku sa objaví odznak poslucháča (ikona `Ear`, počet). *Zmenilo sa:* `button: poslucháči 0 → 1`.
  2. Klik: zobrazí sa karta objektu udalosti (`type`, `target`, `currentTarget`, `clientX`).
  3. `removeEventListener('click', () => …)` s anonymnou funkciou: **odznak zostane** (`poslucháči 1 → 1`, iná referencia).
  4. `removeEventListener('click', pridaj)`: `1 → 0`.
  5. `{ signal }` a `controller.abort()`: všetci poslucháči zmiznú naraz.
  6. `dispatchEvent(new CustomEvent('hotovo'))`: vlastná udalosť.
- **Scéna B · Cesta udalosti** (vnorené boxy `div` › `li` › `button`): bodka ide **nadol** (capture, modrá) a potom **nahor** (bubbling, oranžová). Poslucháči na úrovniach blikajú a konzola ukazuje poradie. Prepínač `stopPropagation()`. **Delegovanie:** jeden poslucháč na `ul` obslúži aj novo pridané `li`.
- **Kvíz:** poradie výpisov pri capture a bubble (preusporiadanie čipov cez `createReorder`).
- **Zmena:** scéna A ukazuje `click`, objekt udalosti, `input`, `keydown`, `preventDefault` a `removeEventListener` na jednej stránke. `AbortController` a `CustomEvent` sú iba v ťaháku, `handleEvent` je vyradený. `submit` náhľad nevyvolá, lebo iframe nemá `allow-forms`, preto `preventDefault` blokuje číslice v políčku. Cesta udalosti je scéna B bez prepínača, delegovanie je samostatná scéna C.

#### 3.8 Memory leaks

> Vyradené ([ADR 0049](docs/rozhodnutia/0049-vyradenie-memory-leaks.md)).

- **Zdroj:** P04 s. 10–15 (živá ukážka hlavného vlákna, Memory tool, pravidlo GC, štyri spôsoby prevencie).
- **Čo ukazuje:** prečo objekt, na ktorý ešte vedie referencia od `window`, nezmizne z pamäte, a ako štyri typické chyby takú referenciu nechajú.
- **Scéna A · Dosiahnuteľnosť** (`MemoryDiagram`, graf od koreňa `window`):
  1. Vzniknú objekty a šípky referencií.
  2. Zrušíme referenciu a objekt zošedne („nedosiahnuteľný“).
  3. **Mark:** GC prejde graf od `window` a označí dosiahnuteľné.
  4. **Sweep:** neoznačené sa odstránia. *Zmenilo sa:* `objekty v pamäti 6 → 4`.
  5. Pravidlo z P04 s. 15: čo je dosiahnuteľné, nezmizne, aj keď to aplikácia už nepotrebuje.
- **Scéna B · Štyri úniky** (`Tabs`, každý s `Switch` **únik ↔ oprava**, tlačidlom „Spusti 10×“ a meračom zadržaných objektov cez UI SDK `Meter`; počítadlo z vlastnej inštrumentácie, `Badge` „simulácia“, pretože `performance.memory` je neštandardné):
  1. Zabudnutý poslucháč na `window` → oprava cez `AbortController`.
  2. `setInterval` bez `clearInterval` → oprava `clearInterval`.
  3. **Detached DOM nodes**: odstránené zo stránky, ale držané v poli → oprava vynulovaním alebo `WeakMap`.
  4. Neúmyselná globálna premenná (`data = []` bez `let`) → oprava `let` a `'use strict'`.
  Pri úniku graf ukáže, ktorá šípka objekt drží (`window → listeners → handler → pole`).
- **Tip:** návod na heap snapshot v DevTools (Chrome aj Firefox, ako na P04 s. 14).

---

### 04 · JavaScript

#### 4.1 Kópie a referencie (prepracovaná `kopie.html`)

- **Zdroj:** P05 s. 4–11 (primitívne vs referenčné typy, plytká vs hlboká kópia, `const`, mutabilita, frameworky), ukážka prof. Žákovej.
- **Čo ukazuje:** čo sa pri priradení a kopírovaní naozaj skopíruje: hodnota, alebo iba šípka na ten istý objekt.
- **Scéna** (trace, `MemoryDiagram`: vľavo **stack** s menami premenných, vpravo **heap** s objektmi ako kartami a šípkami; dole `ConsolePanel` s `[Riadok N]`). Výber úryvku cez `Tabs` (sedem úryvkov z `kopie.html`: Objekty, Polia, Shallow copy, Deep copy, Mutácia `const`, Pole spread, Primitívne):
  - `const student = {…}`: karta v heape a šípka. *Zmenilo sa:* `+ objekt #1`, `student → #1`.
  - `const inyStudent = student`: **druhá šípka na tú istú kartu**. *Zmenilo sa:* `inyStudent → #1 (žiadny nový objekt)`.
  - `inyStudent.meno = "Peter"`: pole na karte blikne. *Zmenilo sa:* `#1.meno "Anna" → "Peter"`.
  - `console.log(student.meno)`: **predpoveď**, potom výpis.
  - Spread `{ ...student }`: nová karta, ale **`adresa` ukazuje na zdieľanú vnorenú kartu** (dve šípky do nej).
  - `structuredClone`: celý podstrom sa zduplikuje (`+ 2 objekty`).
  - `const` mutácia: `student.meno = …` prejde, `student = {…}` dá TypeError a pri mene premennej je zámok. `const` zamyká šípku, nie objekt.
  - Primitíva: hodnoty sú priamo v stacku, bez šípok, a skopírujú sa.
- **Scéna B · Mutabilita v praxi** (P05 s. 9–10): mutujúca `applyDiscount(cart)` vs nemutujúca (spread). Panel zmien ukáže, že pri mutujúcej verzii sa zmenil aj pôvodný objekt. Prečo na tom stavia React (P05 s. 11).
- **Overenie:** výpisy v konzole idú zo **skutočného behu** (prepis `console.log` ako v origináli). Stavy diagramu sú napísané vopred a test ich porovná s behom.

#### 4.2 Scope a closures

> Vyradené ([ADR 0031](docs/rozhodnutia/0031-vyradenie-scope.md)).

- **Zdroj:** P05 s. 7 (`var`/`let`/`const`), s. 12–14 (lexikálny scope, scope chain, closure, zapuzdrenie).
- **Čo ukazuje:** kde JS hľadá premennú a prečo vnútorná funkcia vidí premenné vonkajšej funkcie aj po jej skončení.
- **Scéna A · Vnorené scope** (oblasti global › funkcia › blok):
  1. Hľadanie premennej: zvýraznenie postupuje **zvnútra von** (scope chain). *Zmenilo sa:* `meno nájdené v: funkcia vytvorPozdrav`.
  2. `var` v bloku je viditeľný v celej funkcii, `let` iba v bloku.
  3. TDZ: prístup pred `let` dá ReferenceError (červená zóna), pri `var` vráti `undefined`.
  4. Tabuľka `var`/`let`/`const` (P05 s. 7).
- **Scéna B · Closure** (príklad `vytvorPozdrav` z P05 s. 13):
  1. `vytvorPozdrav()` sa vykoná a vznikne scope s `meno = "Anna"`.
  2. Vráti vnútornú funkciu. Scope vonkajšej funkcie by normálne zanikol…
  3. …ale vnútorná funkcia naň drží väzbu (zobrazené ako v DevTools: `[[Scopes]] → Closure (vytvorPozdrav) → meno: "Anna"`). *Zmenilo sa:* `scope vytvorPozdrav: zostáva v pamäti (1 referencia)`.
  4. `pozdrav()` neskôr prečíta `meno` z tohto scope.
  5. `vytvorPocitadlo()` dvakrát: **dva nezávislé scope** s rôznym `count`. Je to súkromný stav (P05 s. 14).
- **Bonus:** `for (var i…) setTimeout` vypíše 3, 3, 3, s `let` 0, 1, 2. Most k 4.3.

#### 4.3 Event loop

- **Zdroj:** P07 s. 2–6 (otázka, Code 1–3, diagram event loopu), P04 s. 9 (engine vs runtime), s. 10–12 (živá ukážka zamrznutého vlákna), P09 s. 2–5 (Web Workers).
- **Úvodná otázka** (z P07 s. 2): ako je možné, že jednovláknový JavaScript reaguje na kliknutia, časovače a sieť a nezamrzne?
- **Čo ukazuje:** kam putuje každý kus kódu (Call Stack, Web APIs, Microtask Queue, Task Queue) a prečo z toho vyjde dané poradie výpisov.
- **Scéna A · Code 1 → 2 → 3** (`LaneBoard`: Call Stack, Web APIs s časovačom, Microtask Queue, Task Queue, Console). Vľavo kód so zvýrazneným riadkom. Výber úryvku cez `Tabs`.
  - **Predpoveď pred spustením:** „Zoraď výpisy“ (čipy A, B, C, D preusporiadané cez `createReorder`) a potom „Skontroluj“.
  - Kroky (Code 2): `console.log("A")` na stack a do konzoly → `setTimeout` do Web APIs (časovač 0 ms) a potom do Task Queue → `Promise.resolve().then` do Microtask Queue → `console.log("D")` → stack je prázdny → event loop najprv vyprázdni Microtask Queue (C) → potom zoberie jeden task (B). Panel zmien pri každom kroku: `+ Task Queue: callback B`, `Call Stack: prázdny`, `Console: + "C"`.
  - Code 3: `queueMicrotask` zavolaný počas vybavovania microtasku sa zaradí **ešte pred** taskom, čiže 1, 6, 3, 4, 5, 2.
  - Vysvetlenie: „Event loop kód nevykonáva, iba plánuje, čo pôjde na stack“ (P07 s. 5).
- **Scéna B · Zamrznuté vlákno** (`FpsMeter` nahradila porovnávacia tabuľka, [ADR 0032](docs/rozhodnutia/0032-porovnanie-zamrznutia.md); skutočné, nie simulácia): točiaci sa spinner (rAF), tlačidlo s počítadlom klikov a `FpsMeter`.
  1. „Zablokuj na 3 s“ (busy loop): spinner zamrzne, kliky sa hromadia a **vybavia sa až potom** (vidno rad taskov, `FPS 60 → 0`).
  2. „Rozdeľ na kúsky“ (`setTimeout` alebo `scheduler.yield`): zostane plynulé.
  3. „Web Worker“: výpočet beží v inom vlákne, hlavné vlákno je voľné (P09).
- **Scéna C · Engine vs runtime** (P04 s. 9): diagram, čo patrí JS enginu (stack, heap) a čo prehliadaču (Web APIs, event loop, renderovanie).
- **Overenie:** test spustí Code 1–3 v Node `vm` a porovná poradie výpisov s posledným krokom trace.

#### 4.4 Callback → Promise → async/await

> Scény C a E sú vyradené ([ADR 0034](docs/rozhodnutia/0034-vyradenie-retaze-a-kombinatorov.md)).

- **Zdroj:** P07 s. 7–13 (callbacky, Promise, tri stavy, prehľad asynchrónneho JS, `queueMicrotask`), P08 s. 13 (async/await).
- **Čo ukazuje:** ako sa ten istý asynchrónny postup zapíše tromi spôsobmi a ako Promise mení stav a posiela hodnoty ďalej.
- **Scéna A · Callback hell:** `nacitajPouzivatela(id, (u) => nacitajObjednavky(u, (o) => nacitajDetail(o, (d) => …)))`. Odsadenie rastie s každou úrovňou a ošetrenie chýb sa opakuje na každej.
- **Scéna B · Stav Promise** (`PromiseCard`, interaktívne; ovládanie zmenil [ADR 0035](docs/rozhodnutia/0035-diagram-promise.md)):
  - Stav `pending` (spinner). Tlačidlá **Resolve(hodnota)** / **Reject(chyba)**.
  - Po vyrovnaní sa tlačidlá zamknú. Ďalší klik nespraví nič a panel zmien ukáže `stav: fulfilled → fulfilled (nezmenené)` (P07 s. 11).
  - Pripojené `.then` (zelená vetva), `.catch` (červená) a `.finally` sa rozsvietia podľa stavu.
- **Scéna C · Reťaz:** `.then(a => b).then(b => c)` ako potrubie s hodnotami ako žetónmi. Panel zmien ukazuje hodnotu po každom článku. `throw` v strede: žetón sčervenie a **preskočí** ďalšie `then` až do `.catch`.
- **Scéna D · async/await:** rovnaká reťaz prepísaná. Kód vedľa seba s prepojenými riadkami (hover). Pri `await` funkcia opustí stack a vráti sa cez microtask (malý `LaneBoard`, odkaz na 4.3).
- **Scéna E · `Promise.all` / `race`:** tri Promise paralelne s `Progress` pruhmi. `all` čaká na najpomalšiu, jedno zamietnutie zamietne všetko. `race` berie prvú.
- **Tabuľka:** `queueMicrotask` vs Promise (P07 s. 13).

#### 4.5 Fetch, AJAX a Axios

- **Zdroj:** P08 s. 2–6 (história a porovnanie AJAX/jQuery/Fetch/Axios), s. 13–17 (fetch a async/await, dve fázy, JSON vs XML).
- **Čo ukazuje:** čo sa deje na sieti a v kóde pri každom riadku `fetchData()`, a ako sa načítané dáta dostanú do stránky.
- **Scéna A · Cesta požiadavky** (`NetworkWire`, `Waterfall`, `JsonViewer`). Vľavo kód `fetchData()` zo slajdu P08 s. 13 (URL zmenená na lokálne `/api/data.json`).
  1. Zavolá sa `fetchData()`.
  2. `fetch(url)`: paket `GET /api/data.json` (hlavičky) ide na server. Promise je `pending`. **Počítadlo klikov v UI stále funguje** (asynchrónnosť).
  3. Prídu **hlavičky** `HTTP/1.1 200 OK` a `Content-Type: application/json`. Prvý `await` končí a vznikne karta `Response` (`status 200`, `ok true`, `body: ReadableStream` (zatiaľ neprečítané)). Fáza 1 podľa slajdu.
  4. `response.json()`: kúsky tela 1–4 prúdia (progress). Fáza 2.
  5. JSON sa sparsuje na JS objekt (`JsonViewer`).
  6. Dáta sa vykreslia do zoznamu na stránke. *Zmenilo sa:* `+ 5 <li> v DOM`.
  - **Prepínače chýb:** „Server vráti 404“ (**fetch sa nezamietne!**, `response.ok === false`, nutná kontrola) a „Bez internetu“ (TypeError, zvýrazní sa `catch`).
  - **Ovládanie:** `Slider` latencie (0–3 000 ms) a predvoľba „Pomalé 3G“. *(Vyradené, [ADR 0037](docs/rozhodnutia/0037-fetch-dva-promise.md).)*
  - **Reálny režim:** skutočný `fetch('/api/data.json')` (statický súbor) s návodom „otvor DevTools → Network“. Kroky bežia v deterministickej simulácii. *(Vyradené z lekcie, ostáva v katalógu, [ADR 0038](docs/rozhodnutia/0038-axios-porovnanie.md).)*
- **Scéna B · Synchrónne vs asynchrónne** (dve časové osi vedľa seba): synchrónny XHR (`open(…, false)`), počas čakania je UI zamrznuté a kliky nereagujú (označené „simulácia“, synchrónny XHR je zastaraný). Pri asynchrónnom volaní UI pruh beží ďalej.
- **Scéna C · Evolúcia** (`Tabs` s rovnakou požiadavkou):
  - **XHR:** stavy `readyState` 0 → 4 ako progres, `onreadystatechange`. *(Nahradené obsluhou `onload`, ADR 0038.)*
  - **jQuery `$.ajax`:** callbacky `beforeSend`, `success`, `error`, `complete` (P08 s. 5).
  - **fetch:** Promise.
  - **Axios:** automatický JSON, **zamietne pri 4xx a 5xx** (rozdiel oproti fetch) a **interceptory** ako krok, cez ktorý prejde request. *(Krok s interceptormi je vyradený, [ADR 0038](docs/rozhodnutia/0038-axios-porovnanie.md).)*
  - Porovnávacia `Table` (P08 s. 6).
- **Scéna D · JSON vs XML:** rovnaké dáta (vizitka z P08 s. 17) vedľa seba s počtom bajtov. Hover nad kľúčom JSON zvýrazní XML prvok. `JSON.parse` a `JSON.stringify` tam a späť a prečo nie `eval` (P08 s. 17).
- **Falošné API:** `public/api/data.json`, `public/api/data.xml`. 404 je skutočný request na neexistujúci súbor.

#### 4.6 Cookies, localStorage, sessionStorage

- **Zdroj:** P09 s. 6–11 (offline úložiská, cookies, web storage, storage objekt, IndexedDB, OPFS).
- **Čo ukazuje:** kam sa každým volaním zapíše hodnota, ako dlho tam vydrží, kto ju vidí a či sa posiela na server.
- **Scéna A · Tri úložiská** (`StorageInspector` so **skutočným** úložiskom webu; kľúče s prefixom `webte-demo:`, tlačidlo „Vyčistiť demo“). *(Rozdelená do troch záložiek bez `key`, `length` a veľkej cookie, [ADR 0040](docs/rozhodnutia/0040-uloziska-tri-zalozky.md).)*
  1. `localStorage.setItem('tema', 'tmava')`: v tabuľke pribudne riadok a ukážková stránka sa prepne na tmavú tému. *Zmenilo sa:* `localStorage +1 kľúč (9 B)`.
  2. `getItem`, `key(0)`, `length`.
  3. `setItem('nastavenia', {…})` bez `JSON.stringify` uloží `"[object Object]"` (pasca, **predpoveď**).
  4. Oprava cez `JSON.stringify` a `JSON.parse`.
  5. `removeItem` a `clear`.
  6. `document.cookie = "navstevy=3; max-age=10"`: cookie s **odpočtom** expirácie, po 10 s zmizne (skutočné, `cookies 1 → 0`).
  7. Kvóta: merače cookie 4 KB vs storage ~5 MB. Pokus o 5 KB cookie: prehliadač ju zahodí.
- **Scéna B · Čo ide na server** (`NetworkWire`): každý request nesie hlavičku `Cookie: navstevy=3`, localStorage sa nikdy neposiela. Server je simulovaný („echo“), lebo web je statický. *(Vyradené z lekcie, ostáva v katalógu, [ADR 0041](docs/rozhodnutia/0041-uloziska-bez-servera.md).)*
- **Scéna C · Taby:** tlačidlo „Otvor v novom tabe“. `sessionStorage` je pre každý tab vlastné, `localStorage` zdieľané a v druhom tabe príde udalosť `storage` ako toast (skutočné). *(Vyradené z lekcie, ostáva v katalógu, [ADR 0039](docs/rozhodnutia/0039-uloziska-bez-tabov.md).)*
- **Prakticky:** nastavenie témy prežije F5 (tlačidlo „Obnov stránku“), hodnota v `sessionStorage` prežije F5, ale nie zatvorenie tabu. *(Ostáva iba v texte a v kvíze, ADR 0039.)*
- **Ďalšie úložiská:** karta IndexedDB a OPFS (dve vety, P09 s. 10–11) a odkaz na rozsah C.
- **Atribúty cookies:** `path`, `domain`, `secure`, `SameSite` a `HttpOnly` (vysvetlenie, prečo `HttpOnly` cez JS nenastavíš).

---

### 05 · Grafika

#### 5.1 SVG vs Canvas

- **Zdroj:** P11 s. 15–19 (retained vs immediate mode, použitie, SVG v DOM).
- **Čo ukazuje:** ten istý kruh nakreslený cez SVG a cez canvas a čo z toho vyplýva pre posun, klik, DOM, zoom a výkon.
- **Scéna** (dve plochy vedľa seba, vľavo kód pre obe):
  1. Kruh v SVG aj na canvase. Vyzerajú rovnako.
  2. „Posuň kruh“: SVG zmení `setAttribute('cx')` (v `DomTree` sa zmení atribút, `cx 100 → 150`), canvas musí `clearRect` a nakresliť všetko znova (`prekreslené: celé plátno`).
  3. Klik na kruh: v SVG stačí poslucháč na `<circle>`, na canvase treba výpočet vzdialenosti od stredu (P11 s. 19).
  4. Pohľad do DOM: SVG má jeden uzol na každý tvar, canvas jediný `<canvas>`.
  5. Zoom ×4: SVG ostré, canvas pixelovaný (vektor vs raster, odkaz na P01 s. 21).
  6. 10 000 bodov: canvas plynulý, SVG ťažké (`FpsMeter`).
- **Súhrn:** tabuľka Retained vs Immediate a kedy čo (P11 s. 17).

#### 5.2 Kreslíme na canvas

- **Zdroj:** P11 s. 20–23 (Canvas API, prvé kreslenie, gradienty, obdĺžniky, text, transformácie).
- **Čo ukazuje:** ako každé volanie `ctx` posunie pero, pridá časť cesty alebo ju nakreslí.
- **Scéna** (canvas scenár s kódom z P11 s. 21, `CanvasStage` s **mriežkou súradníc**: 0,0 vľavo hore a **os y smeruje dole**, šípky osí):
  1. `getContext('2d')`.
  2. `beginPath()`, `moveTo(125, 100)`: pero sa presunie. *Zmenilo sa:* `pero → (125, 100)`.
  3. `lineTo(150, 60)`, `lineTo(175, 100)`: **nenakreslená cesta** (prerušovane), na plátne zatiaľ nič. *Zmenilo sa:* `cesta: 2 úsečky`, `pixely: bez zmeny`.
  4. `stroke()`: až teraz sa čiara nakreslí (cesta je iba plán, `stroke` alebo `fill` ho vykoná).
  5. `fill()`: výplň.
  6. `arc(150, 100, 25, 0, Math.PI, false)`: **uhlomer** ukáže začiatok a koniec v radiánoch s popiskami π. Prepínač `anticlockwise`.
  7. `closePath()`.
- **Scéna B · Gradienty:** `createLinearGradient(x0, y0, x1, y1)` s **ťahateľnými úchytmi** na plátne (pre klávesnicu sú záložné `Slider`y) a zoznamom `addColorStop`. Radiálny gradient má dve kružnice s úchytmi.
- **Scéna C · Text a transformácie:** `fillText` a vodiace čiary `textAlign` a `textBaseline` (ako na obrázku zo špecifikácie). Pri `translate`, `rotate` a `scale` sa **hýbe celá mriežka súradníc**: transformácia mení súradnicový systém, nie tvar.
- **Vyskúšaj:** posuvné čísla priamo v kóde a okamžité prekreslenie.

---

### 7.2 Definícia „hotovej“ lekcie (Definition of Done)

- [ ] Frontmatter prejde schémou, má `lecture` a `slides` odkaz.
- [ ] Úvodná veta „čo lekcia ukazuje“ (z `description`).
- [ ] Každý krok mení jednu vec, má `explain` (1–2 vety) a neprázdny panel „Čo sa zmenilo“. Scéna má 3–9 krokov.
- [ ] CSS lekcia: **parita Tailwind** (každý krok má `tw`) a fungujúce prepínanie tabov.
- [ ] Obojsmerné prepojenie kód ↔ náhľad.
- [ ] Záverečný kvíz (3–5 otázok) v súbore lekcie; web ho nezobrazuje (ADR 0051).
- [ ] Zhrnutie (3–5 bodov) a ťahák.
- [ ] Trace scenáre majú `verify` a test prechádza.
- [ ] Klávesnica (← → medzera R T), mobil, tmavý režim a `prefers-reduced-motion`.
- [ ] axe bez chýb, žiadne chyby v konzole pri prekrokovaní všetkých krokov.
- [ ] `npm run content:check` je zelený.
- [ ] Ak lekcia priniesla nový vizualizér: má vlastný priečinok, fixture v `/katalog` a záznam v `docs/vizualizery.md`.

---

## 8. AI skill pre agentov

### 8.1 Čo a prečo

Študenti používajú AI asistentov (Claude, ChatGPT, Copilot). Skill im dá **mapu webu, spôsob vysvetľovania a hranice**. Asistent potom nevysvetľuje vlastnými slovami bez kontextu, ale nasmeruje študenta na konkrétnu lekciu a krok, kde efekt kódu uvidí.

### 8.2 Štruktúra

```
skills/webte-tutor/
├─ SKILL.md
└─ references/                 # GENERUJE scripts/build-skill.mjs z content/ (nikdy ručne)
   ├─ mapa.md                  # kapitoly → lekcie → URL, popis, tagy, prednáška
   ├─ html.md, css.md, dom.md, javascript.md, grafika.md   # zhrnutia lekcií, kľúčové pojmy, časté chyby
   └─ glosar.md                # z content/_glossary.json
```

### 8.3 Návrh `SKILL.md`

```markdown
---
name: webte-tutor
description: Tutor pre predmet Webové technológie 1 (FEI STU): HTML, CSS (vanilla aj Tailwind), DOM, JavaScript (kópie, closures, event loop, Promise, fetch), cookies/localStorage a canvas/SVG. Použi, keď sa študent pýta na tieto témy, nerozumie konceptu, nevie kde začať, chce si látku precvičiť alebo sa pripravuje na skúšku. Odkazuje na interaktívne lekcie webu WEBTE Interaktívne až na konkrétny krok.
---

# WEBTE tutor

## Ako učíš
1. Zisti, čo študent už vie (jedna otázka).
2. Vysvetli vecne, čo daný kód robí a ako to zmení stránku (references/<kapitola>.md).
3. Pošli odkaz na lekciu a krok, kde to uvidí: <BASE_URL>/css/box-model/#krok-a-3.
4. Daj malú úlohu na overenie (predpoveď výstupu, „čo sa stane, keď…“).
5. Skontroluj odpoveď a vysvetli chybu, nielen správnu odpoveď.

## Pravidlá
- Odpovedaj po slovensky, kód píš ako v prednáškach.
- Hodnotené zadania a zápočtovky za študenta neriešiš celé: vedieš otázkami a vysvetľuješ koncepty. (Plagiátorstvo nie je tolerované.)
- Ak si nie si istý, over na MDN a priznaj neistotu.
- Mapa lekcií: references/mapa.md. Do references/<kapitola>.md siahni až keď je jasné, o ktorú tému ide.

## Keď beží web v prehliadači s WebMCP
Web registruje nástroje (snapshot, query, act) cez UI SDK bridge. Vieš otvoriť lekciu, posúvať kroky (`next`, `prev`, `goTo`) a prepínať CSS ↔ Tailwind, aby si študentovi ukázal presne to, o čom hovoríš.
```

### 8.4 Distribúcia

- **CLI:** `npx skills add <github-owner>/webte-resources --skill webte-tutor` (presnú syntax overiť pri implementácii; vyžaduje verejný repozitár).
- **Ručne:** skopírovať `skills/webte-tutor/` do `~/.claude/skills/` alebo nahrať ako zip do Claude.ai.
- Stránka **„Pre AI asistentov“** na webe s návodom a tlačidlom na kopírovanie príkazu.

### 8.5 `llms.txt` a agent bridge

- `public/llms.txt` (zoznam lekcií s URL a jednou vetou) a `llms-full.txt` (všetky zhrnutia) generuje `scripts/build-llms.mjs` z rovnakého stromu obsahu.
- **WebMCP:** `lib/agent.ts` vytvorí `createAgent` a zavolá `registerTools(agent, { allow: () => true })`. Akcie sú iba navigačné a nedeštruktívne, preto bez potvrdzovania. Bez `document.modelContext` sa nič nestane. Ovládacie prvky sú UI SDK časti s menami (napr. `aria-label="Kroky scény Box model"`), takže ich agent nájde podľa názvu.

---

## 9. Testovanie a kvalita

| Úroveň | Nástroj | Čo testuje |
|---|---|---|
| Unit | Vitest | `scan.ts` na fixtures (nový súbor sa objaví, neplatný frontmatter vráti chybu s cestou), `cssScenario` (kumulácia, mapovanie riadkov na kroky), `lib/diff/*` (rozdiely štýlov a DOM), `specificity.ts`, `nth.ts`, slugy a poradie |
| **Overenie trace** | Vitest a Node `vm` | Každý `traceScenario` s `verify` sa naozaj spustí a poradie výpisov sa musí zhodovať s `console` v poslednom kroku (event loop, Promise, kópie) |
| Komponenty | Vitest, Testing Library, jsdom | `StepPlayer` (klávesy, hash, autoplay, krajné kroky), `CodePanel` (klik na riadok → krok), `ChangeLog`, `Predict`, `Quiz` |
| **Agent test** (UI SDK) | Vitest | Pre každý interaktívny celok: `agent.snapshot()` má mená všetkých ovládačov a `agent.act` vie `next`, `goTo` a prepnúť tab |
| E2E | Playwright | Pre **každú lekciu zo stromu obsahu**: stránka sa načíta, prekrokujú sa všetky kroky, každý krok má neprázdny panel zmien, nesmie byť chyba v konzole, iframe sa vykreslí, mobilný viewport. Snímky obrazovky ako vizuálna regresia (voliteľne). |
| Prístupnosť | `@axe-core/playwright` | Každá lekcia bez porušení |
| Obsah | `scripts/check-content.mjs` | `explain` pri každom kroku, parita Tailwind, platné `lecture`, 4–9 krokov, existencia `verify` pri trace |
| Typy a lint | `tsc -b`, ESLint | Pozor: pri `"files": []` treba `tsc -b` (poznámka zo skillu UI SDK) |
| **Architektúra (SRP)** | ESLint `no-restricted-imports`, `max-lines`, `max-lines-per-function`, `complexity` | Hranice vrstiev z §6.14 (chyba). Limity veľkosti a zložitosti (varovanie). |
| **Dokumentácia** | `eslint-plugin-jsdoc`, `scripts/build-docs.mjs --check`, kontrola odkazov | TSDoc pri exportoch, aktuálnosť generovaných častí, funkčné relatívne odkazy v `docs/` |

CI (GitHub Actions): `lint (vrátane hraníc vrstiev a TSDoc) → typecheck → unit → docs:check → build → e2e (na out/) → deploy`.

---

## 10. Nasadenie

- `next build` vytvorí `out/` (čisté statické súbory).
- **GitHub Pages** (predvolené): workflow s `NEXT_PUBLIC_BASE_PATH=/webte-resources`. Cesty v iframe (`/vendor/tailwind-browser.js`, `/api/*`) musia rešpektovať `basePath` cez helper `asset()`.
- Alternatívy bez zmeny kódu: Vercel (static), Netlify, alebo **školský server** (stačí skopírovať `out/`).
- `trailingSlash: true` kvôli hostingom, ktoré servírujú `index.html` z priečinkov.

---

## 11. Fázy implementácie

Každá fáza končí funkčným stavom. Fázy 2–6 sa dajú čiastočne paralelizovať. **Fáza je hotová až vtedy, keď kód dodržiava §6.14 a dokumentácia podľa §6.15 je aktualizovaná** (nové moduly majú TSDoc, nové vizualizéry záznam v katalógu a v `docs/`, väčšie rozhodnutia ADR). Každý nový vizuálny prvok prejde poradím z §6.16 a každá fáza končí promptmi *Polish pass* a *Everything that's broken*.

### F0 · Základ a spike (overenie rizík)

- [x] Skilly `shadcn` a `ui-sdk` sú už nainštalované v `~/.agents/skills/` (overené 2026-12-21).
- [x] UI skilly z `emilkowalski/skills` (`ui-research`, `pick-ui-library`, `animation-vocabulary`, `animate`, `apple-design`, `emil-design-eng`) sú nainštalované v `~/.agents/skills/` (overené 2026-12-21).
- [ ] `/pick-ui-library`: overiť voľbu `motion`, `d3-hierarchy` a `shiki` voči alternatívam. Výsledok zapísať do ADR. *(Čaká na používateľa: skill sa nedá spustiť agentom (`disable-model-invocation`), treba ho spustiť ručne cez `/pick-ui-library`. Predbežné hodnotenie je v ADR 0006.)*
- [x] `docs/postup-ui.md` podľa §6.16.
- [x] `npx shadcn@latest init --preset beEgoEQi --base ui-sdk --template next` v koreni repozitára.
- [x] **Farby loblolly:** v `app/globals.css` zaregistrovať paletu (`@theme`) a prepísať tokeny `:root` a `.dark` podľa tabuľky v §6.12. `@layer ui-sdk;` musí zostať prvý riadok. Overiť svetlý aj tmavý režim a axe. *(Kontrasty overené výpočtom, build prešiel. Kontrola axe príde s nastavením Playwright a axe vo F1.)*
- [x] `output: 'export'` a overenie, že `next build` prejde.
- [x] **Spike MDX:** `@next/mdx` s frontmatter pluginmi zapísanými ako reťazce (Turbopack), dynamický import `@/content/${…}.mdx` a `generateStaticParams`. *(Hotovo: pluginy ako reťazce fungujú s Turbopackom, `lib/content` = scan → load → tree.)*
- [x] **Spike „nový súbor“:** v dev režime pridať `content/99-test/01-x.mdx` a overiť, či sa objaví v navigácii a na URL po refreshi, prípadne aj bez neho. Ak nie, nasadiť zálohu (generovaný index a watcher). *(Výsledok: nový súbor aj priečinok sa v dev režime objaví bez reštartu, záloha nebola potrebná.)*
- [x] **Spike iframe:** `srcdoc` a `@tailwindcss/browser` zo `public/vendor` funguje offline a s `basePath`. Rozdiel `getComputedStyle` pred `patch-css` a po ňom vráti správne hodnoty. *(Hotovo: runtime zbalený cez esbuild do `public/vendor/sandbox-runtime.js`, offline aj s `basePath`, panel ukázal šírku boxu 200 → 240 px. Demo `/spike/sandbox/`.)*
- [x] **Spike Shiki** na klientovi (veľkosť balíka, lenivé načítanie). *(Hotovo: Shiki sa načíta až pri prvom zvýraznení, jadro ~40 KB gzip, jazyky po ~12 KB. Fira Code s latin-ext. Pozor na F8: domovská stránka má už teraz ~180 KB gzip JS.)*
- [x] ESLint pravidlá z §6.14 (hranice vrstiev, limity) a `eslint-plugin-jsdoc`. *(Hotovo, overené skúšobnými súbormi. MDX ESLint nekontroluje, pravidlo pre `content/` platí iba pre `.ts`/`.tsx`.)*
- [x] Kostra dokumentácie: `README.md`, `docs/dizajn.md` a ADR 0001–0005 (MDX a steps, iframe, trace s overením, objavovanie obsahu podľa výsledku spiku, paleta loblolly). *(Hotovo, pribudla aj ADR 0006 o knižniciach.)*
- **Hotovo, keď:** prázdna lekcia z `content/` sa zobrazí v statickom builde, dev režim zachytí nový súbor a README popisuje, ako projekt spustiť.

### F1 · Engine a shell a vertikálny prierez *Tabuľka*

- [x] `lib/content/*` (scan, schema, tree) a `AppSidebar` generovaný zo stromu, `Breadcrumb`, `LessonPager`, ⌘K `Command`, téma. *(Hotovo. Na doladenie: v zbalenom sidebare vytŕča orezaný text loga, chýba prechod `/emil-design-eng`, tlačidlo ⌘K sa ukazuje aj na dotykových zariadeniach.)*
- [x] `StepPlayer` primitive (UI SDK) s klávesmi, hashom a autoplayom. *(Hotovo, s agent testom. Na doladenie: body krokov nie sú presne zarovnané s jazdcom časovej osi, `/animate` nebol použitý.)*
- [x] `CodePanel` (taby, zvýraznenie nových a zmenených riadkov, klik na riadok, kopírovanie). *(Hotovo. Na doladenie: farby konceptov vo svetlom režime majú 4.15–4.8 : 1, pre text treba ≥ 4.5 : 1. Pri inom uloženom tabe jeden snímok bliká prvý tab.)*
- [x] Zmenšiť `sandbox-runtime.js` (bolo ~455 KB kvôli celému zod). *(Hotovo: `zod/mini`, teraz ~27.5 KB.)*
- [x] Odstrániť demo stránky `app/spike/`, keď ich nahradí lekcia 2.7 a `/katalog`. *(Hotovo: moduly zo spike stránok majú test alebo položku v `/katalog`, doplnené testy pre `Cheatsheet` a udalosti iframe.)*
- [x] `lib/sandbox/protocol.ts`, `bridge.ts` a runtime s handlermi (render, patch-css so `watch`, set-classes, highlight, query, measure), `sandbox.tsx` a `use-sandbox.ts`. *(Hotovo, pribudli `client.ts`, `click` a `size`. Pozor: `set-classes` čaká 80 ms, kým Tailwind vygeneruje CSS (`SETTLE_MS`).)*
- [x] `ChangeLog`, `Explain`, `Predict`, `Quiz` a MDX mapovanie. *(Hotovo spolu so `Scene` (kód ↔ náhľad, zamier a zmeň, predpoveď blokuje výsledok, mobil). Na doladenie: zaokrúhľovať px v paneli zmien, nezobrazovať naraz „šírka“ aj „šírka boxu“, `<Quiz>` zatiaľ berie otázky ako prop.)*
- [x] `cssScenario` builder a `lib/diff/style-diff.ts`. *(Hotovo. Otvorené: `CodeVersions` ukazuje na každom riadku konečnú hodnotu, takže pri zmene hodnoty v neskoršom kroku (20px → 30px) vidí študent skôr 30px. Pred lekciami so zmenou hodnôt treba model rozšíriť o text riadku po krokoch.)*
- [x] **Lekcia 2.7 Tabuľka** úplne (vrátane Tailwind tabu, NthRuler a panelu zmien) ako referenčná lekcia. *(Hotovo: 11 krokov, CSS a Tailwind sa zhodujú v každom kroku, NthRuler, ihrisko, kvíz. Pribudla voľba scenára `base` (surový stav cez `@layer base` kvôli Tailwind preflightu). Na doladenie: prázdny riadok medzi pravidlami sa značí ako nový, odznaky NthRuler po vodorovnom posune tabuľky na úzkom displeji.)*
- [x] Testy: scan, schema, tree, cssScenario, style-diff, bridge, StepPlayer, agent test, E2E pre 2.7. *(Hotovo: E2E pre každú lekciu zo stromu obsahu (desktop aj mobil), axe bez porušení vo svetlom režime, CI v `.github/workflows/ci.yml`, `docs/testovanie.md`. Opravy z axe: `<title>`, názvy prázdnych riadkov a jazdca, fokus na posúvateľných paneloch, kontrast (svetlá téma `github-light-high-contrast`). Výnimka: `components/ui/slider.tsx` upravený ručne kvôli `aria-label` jazdca. Zostáva: axe v tmavom režime, `docs:check` v CI.)*
- [x] `/katalog` s prvými vizualizérmi (`ChangeLog`, `NthRuler`) a `scripts/build-docs.mjs` (generovaný `docs/sandbox-protokol.md`, `--check`). *(Hotovo: 6 vizualizérov, protokol sa generuje priamo zo zod schém, `docs:check` v CI kontroluje aj odkazy. Na doladenie: `Predict` a `Quiz` zobrazujú spätné apostrofy ako text, chýba im inline kód.)*
- [x] Dokumentácia: `docs/architektura.md`, `docs/obsah.md`, `docs/engine.md`, `docs/testovanie.md`, `AGENTS.md`. *(Hotovo. Príklad v `docs/obsah.md` kontroluje test.)*
- [x] Opravy a dlhy z F1: nefunkčný odkaz „Pôvodná ukážka“ v 2.7, príliš široké pravidlo konfliktu Tailwind tried (`border-4` nahradí `border-[#ccc]`), panel zmien po návrate alebo preskočení kroku, spätné apostrofy v `Predict` a `Quiz`, klávesy `T` a `?` (§6.6), `npm run new` a `npm run content:check`, axe v tmavom režime. *(Hotovo, konflikty tried rieši `twMerge`, ADR 0007. Známe obmedzenia: náhľad zlučuje triedy podľa selektora, panel kódu podľa prvku; pri návrate alebo skoku je asi 600 ms vidno stav N-1; skratka ako `p-2` po `px-4` odstráni riadok z Tailwind tabu.)*
- **Hotovo, keď:** 2.7 je lepšia ako `tabulka.html` na desktope aj mobile, `npm run new` vytvorí ďalšiu lekciu, ktorá sa hneď zobrazí, a nový autor podľa `docs/obsah.md` napíše lekciu bez čítania kódu enginu.

### F2 · Kapitola CSS

- [x] Vizualizéry `BoxOverlay`, `SelectorLens`, `SpecificityBoard`. *(Hotovo: `overlay` má hodnoty `nth`, `box`, `selector`, `specificity`; vrstvy sa zarovnajú aj po posune náhľadu. Obmedzenia: zlúčenie marginov iba medzi súrodencami, špecificita porovnáva presné názvy vlastností, krok nevie pridať atribút `style`.)*
- [x] Vizualizéry `AxisOverlay`, posuvné čísla, `PropertyControls` a checkboxy pravidiel. *(Hotovo: overlay `flex` a `grid`, `toggles`, `numbers`, `controls`, kroky s `attrs`, `<Playground>`, ADR 0008. Chýba: `@media` a meniteľná šírka náhľadu pre 2.10, pridávanie flex/grid položiek, mapovanie CSS ↔ Tailwind pri prejdení myšou.)*
- [x] Lekcie 2.1–2.3. *(Hotovo, aj so selektorovým golfom a zmenšením širokého náhľadu. Odchýlky: 2.2 má 13 krokov; `ul li` a `ul > li` vyberú to isté, preto lekcia porovnáva `#ovocie li` a `#ovocie > li`; v 2.3 je `main` namiesto `body`; kvízy sú výberové.)*
- [x] Lekcie 2.4–2.6. *(Hotovo, s kalkulačkou špecificity a hrou „čo vyhrá“. Panel kódu ukazuje v každom kroku hodnotu, ktorá v ňom platí. Odchýlky: 2.4 je iba v CSS; kolaps marginov rodiča a dieťaťa je vysvetlený textom; `@font-face` v 2.6 iba v ťaháku. Obmedzenie: riadok panelu zmien nesie celý sledovaný selektor, aj keď sa zmenil iba jeden prvok.)*
- [x] Lekcie 2.8–2.10. *(Hotovo, s podporou `@media`, meniteľnou šírkou náhľadu, prepínačmi obsahu a `<Timeline>`. Odchýlky: 2.8 má záložky namiesto posuvníka s rokmi, `meta viewport` je v 2.10 simulácia, Tailwind je v porovnaní ér iba pri flexboxe a gride. Kozmetické: menovky oblastí miestami prekrývajú text v náhľade.)*

### F3 · Kapitola HTML a úvod

- [x] Drag and drop stavebnica (`createTransfer`, `createReorder`) s validáciou. *(Hotovo cez `createTransfer`, ADR 0009, ovládateľná aj klávesnicou a z menu. Dotykové ťahanie na skutočnom zariadení a čítačka obrazovky nie sú vyskúšané.)*
- [x] Atlas tagov (dáta a karty). *(Hotovo: 74 tagov s ukážkou, filtrom a detailom, plus zastarané tagy.)*
- [x] `NetworkWire` a `WaterfallView` (zdieľané s F5). *(Hotovo: `networkScenario`, model v `lib/network`, ADR 0010.)*
- [x] Lekcie 1.1–1.3. *(Hotovo. Odchýlky: 1.1 má dve scény po 4 krokoch, 1.2 kreslí schému namiesto iframe.)*
- [x] Lekcia 0.1. *(Hotovo. Skript lekcie beží iba v izolovanom iframe.)*

### F4 · Kapitola Prehliadač a DOM

- [x] `domScenario` (krok N od nuly), `lib/diff/dom-diff.ts`, `DomTree` (strom aj graf) a `MutationObserver` most. *(Hotovo, ADR 0011. Aj `domParserScenario` pre skutočný HTML parser.)*
- [x] `LayerStack`. *(Hotovo. Vrstvy aj vlastníci členov sa čítajú zo skutočných prototypov.)*
- [x] Lekcie 3.2, 3.3, 3.5. *(Hotovo. Odchýlky: zásobník otvorených prvkov v 3.2 je výkladový model, strom je skutočný; v 3.5 označuje zhody strom DOM namiesto `SelectorLens`; prvá ukážka v 3.3 je zámerne bez doctype.)*
- [x] Lekcie 3.4, 3.6, 3.7. *(Hotovo. Odchýlky, ADR 0012: mini konzola pozná iba povolené príkazy DOM; vstup v XSS ukážke sa parsuje v odpojenom `template`, nebezpečný riadok je v kóde ako komentár.)*
- [x] Lekcia 3.1. *(Hotovo, ADR 0013. Údaje sa merajú v náhľade; render tree, paint a výstup čítačky sú označené modely. `traceScenario` sa tu nepoužil, vznikne v F5.)*

### F5 · Kapitola JavaScript a 3.8

- [x] `traceScenario` s `verify`, `lib/diff/trace-diff.ts` a `MemoryDiagram`. *(Hotovo, ADR 0014. Test spustí zobrazený kód a porovná výpisy, pri pamäti aj hodnoty a identitu objektov po každom kroku. Scope v 4.2 má vlastný `ScopeDiagram` a jeho stavy sú ručne písaný model.)*
- [x] `LaneBoard`, `PromiseCard`, `FpsMeter`. *(Hotovo, ADR 0015. Test overuje poradie výpisov a zaraďovanie callbackov skutočným behom; presun časovača do frontu a rámce Call Stacku sú ručne písaný model.)*
- [x] `JsonViewer`, `StorageInspector` a falošné API v `public/api/`. *(Hotovo, ADR 0016.)*
- [x] Lekcie 4.1, 4.2. *(Hotovo.)*
- [x] Lekcie 4.3, 4.4. *(Hotovo. Blokovanie vlákna trvá 2 s, delenie na kúsky používa `setTimeout`.)*
- [x] Lekcie 4.5, 4.6. *(Hotovo. Skutočné sú požiadavky cez `fetch` a XHR a celé úložisko v 4.6; cesta požiadavky, jQuery, Axios a server sú označené modely.)*
- [x] Lekcia 3.8. *(Hotovo, ADR 0017. Kód únikov sa naozaj spúšťa v skrytom iframe; mark a sweep sú označený model. Vyskúšané iba v Chromiu, Firefox a Safari treba overiť ručne.)*

### F6 · Grafika

- [x] `canvasScenario` a `CanvasStage` (mriežka, pero, nenakreslená cesta, uhlomer, úchyty). *(Hotovo, ADR 0018.)*
- [x] Lekcie 5.1, 5.2. *(Hotovo. Oblúk v 5.2 má vlastnú podcestu, aby bolo vidieť spojovaciu úsečku aj `closePath`; 10 000 bodov v 5.1 je samostatné meranie mimo krokov.)*

### F7 · AI a obsahové nástroje

- [x] `scripts/build-skill.mjs`, `build-llms.mjs` a `SKILL.md`. *(Hotovo. Skill sa dá nainštalovať až po zlúčení do `main`; po nasadení treba doplniť `SITE_URL` v `lib/site.ts`.)*
- [x] `lib/agent.ts` (WebMCP) a stránka „Pre AI asistentov“. *(Hotovo, ADR 0019: sedem úzkych nástrojov namiesto `allow: () => true`. Overené iba s náhradným API, nie so skutočným agentom.)*
- [x] `docs/ai.md` (skill, `llms.txt`, nástroje WebMCP) a odkaz z README a `AGENTS.md`.

### F8 · Doladenie a nasadenie

- [x] Domovská stránka (mapa kapitol, „pokračuj“), glosár, progres. *(Hotovo, ADR 0020. Dokončená lekcia = skontrolované všetky otázky kvízu. Ukážková scéna na domove vynechaná, pridala by 96 KiB JS.)*
- [x] Prístupnosť (axe), výkon (Lighthouse), mobil a tmavý režim. *(Hotovo, ADR 0022. Desktop 98–100 vo všetkých kategóriách. Cieľ 95 za výkon na mobile nesplnený: domov 84–90, vzorová lekcia 91; brzdí hydratácia Reactu a UI SDK. Rozpočet JS stráži `npm run budget`.)*
- [x] Prompty *Keyboard only*, *Fix layout shift*, *A smaller first load* a *Faster web fonts* na celom webe, voliteľne reťaz z aiforui.dev/polish (§6.16).
- [x] Známe drobnosti *(opravené, ADR 0021: na mobile je ovládanie krokov nad obsahom)*: ovládanie krokov sa na mobile posúva podľa výšky panela (dvakrát pri preťaženom počítači zlyhal test kliknutia na bodku kroku); v 4.6 pri kroku s cookie na okamih blikne „odstránený“; `/katalog` pretečie na 375 px o 1 px; odkaz s hashom kroku nastaví krok, ale neposunie stránku na scénu.
- [x] CI a deploy na GitHub Pages, `docs/nasadenie.md`. *(Hotovo, ADR 0023. Web je na https://samuelbagin1.github.io/webte-resources/, overených 39 stránok naživo; `SITE_URL` doplnená.)*
- [x] Nová paleta zadaná používateľom: teplá sivá a modrá `#0071DD` namiesto loblolly. *(ADR 0024.)*
- [x] Vzhľad podľa predlohy aiforui.dev: pevná horná lišta, bočný panel ako strom, hlavičky stránok, karty lekcií s kresbou, spoločný rám scén. *(ADR 0025.)*
- [x] Prepínač „Testovanie“ v lište, kvíz premenovaný na „Over sa“. *(ADR 0026; prepínač aj kvízy na webe zrušené, ADR 0051.)*
- [x] Graf DOM na začiatku lekcie „Čo je DOM“: `window`, `document` a strom prvkov prepojený s HTML. *(`DomOverview`; uzly sa odvodia zo zobrazeného zdroja, na mobile odsadený strom.)*
- [x] `llms.txt` s návodom pre agentov a skill `webte-author` na pridávanie látky. *(ADR 0027; skill vyskúšaný pridaním skúšobnej lekcie a kapitoly v dočasnej kópii.)*
- [x] Revízia dokumentácie: každý `docs/*.md` zodpovedá skutočnému stavu a odkazy fungujú.

---

## 12. Riziká a otvorené body

| Riziko | Dopad | Opatrenie |
|---|---|---|
| Turbopack nezachytí nový MDX bez reštartu | Dev zážitok „pridám súbor a je tam“ | Spike F0, záloha cez generovaný index a watcher (§3.2 B) |
| `@next/mdx` a pluginy v Turbopacku (musia byť reťazce) | Build | Spike F0, prípadne `export const meta` v MDX namiesto frontmatteru |
| Panel „Čo sa zmenilo“ ukáže priveľa šumu (desiatky zmenených vlastností) | Zrozumiteľnosť | Sledovať iba vlastnosti z `watch` kroku, max. 5 riadkov, zvyšok pod „ďalšie“ |
| UI SDK je mladá knižnica | Chyby v komponentoch | Postup zo skillu: obísť chybu, dokončiť úlohu a ponúknuť nahlásenie (nikdy bez súhlasu) |
| Veľkosť `@tailwindcss/browser` | Výkon | Načítať až po otvorení Tailwind tabu, cache |
| `npx shadcn apply …` alebo `init --force` prepíše tokeny späť na `zinc` | Farby | Mapovanie palety je v `globals.css` v jednom označenom bloku. Po každej zmene presetu ho skontrolovať (`git diff app/globals.css`). |
| Simulácie (event loop, sync XHR, pamäť) zavádzajú | Dôvera | `Badge` „simulácia“ a overovacie testy trace |
| `performance.memory` je neštandardné | Lekcia 3.8 | Vlastná inštrumentácia, poctivo označená |
| Autorské práva k slajdom | Právne a etické | Parafrázovať, odkazovať, kresliť vlastné vizuály |
| Rozsah (30 lekcií) | Čas | Vertikálny prierez najprv. Každá kapitola je samostatne nasaditeľná. |
| SRP prerastie do prílišného rozdrobenia (veľa malých súborov, zbytočné abstrakcie) | Čitateľnosť | Deliť podľa dôvodu zmeny, nie podľa počtu riadkov. Limity sú iba varovania. Bez rozhraní s jedinou implementáciou. |
| Dokumentácia zastará | Dôvera v `docs/` | Generované časti a `docs:check` v CI, dokumentácia v Definition of Done každej fázy, revízia v F8 |
| **Rozsah C neskôr** (Sass, Bootstrap, TS, MPA/SPA, bundlery, …) | | Architektúra to unesie: nová kapitola je nový priečinok. Kapitola 06 „Moderný frontend“ môže použiť ten istý engine (napr. SPA vs MPA na časovej osi, waterfall bundlovania). |

---

## 13. Rozhodnutia na kontrolu

**Rozhodnuté používateľom:** rozsah B; bez príbehu, postáv a metafor, iba vizuálna ukážka, čo kód robí a ako mení stránku; kód vždy vľavo s krokovaním; CSS aj Tailwind; stack shadcn, UI SDK, lucide a Tailwind; farby UI z palety v §6.12 (najprv loblolly, od 2026-12-22 teplá sivá a modrá); implementácia podľa Single Responsibility Principle; písaná dokumentácia; pri tvorbe UI skilly `/ui-research`, `/pick-ui-library`, `/animation-vocabulary`, `/animate`, `/apple-design`, `/emil-design-eng` a prompty z aiforui.dev/prompts; iba frontend; obsah zo súborového systému; AI skill.

Tieto voľby som urobil sám. Skontroluj ich pri čítaní:

1. **Panel „Čo sa zmenilo“** pri každom kroku (počítaný zo skutočného stavu iframe tam, kde sa dá) ako hlavný nosič vysvetlenia namiesto textu.
2. **Príklady priamo z prednášok** (tabuľka P02, `student` P05, DOM príklad P06, Code 1–3 P07, `fetchData` P08), inde Lorem ipsum a generický obsah.
3. **Rozsah B** presne takto: 30 lekcií, a do rozsahu som pridal 3.1 (render a accessibility tree, ARIA) a 3.4 (hierarchia rozhraní).
4. **MDX a `.steps.ts`** ako formát obsahu, **iframe** ako náhľad a **trace s overovacím testom** pre asynchrónne veci.
5. **Mono font Fira Code** (preset má iba Inter).
6. **Farby konceptov** (HTML oranžová, CSS modrá, JS žltá, DOM zelená), **farby zmien** (pridané, zmenené, odobrané) a **farby box modelu ako v DevTools**.
7. **Nasadenie na GitHub Pages** ako predvolené (funguje aj školský server).
8. **Skill `webte-tutor`** generovaný z obsahu, distribúcia cez `npx skills add` (predpokladá **verejný GitHub repozitár**).
9. **WebMCP ovládanie lekcií** cez UI SDK bridge iba s navigačnými akciami.
10. Navigačný sidebar je v lekcii **predvolene zbalený**, aby kód mohol byť vždy vľavo.
11. **Simulované** sú: synchrónny XHR, merač pamäte a server „echo“ pre cookies. Všetko ostatné je skutočný prehliadač.
12. **Konkrétna podoba SRP:** štyri vrstvy (`app` → `components` → `lib`, plus `content`), „hlúpe“ vizualizéry, jeden handler na každú správu pre iframe, hranice ako ESLint chyby a limity veľkosti (250 riadkov na súbor, 60 na funkciu) iba ako varovania.
13. **Podoba dokumentácie:** `docs/` po slovensky (architektúra, obsah, engine, vizualizéry, dizajn, testovanie, nasadenie, AI), ADR pre rozhodnutia, TSDoc pri exportoch, živý `/katalog` vizualizérov. Protokol sandboxu a použitie vizualizérov sa generujú z kódu. Od F1 je zdrojom pravdy `docs/`, nie PLAN.md.
14. **Kedy ktorý UI skill a prompt** (§6.16): poradie pri novom vizuálnom prvku, `/pick-ui-library` až po shadcn a UI SDK, z promptu *Rebuild on a scale* iba škála medzier a typografie (bez limitu 5 farieb) a pri *Faster web fonts* zachovať slovenskú diakritiku.

---

## 14. Prílohy

### 14.1 Príklad lekcie

**`content/02-css/05-box-model.mdx`**

```mdx
---
title: Box model
description: Ako margin, border a padding menia veľkosť prvku
lecture: [2]
slides: "P02 s. 13"
icon: box
tags: [css, layout]
minutes: 10
level: zaklad
---

import { boxModel, ulLi } from "./05-box-model.steps"

Každý prvok je obdĺžnik zložený zo štyroch vrstiev. Sleduj, ako každá vrstva zmení jeho rozmery.

<Scene id="a" title="Vrstvy prvku" scenario={boxModel} tabs={["css", "tailwind", "html"]} />

<Scene id="b" title="ul a li" scenario={ulLi} />

<Playground preset="box-model" />

## Zhrnutie

- Celková šírka = `width + padding + border` (pri `content-box`).
- `margin` je priestor **mimo** prvku a je priehľadný.
- Zvislé marginy susedov sa zlučujú (kolaps).
- `box-sizing: border-box` drží celkovú šírku.

<Quiz id="box-model" />

<Cheatsheet>{`.karta { box-sizing: border-box; width: 200px; padding: 20px; border: 5px solid; margin: 16px; }`}</Cheatsheet>
```

**`content/02-css/05-box-model.steps.ts`**

```ts
import { cssScenario } from "@/lib/scenario/css"

export const boxModel = cssScenario({
  html: `<div class="karta">Obsah</div>\n<div class="karta">Obsah</div>`,
  overlay: "box-model",
  watch: { selector: ".karta", props: ["width", "height", "padding", "border-width", "margin", "box-sizing"] },
  steps: [
    {
      id: "obsah", title: "Len obsah",
      css: `.karta { width: 200px; background: #dbeafe; }`,   // iframe je izolovaný: tokeny aplikácie (var(--…)) v ňom neexistujú
      tw: { ".karta": "w-[200px] bg-sky-100" },
      explain: "Šírka 200 px platí iba pre obsah prvku.",
    },
    {
      id: "padding", title: "Padding",
      css: `.karta { padding: 20px; }`,
      tw: { ".karta": "p-5" },
      explain: "Padding sa pripočíta k obsahu z oboch strán, takže prvok je široký **240 px**.",
      math: "200 + 20 + 20 = 240",
      // panel „Čo sa zmenilo“ sa vyráta sám: .karta šírka 200 → 240 px, padding 0 → 20px
    },
    {
      id: "kolaps", title: "Kolaps marginov",
      css: `.karta { margin: 16px 0; }`,
      tw: { ".karta": "my-4" },
      explain: "Zvislé marginy susedných prvkov sa zlúčia: medzera je 16 px, nie 32 px.",
      predict: { question: "Aká bude medzera medzi prvkami?", options: ["16 px", "32 px", "0 px"], answer: 0 },
    },
    // …
  ],
})
```

### 14.2 Mapovanie prednášok na lekcie

| Prednáška | Téma | Lekcie |
|---|---|---|
| P01 | HTML základy, sémantika, text, odkazy, obrázky | 0.1, 1.1, 1.2, 1.3, 2.6 |
| P02 | CSS základy, selektory, deklarácie, box model, floaty, písmo, tabuľka | 2.1–2.7, 2.8 |
| P03 | CSS3 selektory, špecificita, render a accessibility tree, ARIA, viewport, layout | 2.2, 2.4, 2.8, 2.10, 3.1 |
| P04 | JS úvod, DOM levely, engine vs runtime, memory leaks | 3.2, 3.8, 4.3 |
| P05 | Typy, kópie, mutabilita, scope, closures | 4.1, 4.2 |
| P06 | DOM rozhrania, navigácia, tvorba a úprava, innerHTML | 3.2–3.7 |
| P07 | Event loop, callbacky, Promise, queueMicrotask | 4.3, 4.4 |
| P08 | AJAX história, jQuery, fetch, JSON vs XML, Web API | 4.4, 4.5 |
| P09 | Web Workers, cookies, web storage, IndexedDB, OPFS | 4.3, 4.6 |
| P11 | Tailwind, Bootstrap, SVG, Canvas | 2.1, 2.8, 5.1, 5.2 |
| P12 | MPA/SPA, SSR/SSG, bundlery, prístupnosť | (rozsah C) |

### 14.3 Zdroje

- Prednášky WEBTE1 2026 (prof. Ing. Katarína Žáková, PhD.): `~/Desktop/WEBTE1_2026/` (P03–P11 sú skeny, text cez OCR).
- Ukážky: `webte1.fei.stuba.sk/~zakova/ukazky/tabulka.html`, `…/kopie.html`.
- Postup pri tvorbe UI: prompty [aiforui.dev/prompts](https://aiforui.dev/prompts), reťaz [aiforui.dev/polish](https://aiforui.dev/polish) a skilly `emilkowalski/skills`.
- Pôvodná poznámka a obrázky zo slajdov: Obsidian `notes/webte/webte materialy.md`.
- Dokumentácia: shadcn (`npx shadcn@latest docs <komponent>`), UI SDK (`node_modules/@ui-sdk/react/docs/llms.txt`), Next.js (MDX a static export), MDN.
