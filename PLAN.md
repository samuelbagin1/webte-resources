# WEBTE Interaktívne — plán webu

> Interaktívny, príbehom vedený web, ktorý vizuálne vysvetľuje, ako funguje web: HTML, CSS (vanilla aj Tailwind), DOM a JavaScript.
> Čisto frontendová statická aplikácia. Obsah sa načítava zo súborového systému: nový súbor alebo priečinok v `content/` sa sám objaví ako lekcia alebo kapitola.
> Rozsah **B**: témy z pôvodného zoznamu plus látka, ktorá vysvetľuje ich „prečo“ (špecificita, kópie a closures, event loop, render a accessibility tree, SVG).

---

## Obsah

0. [TL;DR](#0-tldr)
1. [Zámer, ciele, ne-ciele](#1-zámer-ciele-ne-ciele)
2. [Obmedzenia](#2-obmedzenia)
3. [Zvážené prístupy a rozhodnutia](#3-zvážené-prístupy-a-rozhodnutia)
4. [Princípy vizuálneho učenia (keep it simple)](#4-princípy-vizuálneho-učenia-keep-it-simple)
5. [Príbeh: Kaviareň Bajt](#5-príbeh-kaviareň-bajt)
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

- **Čo:** 30 interaktívnych lekcií v 6 kapitolách (Úvod, HTML, CSS, Prehliadač a DOM, JavaScript, Grafika). Každá lekcia je príbeh: majiteľ kaviarne zadá úlohu, študentka Ema ju rieši a študent ju **krok po kroku preklikáva v kóde**.
- **Rozloženie:** kód je **vždy vľavo** a dá sa klikať po krokoch, živý výsledok alebo vizualizácia vpravo, ovládanie krokov dole. Pri CSS je vždy prepínač **CSS ↔ Tailwind** s rovnakými krokmi.
- **Stack:** Next.js (App Router, `output: 'export'`) zo šablóny `shadcn init --preset beEgoEQi --base ui-sdk --template next`, Tailwind v4, shadcn/ui nad UI SDK, ikony lucide-react, MDX na obsah, Shiki na zvýrazňovanie syntaxe a `motion` na animácie.
- **Obsah = súbory:** `content/<NN-kapitola>/<NN-lekcia>.mdx` plus voliteľný `<NN-lekcia>.steps.ts` so scenárom krokov.
- **Jadro:** jeden `StepPlayer`, štyri typy scenárov (CSS, DOM, trace, canvas) a asi tucet vizualizérov, ktoré sa opakujú naprieč lekciami.
- **AI:** skill `skills/webte-tutor` pre študentov a ich AI asistentov, `public/llms.txt` a ovládanie lekcií cez WebMCP (bridge `createAgent` z UI SDK).
- **Poradie práce:** najprv jeden prierez celým systémom (engine plus lekcia *Tabuľka*), potom kapitoly jedna po druhej.

---

## 1. Zámer, ciele, ne-ciele

### Zámer

Študenti predmetu **Webové technológie 1 (FEI STU)** sa učia z prednášok, kde je veľa pojmov podaných textom a statickými obrázkami. Ukážky prof. Žákovej (`tabulka.html`, `kopie.html`) dokazujú, že **krokovanie kódu s okamžitým vizuálnym efektom** učí lepšie. Tento web rozširuje ten prístup na celú kľúčovú látku. Je ako jeden súvislý príbeh, pri ktorom študent vidí, čo jednotlivé riadky kódu naozaj robia.

### Pre koho

- **Primárne:** študenti WEBTE1 pri príprave na prednášky, zadania a skúšku, od začiatočníkov po pokročilých.
- **Sekundárne:** ich AI asistenti cez skill a `llms.txt`, aby vedeli študenta nasmerovať na správnu lekciu a krok.
- **Terciárne:** prispievatelia (spolužiaci), ktorí pridajú lekciu pridaním súboru.

### Ciele

1. Každý pojem z rozsahu B má aspoň jednu **interaktívnu scénu**, kde vidno príčinu (kód) a následok (výsledok) zároveň.
2. Študent sa sám preklikne krok po kroku: dopredu, dozadu, kliknutím na riadok kódu alebo autoplayom.
3. Pri CSS je každá scéna vo **vanilla CSS aj Tailwinde** s rovnakými krokmi.
4. Obsah sedí s prednáškami. Každá lekcia odkazuje na číslo prednášky a stranu.
5. Pridať lekciu znamená pridať súbor, bez úprav navigácie a routingu.
6. Web beží úplne bez backendu a dá sa nasadiť na akýkoľvek statický hosting vrátane školského servera.

### Ne-ciele

- Nie je to náhrada prednášok ani kompletná referencia (tou je MDN).
- Nie je to online IDE. Voľné „Vyskúšaj“ režimy sú malé a ohraničené.
- Žiadne účty, prihlasovanie ani backend. Progres sa ukladá iba do `localStorage`.
- V rozsahu B nie sú Sass, Bootstrap do hĺbky, TypeScript, Web Components, MPA/SPA/SSR, bundlery, XML/DTD, IndexedDB/OPFS/PWA ani mikrodáta (to by bol rozsah C, architektúra ho unesie, pozri [§12](#12-riziká-a-otvorené-body)).

### Anti-ciele (čo by bolo zlyhaním, aj keby to technicky fungovalo)

- **Vizuálny hluk:** animácie pre efekt, ktoré odvádzajú pozornosť od kódu.
- **Klamlivá vizualizácia:** diagram, ktorý tvrdí niečo, čo prehliadač nerobí. Simulované veci musia byť označené „simulácia“ a overené testom.
- **Lekcia, ktorá sa dá iba pozerať:** bez možnosti krokovať, predpovedať alebo meniť hodnoty.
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
| Base `ui-sdk` | Platia pravidlá `shadcn/rules/ui-sdk.md`: `@layer ui-sdk;` musí byť prvý riadok CSS, `render` namiesto `asChild`, Slider dostáva pole hodnôt, toasty cez `toast()`, žiadne providery, a pre boolean `data-*` atribúty sa používa zápis `data-[x]:`. |
| Slovenčina | UI, obsah aj komentáre v ukážkach sú po slovensky, ako v prednáškach. Identifikátory v kóde ukážok sú tiež slovenské (`kruh`, `uzol`, `zobrazVypis`), lebo prednášky to tak robia. |
| Autorské práva | Slajdy neprepisujeme doslova a obrázky z nich nepreberáme (sú často prevzaté z quirksmode, medium a codeburst). Odkazujeme „Prednáška X, s. Y“ a na ukážky prof. Žákovej. |

---

## 3. Zvážené prístupy a rozhodnutia

Používateľ zadal stack aj požiadavky na obsah. Technické „ako“ nechal na mňa, preto pri každej voľbe uvádzam, čo som zvažoval a čo som vybral.

### 3.1 Formát lekcie

| Možnosť | Výhody | Nevýhody |
|---|---|---|
| **A. MDX a vedľa neho `*.steps.ts`** ✅ | Príbeh sa píše ako text, scenáre sú typované (autocomplete aj validácia). Lekcia môže importovať aj vlastnú špeciálnu vizualizáciu. | Dva súbory pri zložitých lekciách. |
| B. Čistý JSON/TS a generické šablóny | Jednotnosť, ľahko sa validuje. | Strnulé, príbeh sa ťažko píše a každá výnimka láme šablónu. |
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
| **A. `<iframe srcdoc sandbox="allow-scripts">` a most cez postMessage** ✅ | Skutočne čisté prostredie: predvolené štýly prehliadača (dôležité pre „surové HTML“), vlastný `document` pre DOM lekcie a žiadny únik Tailwind preflightu aplikácie. |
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

1. **Jedna myšlienka = jeden krok.** Scéna má 4–9 krokov. Ak má viac, rozdelí sa na dve scény.
2. **Kód vľavo, efekt vpravo a sú prepojené obojsmerne.** Hover nad riadkom zvýrazní prvok vpravo, klik na prvok vpravo zvýrazní riadok vľavo a klik na riadok skočí na krok, ktorý ho zavádza.
3. **Najprv zamier, potom zmeň.** Pred aplikovaním CSS pravidla na 600 ms bliknú prvky, ktoré selektor vyberie. Až potom sa zmení ich štýl. Študent tak vidí *koho* sa pravidlo týka aj *čo* robí.
4. **Animuje sa iba zmena.** Pohyb znamená, že sa niečo stalo. Rešpektujeme `prefers-reduced-motion` (`MotionConfig reducedMotion="user"`).
5. **Najprv predpovedaj, potom ukáž.** V kľúčových krokoch (výpisy, víťaz špecificity, poradie event loopu) sa najprv opýtame a až potom ukážeme odpoveď.
6. **Konzistentné farby konceptov** naprieč webom, pozri [§6.12](#612-dizajn-systém). Farba však nikdy nie je jediný nosič informácie: vždy je pri nej text alebo ikona (prednáška 12, pravidlo 2).
7. **Jeden príbeh, jeden príklad.** Všetko sa deje na webe Kaviarne Bajt, takže študent vidí, ako sa ten istý web postupne skladá.
8. **Žiadne skryté kúzla.** Ak sa dá, vizualizácia číta skutočný stav prehliadača (iframe, `getComputedStyle`, `MutationObserver`). Simulácia je označená `Badge` „simulácia“.
9. **Ovládanie ako vo videu:** ◀ ▶ ⏵ ↺, časová os, klávesy ← → medzera R a odkaz priamo na krok (`#krok-a-3`).
10. **Každý krok má rozprávanie:** jednu až tri vety v bubline postavy. Žiadne odseky textu v scéne.

---

## 5. Príbeh: Kaviareň Bajt

### Postavy

| Postava | Rola v príbehu | Vizuál |
|---|---|---|
| **Pán Bajt** | Majiteľ kaviarne a „klient“. Každá lekcia začína jeho **zákazkou** („Chcem…“, „Prečo sa to…?“). | `Avatar` s ikonou `Coffee` |
| **Ema** | Študentka, ktorá robí web. Hovorí za študenta: robí bežné chyby a má „aha“ momenty. | `Avatar` s ikonou `Laptop` |
| **Barista** | Iba v JS lekciách. Je to JavaScriptové vlákno, ktoré má jedny ruky. | ikona `HandPlatter` |

Pri každej lekcii je karta **Zákazka** (`Card` s avatarom a citátom), na konci **Hotovo** (snímka, ako sa web kaviarne zmenil). Úvodná stránka ukazuje **„evolúciu webu kaviarne“**: miniatúru po každej kapitole.

### Metafory (opakujú sa naprieč webom)

| Pojem | Metafora |
|---|---|
| Web, HTTP | Zákazník (prehliadač) dá lístok (HTTP request) do kuchyne (server) |
| HTML / CSS / JS | Stoly a stoličky (štruktúra) / výzdoba (vzhľad) / obsluha (správanie) |
| Blokové a riadkové prvky | Tehly / slová vo vete |
| Box model | Balík: káva (obsah), bublinková fólia (padding), krabica (border), medzera na poličke (margin) |
| DOM | Rodokmeň |
| Dedičnosť | Atrament, ktorý steká stromom nadol |
| Špecificita | Súboj so skóre (ID | trieda | prvok), inline štýl = žolík, `!important` = eso |
| Garbage collector | Upratovačka, ktorá smie odniesť len stoly, ku ktorým nevedie cesta od vchodu (`window`) |
| Event loop | Barista s jednými rukami (call stack), kávovar a časovač (Web APIs), rad lístkov (task queue), VIP rad (microtasks) a vedúci smeny (event loop) |
| Promise | Bloček s číslom objednávky: čakáš / káva hotová / došlo mlieko. Raz vydaný výsledok sa nemení. |
| fetch (2 fázy) | Kuriér najprv zazvoní a povie „balík je tu, 2 kg, JSON“ (hlavičky). Potom sa balík vybaľuje po kúskoch (telo ako stream). |
| Cookie / localStorage / sessionStorage | Pečiatková kartička, ktorú ukazuješ pri každej návšteve / skrinka v kaviarni bez expirácie / číslo stola na jednu návštevu |
| Closure | Funkcia s batohom zapamätaných premenných |
| SVG / Canvas | Magnetická tabuľa (objekty) / kriedová tabuľa (iba pixely) |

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
│  ├─ page.tsx                      # domov: mapa kapitol, „pokračuj kde si skončil“, evolúcia webu kaviarne
│  ├─ [chapter]/page.tsx            # prehľad kapitoly (karty lekcií)
│  ├─ [chapter]/[lesson]/page.tsx   # lekcia: dynamický import MDX, generateStaticParams, dynamicParams = false
│  ├─ glosar/page.tsx               # glosár pojmov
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
│  │  ├─ scene.tsx                  # skladá CodePanel, Preview, Narration, Controls
│  │  ├─ code-panel/                # code-panel.tsx, scrub-number.tsx, line-link.ts
│  │  ├─ sandbox/                   # sandbox.tsx (rodič), runtime.ts (beží v iframe), overlays/
│  │  ├─ narration.tsx, story.tsx, character.tsx
│  │  ├─ dom-tree/                  # tree-view.tsx (UI SDK Tree), tree-graph.tsx (SVG + d3-hierarchy)
│  │  ├─ memory-diagram/            # stack/heap so šípkami, graf dosiahnuteľnosti
│  │  ├─ lane-board/                # pruhy s kartami (event loop, Promise)
│  │  ├─ network/                   # NetworkWire (pakety), WaterfallView (UI SDK Waterfall)
│  │  ├─ json-viewer.tsx, console-panel.tsx, quiz.tsx, predict.tsx
│  │  ├─ property-controls.tsx      # slidery a prepínače naviazané na CSS hodnoty
│  │  ├─ specificity/, nth/, box-model/   # malé špecializované vizualizéry
│  │  └─ canvas-stage/              # plátno s mriežkou, perom a „ghost“ cestou
│  └─ mdx/                          # mapovanie MDX komponentov (Story, Scene, Quiz, Term, Cheatsheet, …)
├─ lib/
│  ├─ content/                      # scan.ts (fs), schema.ts (zod), types.ts, slug.ts
│  ├─ scenario/                     # css.ts, dom.ts, trace.ts, canvas.ts, types.ts
│  ├─ highlight.ts                  # lenivý Shiki
│  ├─ specificity.ts, nth.ts        # čisté funkcie s unit testami
│  ├─ icons.ts                      # whitelist lucide ikon pre frontmatter
│  ├─ progress.ts                   # localStorage progres
│  └─ agent.ts                      # createAgent + registerTools (WebMCP), iba na klientovi
├─ public/
│  ├─ api/                          # falošné „API“: menu.json, menu.xml, objednavka.json …
│  ├─ vendor/tailwind-browser.js    # kopíruje scripts/copy-vendor.mjs
│  ├─ llms.txt, llms-full.txt       # generuje scripts/build-llms.mjs
├─ scripts/
│  ├─ copy-vendor.mjs               # postinstall
│  ├─ new-lesson.mjs                # `npm run new -- css flex-wrap "Flex wrap"`
│  ├─ check-content.mjs             # lint obsahu (rozprávanie pri každom kroku, parita Tailwind, …)
│  ├─ build-skill.mjs               # generuje skills/webte-tutor/references/*
│  └─ build-llms.mjs
├─ skills/webte-tutor/              # AI skill (pozri §8)
├─ tests/ (unit/, components/, e2e/, fixtures/content/)
├─ mdx-components.tsx               # @next/mdx ho vyžaduje v koreni projektu
├─ next.config.ts
├─ AGENTS.md                        # návod pre prispievateľov a ich AI (ako pridať lekciu)
└─ PLAN.md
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
- **Scaffolder:** `npm run new -- css 11-animacie "Animácie"` vytvorí MDX zo šablóny s kostrou (Zákazka, Scene, Zhrnutie, Kvíz).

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
│ 00 Úvod      │ ZÁKAZKA  (Pán Bajt) „Kartičky s kávou sú nalepené na sebe…“          │
│ 01 HTML      ├──────────────────────────────┬──────────────────────────────────────┤
│ 02 CSS     ▾ │ [CSS] [Tailwind] [HTML]      │  ┌─────────── margin ───────────┐    │
│   Anatómia   │  1  .karta {                 │  │ ┌────────── border ────────┐ │    │
│   Selektory  │  2    width: 200px;          │  │ │ ┌─────── padding ──────┐ │ │    │
│ ● Box model  │▶ 3    padding: ‹20›px;       │  │ │ │      Espresso        │ │ │    │
│   Text       │  4    border: 5px solid;     │  │ │ └──────────────────────┘ │ │    │
│   …          │  5  }                        │  │ └──────────────────────────┘ │    │
│ 03 DOM       │                              │  └──────────────────────────────┘    │
│ 04 JS        │  200 + 20 + 20 = 240 px      │  (Ema) Padding je bublinková fólia – │
│ 05 Grafika   │                              │  krabica narástla na 240 px.         │
│              ├──────────────────────────────┴──────────────────────────────────────┤
│              │ ◀  ▶  ⏵  ↺    ●───●───◉───○───○───○    krok 3/6 · Padding           │
│              ├─────────────────────────────────────────────────────────────────────┤
│              │ VYSKÚŠAJ · ZHRNUTIE · KVÍZ · ŤAHÁK          ← Selektory   Text →     │
└──────────────┴─────────────────────────────────────────────────────────────────────┘
```

- **Navigačný sidebar** (shadcn `Sidebar`, `collapsible="icon"`) je v lekcii predvolene zbalený, aby bol priestor pre kód. Rozbalí sa na ⌘B.
- **Pracovná plocha** je `ResizablePanelGroup`: vľavo `CodePanel` (sticky), vpravo náhľad alebo vizualizácia a pod ňou rozprávanie. Pomer 40 : 60 si web pamätá v `localStorage`.
- **Mobil (< 768 px):** `Tabs` [Kód | Výsledok], rozprávanie nad obsahom a ovládanie krokov ako fixný panel dole.
- **Sekcie pod scénou:** *Vyskúšaj* (voľný režim), *Zhrnutie* (3–5 bodov), *Kvíz*, *Ťahák* (karta s kódom na skopírovanie) a odkazy na predchádzajúcu a ďalšiu lekciu.

### 6.6 Engine: `StepPlayer`

Jadro všetkých scén. Postavený ako vlastný primitive z `@ui-sdk/core` podľa skillu UI SDK (cesta 2, vzor *Stepper*: zoznam tlačidiel s jedným tab stopom, aktuálny krok má `aria-current="step"`).

```ts
// components/learn/step-player/primitive.ts (náčrt)
definePrimitive({
  name: "step-player",
  options: { value: "number", defaultValue: "number", onValueChange: "callback", count: "number", autoplayMs: "number" },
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
- **Autoplay:** 1 200 ms na krok (rovnako ako `tabulka.html`). Na poslednom kroku sa zastaví.
- **Časová os:** shadcn `Slider` (`value={[index]}`), body krokov s tooltipom (názov kroku) a progress.
- **Prístupnosť:** po zmene kroku sa názov kroku a rozprávanie oznámia cez `aria-live="polite"`.

### 6.7 Engine: `CodePanel`

- **Taby** (shadcn `Tabs`): ľubovoľná kombinácia `html`, `css`, `tailwind`, `js` a `http`. Vybraný tab si web pamätá globálne (kto chce Tailwind, vidí Tailwind všade).
- **Riadky:** `index` (zvýrazniť), `focus` (aktuálny krok, ľavý okraj vo farbe konceptu a ▶), `new` (pridané v tomto kroku, zelené pozadie a „+“), `dim` (zatiaľ neaplikované, 40 % opacity, ako v `tabulka.html`).
- **Klik na riadok** skočí na krok, ktorý ho zavádza (mapovanie `line → stepIndex` zostaví scenár).
- **Hover nad riadkom** pošle `highlight(selector)` do náhľadu. Klik na prvok v náhľade pošle späť `click(path)`, panel nájde riadok a zvýrazní ho.
- **Posuvné čísla** (`‹20›px`): čísla v kóde sa dajú ťahať myšou alebo meniť šípkami ↑↓. Pod kapotou je UI SDK `NumberInput` (dostupný pre klávesnicu aj agenta), vizuálne zarovnaný do riadku kódu. Náhľad sa mení naživo.
- **Tailwind mapovanie:** pri hoveri nad `padding: 20px` sa v Tailwind tabe zvýrazní `p-5` a naopak, s tooltipom `p-5 = 1.25rem = 20px`.
- **Kopírovať** (tlačidlo s `Copy` ikonou a toastom „Skopírované“).

### 6.8 Engine: `Sandbox` (iframe a most)

`<iframe sandbox="allow-scripts" srcdoc=…>` beží bez `allow-same-origin`, takže má nepriehľadný origin a nedostane sa k úložisku aplikácie. V iframe beží `runtime.ts` (malý skript vložený do `srcdoc`).

**Rodič → iframe:**

| Správa | Účel |
|---|---|
| `render { html, css, js?, tailwind }` | Úplný reset dokumentu. Pri `tailwind: true` sa načíta `/vendor/tailwind-browser.js`. |
| `patch-css { css }` | Výmena `<style id="lesson">` bez resetu (plynulé kroky v CSS). |
| `set-classes { map: { selector: classes } }` | Tailwind kroky: pridá alebo odoberie triedy prvkom podľa selektora. |
| `highlight { selector, tone, ms }` | Bliknutie prvkov pri „zamier a zmeň“ a pri hoveri v kóde. |
| `measure { selector }` | Vráti box metriky (content, padding, border, margin, `getComputedStyle`). Kreslí sa z nich prekrytie v štýle DevTools. |
| `query { selector }` | Vráti počet zhôd, cesty a chybu pri neplatnom selektore (pre „Selektorový golf“). |
| `run { code, lines? }` | Spustí JS a zachytí `console.*` aj chyby s číslom riadku (prepis `console.log` ako v `kopie.html`). |
| `dom-snapshot { mode: "node" | "element", whitespace }` | Serializovaný strom s `nodeType`, `nodeName`, `nodeValue` a cestou. |
| `proto-chain { selector }` | Reťaz `Object.getPrototypeOf` (mená konštruktorov) pre lekciu o rozhraniach. |
| `force-state { selector, state }` | Simuluje `:hover`, `:focus` a podobne: runtime zduplikuje pravidlá `:hover` na triedu `.is-hover`. |

**Iframe → rodič:** `ready`, `result { id, … }`, `mutation { tree }` (z `MutationObserver`, s debounce 50 ms), `console { level, args, line }`, `error { message, line }`, `click { path }`, `size { w, h }`.

**Výkon:** iframe sa nevytvára pri každom kroku. Kroky sú `patch-css` alebo `set-classes`. `render` sa volá iba pri DOM scenároch (viď krok N nižšie) a pri zmene tabu.

### 6.9 Scenáre (dátový model krokov)

Všetky typy zdieľajú základ:

```ts
type StepBase = {
  id: string                  // stabilné (do URL), napr. "padding"
  title: string               // krátky názov na časovej osi
  say: string                 // rozprávanie (inline markdown), povinné
  who?: "ema" | "bajt" | "barista"
  predict?: Predict           // voliteľná otázka pred zobrazením odpovede
  focus?: Partial<Record<TabId, LineRange>>   // ručné zvýraznenie riadkov, keď ho nevyrátame automaticky
}
```

| Typ | Builder | Ako funguje krok N | Použité v |
|---|---|---|---|
| **CSS kumulatívny** | `cssScenario({ html, steps: [{ css, tw, target?, … }] })` | Aplikujú sa pravidlá 1..N (`patch-css`) a pri Tailwinde triedy 1..N (`set-classes`). Pred zmenou sa zamieri na `target`. | 1.1, 2.1–2.10 |
| **DOM (krok N od nuly)** | `domScenario({ html, code })` | `render(html)` a potom `run(riadky 1..N)`, výsledok je `dom-snapshot`. Krok späť je to isté s N−1. **Žiadny rozdielový stav.** | 3.2–3.7 |
| **Trace (vopred napísaný)** | `traceScenario({ code, steps: [{ line, state }], verify })` | `state` je to, čo zobrazí vizualizácia (napr. `{ stack, microtasks, tasks, webApis, console }`). `verify` je kód, ktorý test spustí, a porovná výpisy s posledným krokom. | 3.8, 4.1–4.5 |
| **Canvas (krok N od nuly)** | `canvasScenario({ code, size })` | Vymaže plátno a spustí riadky 1..N s obalenými metódami `ctx` (zaznamenávajú cestu a pero). | 5.2 |
| **Voľná scéna** | bez krokov | Iba interaktívne ovládanie. | 1.2 (stavebnica), 1.3 (atlas), ihriská |

> Princíp **„krok N = znova od nuly po N“** robí engine jednoduchým aj spoľahlivým. Je to presne trik z `tabulka.html` (kumulatívne triedy `step-N`), len zovšeobecnený.

### 6.10 Knižnica vizualizérov

| Vizualizér | Čo zobrazuje | Z čoho je postavený | Lekcie |
|---|---|---|---|
| `BoxOverlay` | Margin, border, padding a content ako v DevTools, s číslami | `measure` a absolútne SVG nad iframe | 2.5, 2.6, 2.9 |
| `SelectorLens` | Zhody selektora v stránke aj v strome a počítadlo | `query`, `highlight`, UI SDK `Tree` | 2.2, 2.3, 2.7, 3.5 |
| `SpecificityBoard` | Skóre (ID, trieda, prvok), víťaz a prečiarknuté deklarácie | `lib/specificity.ts` a `Card` | 2.4 |
| `NthRuler` | Číslovanie riadkov a buniek a tabuľka „n → an+b“ | `lib/nth.ts` a `Badge` | 2.7, 2.2 |
| `AxisOverlay` | Hlavná a priečna os pri flexe, čísla čiar a oblasti pri gride | `measure` a SVG | 2.9, 2.10 |
| `DomTree` | Strom v štýle DevTools (UI SDK `Tree`) alebo ako rodokmeň (SVG a `d3-hierarchy`), farby podľa `nodeType` | `dom-snapshot` a `mutation` | 3.1–3.7, 5.1 |
| `LayerStack` | Vrstvy rozhraní EventTarget → … → HTMLButtonElement | `proto-chain` a `Card` | 3.4 |
| `MemoryDiagram` | Stack (premenné) a heap (objekty) so šípkami, graf dosiahnuteľnosti od `window` | SVG a `motion` | 3.8, 4.1, 4.2 |
| `LaneBoard` | Pruhy (Call Stack, Web APIs, Microtasks, Tasks, Console) s kartami, ktoré sa presúvajú | `motion` (`layoutId`) a `Card` | 4.3, 4.4 |
| `PromiseCard` | Stav Promise (pending, fulfilled, rejected), zámok po vyrovnaní a „trubky“ `then` a `catch` | `Badge`, `Button` | 4.4 |
| `NetworkWire` | Prehliadač ⇄ server, pakety s hlavičkami a kúskami tela | SVG a `motion` | 0.1, 4.5, 4.6 |
| `WaterfallView` | Časovanie requestov (čakanie, sťahovanie) | UI SDK `Waterfall` | 0.1, 4.5 |
| `JsonViewer` | Rozbaľovací strom JSON a prepojenie na XML | UI SDK `Tree` | 4.5 |
| `ConsolePanel` | Výpisy s označením `[Riadok N]` (ako `kopie.html`) | `ScrollArea` | 3.x, 4.x |
| `StorageInspector` | Živé tabuľky cookies, localStorage a sessionStorage a merače kvóty | `Table`, UI SDK `Meter` | 4.6 |
| `CanvasStage` | Mriežka súradníc, pero, cesta pred `stroke`, uhlomer pre `arc` a úchyty gradientov | `<canvas>`, `Slider` | 5.1, 5.2 |
| `FpsMeter` | Plynulosť hlavného vlákna (rAF) | UI SDK `Meter` | 4.3, 5.1 |
| `Predict` / `Quiz` | Predpoveď pred odhalením, kvíz na konci | `RadioGroup`, poradie cez `createReorder` | všade |

### 6.11 Mapovanie na shadcn / UI SDK

| Potreba | Komponent |
|---|---|
| Navigácia | `Sidebar`, `Breadcrumb`, `Pagination` (predchádzajúca a ďalšia lekcia), `Command` v `Dialog` (⌘K vyhľadávanie) |
| Scéna | `ResizablePanelGroup`, `Tabs` (CSS/Tailwind/HTML/JS), `ScrollArea`, `Card` |
| Ovládanie krokov | vlastný primitive `StepPlayer`, `Button` s `data-icon`, `Slider`, `Tooltip`, `Kbd` |
| Zmena hodnôt | `Slider` (box model), `ToggleGroup` (flex a grid vlastnosti, `display`), `Switch` (úniky ↔ oprava, obrysy), `Checkbox` (zapnutie pravidiel ako v DevTools), `NumberInput` (posuvné čísla) |
| Rozprávanie | `Avatar` a `AvatarFallback`, `Card`, `Badge` („simulácia“, „Prednáška 2“) |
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

- **Základ:** preset `luma` / `zinc` / `inter`. Neutrálny, tichý a kontrastný, aby farby konceptov vynikli.
- **Mono font:** `Fira Code` (cez `next/font`, rovnako ako v ukážkach prof. Žákovej).
- **Farby konceptov** ako vlastné tokeny v `globals.css` (`@theme inline`), nikdy surové farby v komponentoch:

| Token | Význam | Použitie |
|---|---|---|
| `--html` (oranžová) | HTML | kapitola, tab, ikona |
| `--css` (modrá) | CSS | kapitola, tab |
| `--js` (žltá) | JavaScript | kapitola, tab |
| `--dom` (zelená) | DOM | kapitola, strom |
| `--box-margin`, `--box-border`, `--box-padding`, `--box-content` | Box model (farby ako v DevTools) | BoxOverlay, box diagram |
| `--node-element` (červená), `--node-text` (modrá), `--node-comment` (sivá) | `nodeType` (ako na slajde s.16) | DomTree |
| `--state-pending`, `--state-fulfilled`, `--state-rejected` | Stav Promise | PromiseCard |
| `--lane-stack`, `--lane-micro`, `--lane-task`, `--lane-webapi` | Pruhy event loopu | LaneBoard |

- **Tmavý režim** cez semantické tokeny (žiadne ručné `dark:`).
- **Pohyb:** trvania 150 / 300 / 600 ms, krivka `easeOut` a presuny cez `layout`. Pri `prefers-reduced-motion` sa nahradia prechodom priehľadnosti.

### 6.13 Prístupnosť, mobil, výkon

- Každá vizualizácia má textovú alternatívu (`role="img"` s `aria-label` súhrnom stavu) a krok sa oznamuje cez `aria-live`.
- Všetko sa dá ovládať klávesnicou vrátane drag and drop (behaviory UI SDK to podporujú) a posuvných čísel.
- Kontrast 4.5 : 1 pre text a 3 : 1 pre okraje a stavy, kontroluje axe.
- Výkon: Shiki a `tailwind-browser.js` sa načítajú lenivo (Tailwind iba po otvorení tabu), iframe sa recykluje a MDX sa rozdelí podľa routy.
- Cieľ Lighthouse ≥ 95 vo všetkých kategóriách na domovskej stránke a vzorovej lekcii.

---

## 7. Osnova a detailný návrh lekcií

### 7.0 Prehľad (rozsah B, 30 lekcií)

| # | Lekcia | Prednáška | Scenár | Hlavný vizualizér |
|---|---|---|---|---|
| **00 Úvod** | | | | |
| 0.1 | Ako funguje web | P01 | trace | NetworkWire, Waterfall |
| **01 HTML** | | | | |
| 1.1 | Kostra a blokové vs riadkové prvky | P01 | CSS | obrysy, `display` prepínač |
| 1.2 | Sémantické tagy: stavebnica | P01 | trace + voľná | drag and drop builder, landmarky |
| 1.3 | Atlas HTML tagov | P01 | voľná | karty, predvolené štýly |
| **02 CSS** | | | | |
| 2.1 | Anatómia pravidla, pripojenie CSS a Tailwind | P02, P11 | CSS | röntgen pravidla |
| 2.2 | Selektory: rodokmeň | P02, P03 | CSS | SelectorLens |
| 2.3 | Dedičnosť, hromadná a kontextová deklarácia | P02 | CSS | tok atramentu |
| 2.4 | Špecificita a kaskáda | P03 | CSS | SpecificityBoard |
| 2.5 | Box model | P02 | CSS | BoxOverlay |
| 2.6 | Text pred CSS a po ňom | P01, P02 | CSS | DevTools checkboxy |
| 2.7 | Tabuľka krok po kroku | P02 | CSS | NthRuler |
| 2.8 | Layout kedysi a dnes: stroj času | P02, P03, P11 | CSS | časová os a záťažový test |
| 2.9 | Flexbox | P03 | CSS | AxisOverlay |
| 2.10 | Grid a responzivita | P03, P11 | CSS | čiary a oblasti, Resizable |
| **03 Prehliadač a DOM** | | | | |
| 3.1 | Od HTML k pixelom (DOM, CSSOM, render a accessibility tree) | P03 | trace | tri stromy |
| 3.2 | Čo je DOM a jeho história | P06, P04 | DOM | parser animácia, časová os |
| 3.3 | Navigácia v strome: Node vs Element | P06 | DOM | DomTree navigátor |
| 3.4 | Rodokmeň rozhraní | P06 | DOM | LayerStack |
| 3.5 | Hľadanie prvkov | P06 | DOM | SelectorLens a kolekcie |
| 3.6 | Tvorba, vkladanie, odstraňovanie | P06 | DOM | DomTree s „odpojenou“ zónou |
| 3.7 | Udalosti | P06, P04 | DOM + trace | cesta udalosti |
| 3.8 | Memory leaks | P04 | trace | MemoryDiagram (GC) |
| **04 JavaScript** | | | | |
| 4.1 | Kópie a referencie | P05 | trace | MemoryDiagram |
| 4.2 | Scope a closures | P05 | trace | bubliny a batoh |
| 4.3 | Event loop | P07, P04 | trace | LaneBoard, FpsMeter |
| 4.4 | Callback → Promise → async/await | P07, P08 | trace | PromiseCard, LaneBoard |
| 4.5 | Fetch, AJAX a Axios | P08 | trace | NetworkWire, Waterfall, JsonViewer |
| 4.6 | Cookies, localStorage, sessionStorage | P09 | voľná + trace | StorageInspector |
| **05 Grafika** | | | | |
| 5.1 | SVG vs Canvas | P11 | trace | rozdelená tabuľa |
| 5.2 | Kreslíme na canvas | P11 | canvas | CanvasStage |

### 7.1 Šablóna popisu lekcie

Každá lekcia nižšie má tieto body: **Zdroj** (prednáška a strana) · **Zákazka** (príbeh) · **Metafora** · **Scény** (vľavo kód, vpravo vizuál, zoznam krokov) · **Vyskúšaj** (voľný režim) · **Tailwind** (pri CSS) · **Predpoveď/Kvíz** · **Pozor na** (časté chyby). Pri každom CSS kroku platí „zamier a zmeň“, rozprávanie a parita s Tailwindom.

---

### 00 · Úvod

#### 0.1 Ako funguje web

- **Zdroj:** P01 s. 4–5 (WWW, klient/server, HTTP, štyri technológie).
- **Zákazka:** *„Chcem, aby ma ľudia našli na internete. Ako sa moja kaviareň dostane do ich mobilu?“*
- **Metafora:** zákazník (prehliadač) dá lístok (request) do kuchyne (server), kuchyňa vráti tanier (response).
- **Scéna A · Cesta stránky** (`NetworkWire`, `Waterfall`). Vľavo je surový HTTP text (request a response) so zvýraznením aktuálnych riadkov.
  1. Ema napíše `kaviaren-bajt.sk` do adresného riadku.
  2. Prehliadač pošle paket `GET /index.html` (hlavičky `Host` a `Accept`), ktorý putuje po drôte.
  3. Server odpovie `200 OK` s `Content-Type: text/html` a telom.
  4. Prehliadač číta HTML a nájde `<link href="styly.css">` a `<script src="app.js">`. Vyrazia ďalšie dva pakety.
  5. Waterfall ukáže tri requesty v čase (HTML musí prísť prvé).
  6. Stránka sa vykreslí.
- **Scéna B · Tri vrstvy** (CSS kumulatívny). Rovnaká stránka kaviarne a tri `Switch` prepínače: **HTML** / **CSS** / **JS**. Bez CSS je surový dokument, bez JS nefunguje tlačidlo „Pridať do košíka“ (toast „nič sa nestalo – chýba obsluha“). Taby v kóde ukazujú tri súbory.
- **Kvíz:** „Čo prehliadač stiahne ako prvé?“ a „Ktorá vrstva zariadi, že tlačidlo reaguje?“
- **Pozor na:** HTML nie je programovací jazyk (P01 s. 6).

---

### 01 · HTML

#### 1.1 Kostra dokumentu a blokové vs riadkové prvky

- **Zdroj:** P01 s. 11–13 (syntax, kostra), s. 16 (`div` vs `span`).
- **Zákazka:** *Ema píše prvú stránku: „Prečo sa môj `span` nepostaví pod nadpis ako `div`?“*
- **Metafora:** blokový prvok je tehla, ktorá zaberie celý riadok. Riadkový prvok je slovo vo vete.
- **Scéna** (CSS kumulatívny; náhľad má zapnuté **obrysy so štítkami tagov** cez `Switch`):
  1. Kostra `<!DOCTYPE html>`, `<html lang="sk">`, `<head>`, `<body>` a malý strom vedľa (head a body sú dve vetvy).
  2. `<div>` zaberie celú šírku (pravítko „100 %“).
  3. Druhý `<div>` ide pod prvý.
  4. `<span>` v odseku tečie ako slovo.
  5. `span { width: 200px }`: **nič sa nestane** (značka „pokus zlyhal“, rozprávanie vysvetlí prečo).
  6. `display: inline-block`: šírka už funguje, ale prvok zostáva v riadku.
  7. `display: block`: zo `span`u je tehla.
- **Vyskúšaj:** klikni na prvok v náhľade a `ToggleGroup` `block | inline | inline-block | none` mu zmení tok.
- **Tailwind:** `block`, `inline`, `inline-block`, `hidden`. Poznámka o preflighte: v Tailwinde majú všetky prvky „vynulované“ predvolené štýly.
- **Kvíz:** „Ktoré z týchto prvkov sú predvolene blokové? `p`, `a`, `li`, `strong`, `section`“
- **Pozor na:** `div` a `span` nenesú význam. To je most k 1.2.

#### 1.2 Sémantické tagy: stavebnica (drag and drop)

- **Zdroj:** P01 s. 17–18 a obrázok štruktúry stránky v HTML4 vs HTML5.
- **Zákazka:** *„Chcem hlavičku s logom, menu, články o káve, bočný panel s otváracími hodinami a pätu s adresou.“*
- **Scéna A · Z div polievky na sémantiku** (trace: každý krok je ďalší stav HTML). Vľavo je kód v HTML4 (`<div id="header">`…), vpravo **wireframe** (bloky so štítkami) a panel **„Čo počuje čítačka“** (zoznam landmarkov).
  1. Všetko sú `div`y a panel čítačky je prázdny („nič, len text“).
  2. `div#header` sa zmení na `<header>`: blok sa animovane premenuje a v paneli pribudne *banner*.
  3. `div#nav` → `<nav>` (*navigation*).
  4. `div.article` → `<article>`, `div.section` → `<section>`.
  5. `div#sidebar` → `<aside>` (*complementary*).
  6. `div#footer` → `<footer>` (*contentinfo*).
  7. Pointa: **stránka vyzerá rovnako**, zmenil sa význam pre čítačky, vyhľadávače a ľudí, ktorí kód čítajú.
- **Scéna B · Stavebnica** (voľná). Kód je vľavo a generuje sa živo.
  - **Paleta** (lišta nad plátnom): `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `h1`–`h3`, `p`, `figure`, `address`, `div`, `span`. Každá karta má ikonu, názov a jednu vetu o účele (z P01 s. 18).
  - **Plátno:** bloky sa vnárajú pustením *do* kontajnera (`createTransfer`) a preusporadúvajú ťahaním (`createReorder`). Klávesnicou: vyber blok a zvoľ `Menu` „Presuň do…“.
  - **Jemná validácia** (pravidlá z P01): `header` nesmie byť vnorený do `footer`, `address` ani `header`, `main` môže byť iba jeden a `article` by mal mať nadpis. Pri chybe sa zobrazí `Badge` s varovaním na bloku a vysvetlenie v `Popover`.
  - **Výzva:** „Postav rozloženie z obrázka“ (cieľová štruktúra). Tlačidlo „Skontroluj“ porovná stromy a pri zhode zobrazí toast 🎉.
- **Pozor na:** `section` nie je náhrada `div`u na štýlovanie. Má mať tému, ideálne aj nadpis.

#### 1.3 Atlas HTML tagov

- **Zdroj:** P01 s. 12 (párové a nepárové tagy, atribúty), s. 19 (písmo), s. 20 (odkazy), s. 21–24 (obrázky).
- **Cieľ:** „všetky jednotlivé tagy“ na jednom mieste, prehľadne a so živou ukážkou.
- **Rozloženie:** filter (`Input` a `ToggleGroup` kategórií: Štruktúra, Text, Zoznamy, Odkazy a médiá, Tabuľky, Formuláre, Sémantika) a mriežka kariet.
- **Karta tagu:** názov, `Badge` párový/nepárový a blokový/riadkový, jedna veta účelu a malá živá ukážka (zdieľaný iframe s predvolenými štýlmi prehliadača).
- **Detail** (`Sheet`): príklad kódu, **predvolený štýl prehliadača** (rozdiel `getComputedStyle` oproti `div`u, napr. `h1` má `font-size: 2em` a `margin: .67em 0`), dôležité atribúty, „kedy použiť / kedy nie“ (`b` vs `strong`, `i` vs `em`, `q` vs `blockquote`) a absolútny vs relatívny odkaz s interaktívnym diagramom ciest (`../`).
- **Dáta:** `content/01-html/03-atlas-tagov.tags.ts` (pole objektov). Pridať tag znamená pridať jeden objekt.
- **Kvíz:** veta so zvýrazneným slovom, študent vyberie správny tag (`strong`, `em`, `mark`, `code`, `kbd`, `cite`).

---

### 02 · CSS

#### 2.1 Anatómia pravidla, pripojenie CSS a Tailwind

- **Zdroj:** P02 s. 2–6 (CSS, prepojenie HTML a CSS, základné pojmy), P11 s. 9 (Tailwind).
- **Zákazka:** *„Nadpis chcem hnedý ako espresso.“*
- **Scéna A · Röntgen pravidla.** `p { color: brown; font-size: 120%; }`
  1. **Selektor** sa zvýrazní a v náhľade bliknú odseky.
  2. **Deklarácia** (zátvorky a bodkočiarky).
  3. **Vlastnosť** `color`.
  4. **Hodnota** `brown` a text zhnedne.
  5. Druhá deklarácia `font-size: 120%`.
  Popisky sú ako na slajde P02 s. 6 a pri hoveri sa ukáže časť pravidla.
- **Scéna B · Kam s CSS:** taby *inline* / *interný* / *externý*. Výsledok je rovnaký. Vizuálne vidno, **kde CSS žije** (ikona súboru `index.html` vs `styly.css`) a koľko requestov to stojí (odkaz na 0.1).
- **Scéna C · To isté v Tailwinde:** `<h1 class="text-amber-900 text-2xl">`. Prepojenie pri hoveri `color: #78350f ↔ text-amber-900`. Tlačidlo **„Ukáž vygenerované CSS“** prečíta štýly, ktoré vygeneroval `@tailwindcss/browser` v iframe, a ukáže, že aj Tailwind je nakoniec CSS.
- **Kvíz:** pomenuj časti pravidla (presuň štítky na správne miesto, `createTransfer`).
- **Pozor na:** chýbajúca bodkočiarka „zje“ ďalšiu deklaráciu (krok s chybou a rozprávaním).

#### 2.2 Selektory: rodokmeň

- **Zdroj:** P02 s. 10 (typ, trieda, id, univerzálny, pseudotrieda), P03 s. 2–6 (pseudoprvky, CSS2.1 a CSS3 selektory, potomok, súrodenec, atribúty).
- **Zákazka:** *„Chcem zvýrazniť iba ceny v menu, nie všetky čísla na stránke.“*
- **Metafora:** DOM ako rodokmeň (rodič, dieťa, potomok, súrodenec).
- **Scéna** (`SelectorLens`). Vľavo je HTML menu kaviarne (dva zoznamy, jeden vnorený) a nad náhľadom riadok so selektorom. Vpravo je náhľad a mini strom vedľa seba a zhody svietia v oboch.
  1. `li`: všetky položky (počítadlo „9 zhôd“).
  2. `.cena`: trieda.
  3. `#akcia`: id, jedna zhoda.
  4. `ul li`: **potomok**, vrátane vnoreného zoznamu (v strome šípky cez viac úrovní).
  5. `ul > li`: **dieťa**, iba priame deti (vnorené zhasnú). Najdôležitejší kontrast lekcie.
  6. `h2 + p`: **susedný súrodenec** (iba prvý odsek za nadpisom).
  7. `h2 ~ p`: všetci nasledujúci súrodenci.
  8. `[data-vegan]`, `a[href^="https"]`: atribúty.
  9. `li:nth-child(odd)`, `li:first-child`, `li:not(.vypredane)`: štrukturálne pseudotriedy.
  10. `a:hover`: rozprávanie vyzve „prejdi myšou“ (alebo `force-state`).
- **Vyskúšaj:** **Selektorový golf**, päť výziev („Vyber iba vegánske položky v druhom zozname“). Študent píše do `Input`, zhody sa ukazujú naživo, neplatný selektor má priateľskú hlášku a pri zhode s cieľom sa výzva splní. Krátky selektor dostane bonusovú hviezdičku.
- **Tailwind:** triedy priamo na prvkoch. Štruktúra cez varianty `first:`, `odd:`, `hover:`, `[&>li]:`, `group-hover:`, `peer-checked:`. Tabuľka „CSS selektor → Tailwind zápis“.
- **Kvíz:** „Ktoré prvky vyberie `div > p`?“ (klik na prvky v náhľade).

#### 2.3 Dedičnosť, hromadná a kontextová deklarácia

- **Zdroj:** P02 s. 12 a slajd „Deklarácie“.
- **Zákazka:** *„Všetky nadpisy majú byť hnedé a odkazy v menu tučné.“*
- **Metafora:** dedičnosť je atrament, ktorý steká stromom nadol.
- **Scéna A · Tok atramentu** (strom a náhľad):
  1. `body { color: brown }`: farba animovane steká stromom do všetkých textov.
  2. `body { border: 1px solid }`: **nestečie**, rámik má iba `body`.
  3. Tabuľka dedí / nededí: `color`, `font-*`, `line-height`, `visibility` vs `margin`, `padding`, `border`, `background`, `width`.
  4. `aside { color: gray }`: v podstrome sa atrament prefarbí.
  5. `border: inherit` na dieťati: vynútená dedičnosť.
- **Scéna B · Čiarka je dôležitá:**
  1. `h1, h2, h3, .cervena { color: red }`: čiarka znamená „a aj“ a svieti všetko.
  2. **Pasca:** `h1 h2 { … }` bez čiarky je kontextový selektor a **nič sa nevyberie** (počítadlo 0, rozprávanie: „Ema zabudla čiarku“).
  3. `li a { font-weight: bold }`: kontextová deklarácia.
  4. `a li`: opačné poradie, nič. „Záleží na poradí“ (P02 s. 12).
- **Tailwind:** dedičnosť funguje rovnako (`text-amber-900` na rodičovi). Hromadnú deklaráciu Tailwind nemá: použije sa komponent alebo `@apply` (P11 s. 9), kontext cez `[&_a]:font-bold` na `li`.

#### 2.4 Špecificita a kaskáda: kto vyhrá?

- **Zdroj:** P03 s. 7–9.
- **Zákazka:** *„Prečo je nadpis modrý, keď som ho nastavila na červený?!“* (príklad `#header` vs `.title` z prednášky)
- **Metafora:** súboj s tabuľou skóre (ID | trieda | prvok), inline štýl je žolík a `!important` je eso.
- **Scéna** (`SpecificityBoard`). Vľavo sú pravidlá pre jeden `<h1 id="header" class="title">`. Vpravo je nadpis a pod ním karty pravidiel so skóre zoradené podľa sily. Víťaz svieti a porazené deklarácie sú **prečiarknuté ako v DevTools**.
  1. `h1 { color: black }` (0,0,1), jediné pravidlo.
  2. **Predpoveď:** pridáme `.title { color: red }`. Kto vyhrá? Odhalenie: (0,1,0) > (0,0,1).
  3. `#header { color: blue }` (1,0,0). Vizuál: „1 ID porazí aj 99 tried“ (porovnáva sa zľava ako čísla).
  4. Remíza: dve pravidlá (0,1,0). Vyhrá **neskoršie** a šípkami ↑↓ sa dá zmeniť poradie.
  5. `style="color: green"` (žolík nad tabuľou).
  6. `color: purple !important` (eso nad všetkým). Varovanie, prečo to v praxi nepoužívať.
  7. `:where(.title)` má 0 a `:is(#header)` preberá najsilnejší argument.
  8. `*` a kombinátory (`>`, `+`, `~`) majú 0.
- **Vyskúšaj:** **kalkulačka špecificity**. Študent napíše selektor a ten sa rozfarbí na tokeny (ID červené, triedy modré, prvky sivé) s vektorom. Potom mini hra „Kto vyhrá?“ (5 kôl, dva selektory, vyber víťaza).
- **Tailwind:** utility majú takmer všetky rovnakú špecificitu (0,1,0). Rozhoduje **poradie v štýlovom hárku, nie v atribúte `class`**. Prekvapenie: `class="text-blue-500 text-red-500"` aj `class="text-red-500 text-blue-500"` dajú rovnaký výsledok. Na vynútenie slúži `!`.
- **Pozor na:** „neskoršie vyhráva“ platí iba pri rovnakej špecificite.

#### 2.5 Box model

- **Zdroj:** P02 s. 13 a obrázky blokového modelu a príkladu `ul`/`li`.
- **Zákazka:** *„Kartičky s kávou sú nalepené na sebe. Chcem medzi nimi vzduch.“*
- **Metafora:** balík, pozri [§5](#5-príbeh-kaviareň-bajt).
- **Scéna A** (`BoxOverlay` a box diagram ako v DevTools Computed). Vľavo kód s **posuvnými číslami**.
  1. Iba obsah (`width: 200px`), modrá plocha.
  2. `padding: 20px`: zelená vrstva a výpočet `200 + 20 + 20 = 240 px`.
  3. `border: 5px solid`: žltá vrstva, `= 250 px`.
  4. `margin: 16px`: oranžový priestor **mimo** prvku, veľkosť sa nemení.
  5. Pozadie končí na borderi, margin je priehľadný (zapnuté pozadie, aby to bolo vidno).
  6. **Kolaps marginov:** dve karty pod sebou, `16 + 16 = 16`, nie 32 (šípky, **predpoveď**).
  7. `box-sizing: border-box`: celok má 200 px a obsah sa zúži na 150 px (výpočet sa prepočíta).
- **Scéna B · `ul` a `li`** (príklad zo slajdu): `ul padding` vs `li margin` vs `li padding`. Pri hoveri popisky a štyri prepínače zapnú každú vrstvu zvlášť.
- **Vyskúšaj:** `Slider` pre `width`, `padding`, `border`, `margin`, prepínač strán (všetky / hore / vpravo / dole / vľavo) a `ToggleGroup` `content-box | border-box`.
- **Tailwind:** `w-[200px] p-5 border-[5px] m-4 box-border`. Pri slideri sa trieda prepisuje naživo a ukáže sa škála (`p-5 = 1.25rem = 20px`, jednotka 0.25rem).
- **Kvíz:** „Aká je celková šírka?“ (výpočet so štyrmi hodnotami).

#### 2.6 Text pred CSS a po ňom (iteratívne)

- **Zdroj:** P01 s. 19–20 (tagy pre text, odkazy), P02 s. 11 (štýly odkazov, poradie L-V-F-H-A), s. 18–19 (písmo, `@font-face`), s. 23 (jednotky).
- **Zákazka:** *„Článok o histórii kávy vyzerá ako z roku 1995.“*
- **Scéna** (CSS kumulatívny a **checkboxy ako v DevTools**: každé pravidlo sa dá kedykoľvek vypnúť alebo zapnúť, nielen lineárne). Vpravo článok s `h1`, `p`, `a`, `blockquote`, `pre>code`, `ul`, `strong`, `em`.
  0. Surové HTML s predvolenými štýlmi prehliadača.
  1. `font-family`: systémový font namiesto Times.
  2. `color` a `background`: tmavý text na svetlom pozadí s kontrastom (merač kontrastu).
  3. `font-size` a `font-weight`: hierarchia nadpisov.
  4. `line-height` a `max-width: 65ch`: čitateľnosť (P02 s. 18: riadok má asi 52 znakov).
  5. `margin`: rytmus medzi odsekmi.
  6. Odsadenie zľava a sprava (`margin-inline`, `text-indent`, `padding-left` pre citát).
  7. `blockquote`: `padding`, pozadie, ľavý `border`.
  8. Odkazy: stavy `:link`, `:visited`, `:focus-visible`, `:hover`, `:active`. `ToggleGroup` „simuluj stav“. **Pasca L-V-F-H-A:** prehodíme poradie a `:hover` prestane fungovať, rozprávanie vysvetlí prečo (špecificita je rovnaká, rozhoduje poradie, odkaz na 2.4).
  9. `pre` a `code`: `font-family: monospace`, pozadie, `overflow-x: auto`, `white-space`.
  10. `border` na obrázku a kartičke.
  11. `border-radius`.
  12. Bonus: `@font-face` s vlastným písmom a `font-display: swap`.
- **Tailwind:** triedy pribúdajú na prvkoch (`font-sans`, `text-zinc-800`, `text-4xl font-bold`, `leading-relaxed max-w-prose`, `hover:underline`, …). **Zastávka:** porovnanie vedľa seba „predvolené štýly prehliadača vs preflight“. V Tailwinde je `h1` na začiatku rovnako veľký ako `p`.
- **Pozor na:** `px` vs `rem` (prístupnosť pri zväčšení písma).

#### 2.7 Tabuľka krok po kroku (prepracovaná `tabulka.html`)

- **Zdroj:** P02 s. 26, ukážka prof. Žákovej (odkaz „Pôvodná ukážka“).
- **Zákazka:** *„Potrebujem prehľadný účet: položky, medzisúčet, zľava 5 % a výsledná cena.“* (položky kaviarne: espresso, cappuccino, croissant; štruktúra je rovnaká ako v pôvodnej ukážke)
- **Scéna:** 11 krokov presne podľa pôvodnej ukážky (`table { width; border-collapse }` → … → `tr:nth-last-child(-n+3) td { text-align: right }`) a autoplay, ako bolo v origináli „Spustiť automaticky“. **Vylepšenia:**
  - **Zamier a zmeň:** pred každým pravidlom bliknú vybrané bunky. Napríklad `td:nth-child(n+2)` rozsvieti stĺpce 2–4.
  - **NthRuler:** pri `nth-*` krokoch sa na riadkoch a bunkách objavia čísla (1, 2, 3…) a mini tabuľka `n = 0, 1, 2 → 2, 3, 4`. Pri `nth-last-child` sa čísluje od konca.
  - Rozprávanie preloží vzorec do slovenčiny: „`n+2` = od druhého ďalej“, „`-n+3` = posledné tri“.
- **Vyskúšaj:** **nth ihrisko**: `Input` so vzorcom `an+b` a voľba `nth-child | nth-of-type | nth-last-child` rozsvieti riadky.
- **Tailwind:** `even:bg-zinc-100` na `tr`, `[&_td:nth-child(n+2)]:text-right` na `table`, `last:font-bold`. Úprimné porovnanie: štrukturálne selektory sú v Tailwinde dlhšie. Kedy je čisté CSS lepšie (P11 s. 9: Tailwind „vyžaduje dobrú znalosť natívneho CSS“).

#### 2.8 Layout kedysi a dnes: stroj času

- **Zdroj:** P03 s. 16 (kedysi: tabuľky, absolútne pozíciovanie, floaty; dnes: flexbox a grid), P02 s. 14–17 (floaty), P11 s. 7 (Bootstrap: od floatov k flexboxu).
- **Zákazka:** *„Chcem hlavičku, menu vľavo, obsah, bočný panel a pätu.“*
- **Scéna:** **časová os** (`Slider` s bodmi rokov). Kód vľavo sa mení podľa éry a cieľové rozloženie vpravo vyzerá rovnako.

  | Éra | Technika | Typické „hacky“ (anotácie v kóde) |
  |---|---|---|
  | 1997 | `<table>` layout | `spacer.gif`, `cellpadding`, vnorené tabuľky |
  | 2000 | `position: absolute` | ručné výpočty `top` a `left` |
  | 2005 | `float` | clearfix, kolaps rodiča |
  | 2015 | flexbox | (pre 1D, rozprávanie: „na celú stránku to nie je ideálne“) |
  | 2017 | grid | `grid-template-areas`, bez hackov |

- **Záťažový test** (`Switch` prepínače): „dlhý text v bočnom paneli“, „úzke okno (mobil)“, „prehoď poradie“. Každá éra zlyhá inak: absolútne prvky sa prekrývajú, floaty kolabujú, tabuľka nie je responzívna a čítačka ju číta ako dáta. Grid sa prispôsobí.
- **Hodnotenie éry** (`Badge`): sémantika / responzivita / riadky kódu.
- **Tailwind:** pri ére flexbox a grid.

#### 2.9 Flexbox

- **Zdroj:** P03 s. 16 (1D layout).
- **Zákazka:** *„Navigácia: logo vľavo, odkazy vpravo, na mobile pod seba.“*
- **Scéna** (`AxisOverlay` so šípkami hlavnej a priečnej osi):
  1. `display: flex`: položky sa zoradia do riadku.
  2. Osi a `flex-direction: column`: šípky sa otočia (**predpoveď:** kam pôjde `justify-content`?).
  3. `justify-content: space-between`: logo vľavo, odkazy vpravo.
  4. `align-items: center`.
  5. `gap`.
  6. `flex-wrap: wrap`: zalomenie pri úzkom okne (preview sa dá zúžiť cez `Resizable`).
  7. `flex: 1`: „pružiny“ (vizuál grow, shrink a basis).
  8. Trik `margin-left: auto`.
- **Vyskúšaj:** ihrisko s `ToggleGroup` pre každú vlastnosť kontajnera, +/− položky a klik na položku nastaví `flex-grow` a `order`.
- **Tailwind:** `flex justify-between items-center gap-4 flex-wrap` sa mapuje naživo.

#### 2.10 Grid a responzivita

- **Zdroj:** P03 s. 15 (viewport meta), s. 16 (2D grid), P11 s. 7 (12 stĺpcov, breakpointy).
- **Zákazka:** *„Celá stránka kaviarne a aby fungovala aj na mobile.“*
- **Scéna A** (čiary mriežky s číslami ako v DevTools):
  1. `display: grid; grid-template-columns: 200px 1fr 200px`.
  2. `grid-template-rows`.
  3. `gap`.
  4. Umiestnenie podľa čísel čiar `grid-column: 1 / 3` (čísla čiar svietia).
  5. `grid-template-areas`: pomenované oblasti ako farebné plochy. Pri hoveri nad slovom v ASCII mape v kóde sa rozsvieti oblasť.
  6. `fr` (proporčné pruhy s výpočtom).
  7. `repeat(auto-fit, minmax(150px, 1fr))`: kartičky menu sa preusporiadajú pri zmene šírky.
- **Scéna B · Responzivita:**
  1. `@media (max-width: 600px)`: oblasti sa preskupia pod seba. Šírka náhľadu sa ťahá úchytom (`Resizable`) a indikátor breakpointu sa prepne.
  2. **Viewport meta:** „telefón“ s meta tagom a bez neho. Bez neho sa vykreslí 980 px plocha s mikroskopickým textom (P03 s. 15).
- **Tailwind:** `grid grid-cols-[200px_1fr_200px] max-md:grid-cols-1` a tabuľka breakpointov (Tailwind `sm/md/lg` vs Bootstrap `col-md-6`).

---

### 03 · Prehliadač a DOM

#### 3.1 Od HTML k pixelom

- **Zdroj:** P03 s. 10–14 (DOM, CSSOM, render tree, accessibility tree, ARIA, vizuálna prístupnosť).
- **Zákazka:** *„Nevidiaci zákazník povedal, že mu čítačka náš web číta ako ‚ikona, ikona, ikona‘.“*
- **Scéna A · Potrubie** (trace). Päť staníc: HTML → **DOM**, CSS → **CSSOM** → **render tree** → **layout** (boxy s rozmermi) → **paint** (pixely). Dáta tečú a aktuálna stanica svieti.
- **Scéna B · Tri stromy.** Prvok (promo banner) a prepínače `display: none`, `visibility: hidden`, `opacity: 0`, `hidden` a `aria-hidden="true"`. Tri stĺpce **DOM / Render / Accessibility** sa aktualizujú (✓/✗ ako v tabuľke P03 s. 10). DOM je skutočný, render tree sa odvodí z vypočítaných štýlov a accessibility tree je **zjednodušený model** (`Badge` „zjednodušené“).
- **Scéna C · ARIA:**
  1. `<div onclick>☰</div>`: čítačka „…“, Tab nefunguje.
  2. Pridané `role="button"`, `tabindex="0"`, `aria-label="Otvoriť menu"` a `aria-expanded="false"`.
  3. Rovnaké s natívnym `<button>`: **prvé pravidlo ARIA** („ak existuje natívny prvok, použi ho“).
  Bublina „Čo počuje čítačka“ a tlačidlo **„Prečítaj nahlas“** (Web Speech API, P08 s. 19).
- **Kvíz:** „Ktorá vlastnosť skryje prvok aj pred čítačkou?“

#### 3.2 Čo je DOM a jeho história

- **Zdroj:** P06 s. 2, 8–9 (DOM ako model, Living Standard, „DOM nie je HTML“), P04 s. 4 (DOM Level 1–3).
- **Zákazka:** *„Chcem, aby sa otváracie hodiny prepínali samy podľa času.“* Na to musí JS siahnuť na stránku, a teda na DOM.
- **Scéna A · Parser** (DOM scenár). Vľavo HTML text s kurzorom, ktorý prechádza token po tokene. Vpravo **strom rastie uzol po uzle** a dole je malý zásobník otvorených prvkov.
  1. `<html>`: koreň (push).
  2. `<head>`, `<title>`, text a `</title>` (pop).
  3. `<body>`, `<p>`, text…
  4. Chybné HTML `<p>bez konca<p>ďalší`: parser sám uzavrie prvý `p`.
  5. `<table><tr>` bez `<tbody>`: **parser doplní `tbody`** (prekvapenie, `Badge` „pridal parser“).
  6. Pointa: „HTML je text, DOM je objektový strom vytvorený z neho“ (P06 s. 9).
- **Scéna B · Časová os** (vertikálne karty s ukážkou prístupu v danej dobe):
  - DOM Level 0 (Netscape): `document.forms[0].elements[0]`. **Interakcia:** prehoď poradie formulárov a adresa ukáže na zlý prvok („Problém: čo v prípade zmeny dokumentu?“, P06 s. 5).
  - Prístup cez mená: `document.myForm.stlacMa`.
  - DOM Level 1 (1998): `getElementById`. Level 2: udalosti a CSS. Level 3: načítanie a validácia.
  - Selectors API: `querySelector`.
  - WHATWG Living Standard: jedna priebežne aktualizovaná špecifikácia, W3C DOM4 ukončené v roku 2020.

#### 3.3 Navigácia v strome: Node vs Element

- **Zdroj:** P06 s. 13–17 (vlastnosti Node, `nodeType`, Node vs Element, príklad z quirksmode, adresovanie prvkov).
- **Zákazka:** *„Ema chce cez strom nájsť ‚zvýraznené slovo‘ a farebne ho označiť.“*
- **Scéna A · Navigátor** (`DomTree` ako rodokmeň: prvky v červených rámikoch, texty v modrých). Kurzor je na aktuálnom uzle. `ToggleGroup` alebo tlačidlá `parentNode`, `firstChild`, `lastChild`, `nextSibling`, `previousSibling` a `childNodes[i]`. Každý klik posunie kurzor a **pripíše `.firstChild` do výrazu** v kóde. Panel ukazuje `nodeName`, `nodeType` a `nodeValue`. Kroky prehrajú riadky z P06 s. 17 (`document.firstChild.lastChild.firstChild.childNodes[1].nodeName = b`).
- **Scéna B · Biele znaky:** `Switch` „HTML naformátované s odsadením“. Objavia sa textové uzly `#text "\n  "` a `firstChild` zrazu vráti text, nie `p`. **Element režim** (`children`, `firstElementChild`, `nextElementSibling`) ich preskočí. Porovnanie vedľa seba ako na slajde Node vs Element.
- **Legenda `nodeType`:** 1, 3, 8, 9, 11 (tabuľka P06 s. 14).
- **Vyskúšaj:** výzva „Dostaň sa k ‚Druhý odsek‘ na čo najmenej krokov“ s počítadlom krokov.

#### 3.4 Rodokmeň rozhraní

- **Zdroj:** P06 s. 10–11 (Web IDL hierarchia a vrstvy HTMLButtonElement).
- **Zákazka:** *„Odkiaľ má tlačidlo `addEventListener`, keď som ju nenapísala?“*
- **Metafora:** schopnosti zdedené po predkoch.
- **Scéna** (`LayerStack`, päť kariet ako na slajde: EventTarget → Node → Element → HTMLElement → HTMLButtonElement):
  1. Klik na tlačidlo v náhľade rozsvieti vrstvy zdola nahor.
  2. Každá metóda (`addEventListener`, `appendChild`, `classList`, `click()`, `disabled`) sa zvýrazní vo „svojej“ vrstve.
  3. `instanceof` riadky sa vykonajú v konzole (true × 5).
  4. Výber iného prvku (`<input>`, `<a>`, `<div>`): mení sa iba posledná vrstva.
  5. Výber **textového uzla**: reťaz končí pri Node → CharacterData → Text. Preto text nemá `classList`.
- **Skutočné dáta:** `proto-chain` číta reťaz `Object.getPrototypeOf` priamo v iframe, nie je ručne napísaná.

#### 3.5 Hľadanie prvkov

- **Zdroj:** P06 s. 4–7 a 18 (prístup k prvkom, rozhranie Document).
- **Zákazka:** *„Zvýrazni dnešnú ponuku.“*
- **Scéna** (`SelectorLens` a panel výsledku):
  1. `getElementById('ponuka')`: jeden prvok, typ `HTMLLIElement`.
  2. `getElementsByClassName('napoj')`: `HTMLCollection(4)`, všetky svietia.
  3. `getElementsByTagName('li')`.
  4. `querySelector('.napoj')`: **iba prvá zhoda** (odznak „1.“).
  5. `querySelectorAll('.napoj')`: `NodeList(4)`.
  6. **Živá vs statická kolekcia:** tlačidlo „Pridaj nápoj“. `HTMLCollection` sa sama zväčší na 5, `NodeList` zostane 4 (dve počítadlá vedľa seba).
  7. `getElementById('neexistuje')` vráti `null` a ďalší riadok spadne s chybou „Cannot read properties of null“. Najčastejšia chyba v zadaniach.
- **Kvíz:** „Ktorá metóda vráti živú kolekciu?“

#### 3.6 Tvorba, vkladanie, odstraňovanie

- **Zdroj:** P06 s. 18–29 (Document, DocumentFragment, vkladanie a odstraňovanie, `setAttribute`, `innerHTML` vs DOM).
- **Zákazka:** *„Pridaj do menu novú položku bez prepisovania celej stránky.“*
- **Scéna A · Kód zo slajdu po riadkoch** (DOM scenár, `DomTree` so **zónou „mimo stromu“**):
  1. `uzol = document.firstChild.lastChild`: šípka (ukazovateľ) na `body`.
  2. `uzol.removeChild(uzol.childNodes[1])`: druhý `p` vypadne zo stromu.
  3. `y = document.createElement('hr')`: uzol sa objaví v zóne „mimo stromu“ (prerušovaný rámik, „ešte nie je na stránke“).
  4. `….firstChild.appendChild(y)`: uzol vletí na miesto a v náhľade sa objaví čiara.
  5. `insertBefore(y, z)`: vloží sa pred prvý `p`.
  6. `setAttribute('src', …)`: obrázok sa vymení (P06 s. 22).
- **Scéna B · `innerHTML` vs DOM API** (dva stĺpce, štyri kroky z P06 s. 24–27): vytvor `div`, s textom, s odkazom, s handlerom. Výsledok je rovnaký, cesta iná: reťazec, ktorý sa parsuje, vs explicitné uzly.
- **Scéna C · XSS:** `Input` „meno zákazníka“ s hodnotou `<img src=x onerror=…>`. Pri `innerHTML` sa ukáže červený panel „Skript by sa spustil!“ (v sandboxe zachytené, nič sa nevykoná). Pri `textContent` sa zobrazí iba text. Pravidlo: na text používať `textContent` (P06 s. 13: „bezpečný pred XSS“).
- **Scéna D · DocumentFragment:** pridanie 100 položiek. Počítadlo zápisov do živého DOM: 100 vs 1 (P06 s. 20).
- **Vyskúšaj:** mini konzola (`Input` a tlačidlo „Spusti“) nad sandboxom. Strom sa aktualizuje cez `MutationObserver`.

#### 3.7 Udalosti

- **Zdroj:** P06 s. 12 (EventTarget), P07 s. 8–9 (callback interface, `handleEvent`), P04 s. 15 (AbortController).
- **Zákazka:** *„Klik na kávu ju pridá do košíka.“*
- **Scéna A · Uši poslucháčov:**
  1. `addEventListener('click', pridaj)`: na prvku sa objaví ikona `Ear` („počúva“).
  2. Klik: vyletí karta objektu udalosti (`type`, `target`, `currentTarget`, `clientX`).
  3. `removeEventListener('click', () => …)` s anonymnou funkciou: **ucho zostane** (iná referencia).
  4. `removeEventListener('click', pridaj)`: ucho zmizne.
  5. `{ signal }` a `controller.abort()`: všetky uši zmiznú naraz.
  6. `dispatchEvent(new CustomEvent('objednavka-hotova'))`: vlastná udalosť.
- **Scéna B · Cesta udalosti** (vnorené boxy menu › položka › tlačidlo): bodka ide **nadol** (capture, modrá) a potom **nahor** (bubbling, oranžová). Poslucháči na úrovniach blikajú a konzola ukazuje poradie. Prepínač `stopPropagation()`. **Delegovanie:** jeden poslucháč na `ul` obslúži aj novo pridané `li`.
- **Kvíz:** poradie výpisov pri capture a bubble (preusporiadanie čipov cez `createReorder`).

#### 3.8 Memory leaks

- **Zdroj:** P04 s. 10–15 (živá ukážka hlavného vlákna, Memory tool, pravidlo GC, štyri spôsoby prevencie).
- **Zákazka:** *„Web kaviarne je po hodine pomalý a zožerie gigabajt pamäte.“*
- **Metafora:** upratovačka (GC), ktorá smie odniesť len stoly, ku ktorým vedie cesta od vchodu (`window`).
- **Scéna A · Dosiahnuteľnosť** (`MemoryDiagram`, graf od koreňa `window`):
  1. Vzniknú objekty a šípky referencií.
  2. Zrušíme referenciu a objekt zošedne („nedosiahnuteľný“).
  3. **Mark:** GC prejde graf od `window` a označí dosiahnuteľné.
  4. **Sweep:** neoznačené sa animovane odpratajú.
  5. Pointa: „čo je dosiahnuteľné, nezmizne, aj keď to už nepotrebuješ“ (P04 s. 15).
- **Scéna B · Štyri úniky** (`Tabs`, každý s `Switch` **únik ↔ oprava**, tlačidlom „Spusti 10×“ a meračom zadržaných objektov cez UI SDK `Meter`; počítadlo z vlastnej inštrumentácie, `Badge` „simulácia“, pretože `performance.memory` je neštandardné):
  1. Zabudnutý poslucháč na `window` → oprava cez `AbortController`.
  2. `setInterval` bez `clearInterval` → oprava `clearInterval`.
  3. **Detached DOM nodes**: odstránené zo stránky, ale držané v poli → oprava vynulovaním alebo `WeakMap`.
  4. Neúmyselná globálna premenná (`kosik = []` bez `let`) → oprava `let` a `'use strict'`.
- **Tip:** návod na heap snapshot v DevTools (Chrome aj Firefox, ako na P04 s. 14).

---

### 04 · JavaScript

#### 4.1 Kópie a referencie (prepracovaná `kopie.html`)

- **Zdroj:** P05 s. 4–11 (primitívne vs referenčné typy, plytká vs hlboká kópia, `const`, mutabilita, frameworky), ukážka prof. Žákovej.
- **Zákazka:** *„Upravila som cenu v kópii menu a zmenila sa aj v pôvodnom!“*
- **Scéna** (trace, `MemoryDiagram`: vľavo **stack** s menovkami premenných, vpravo **heap** s objektmi ako kartami a šípkami; dole `ConsolePanel` s `[Riadok N]`). Výber úryvku cez `Tabs` (sedem úryvkov z `kopie.html`: Objekty, Polia, Shallow copy, Deep copy, Mutácia `const`, Pole spread, Primitívne):
  - `const student = {…}`: karta v heape a šípka.
  - `const inyStudent = student`: **druhá šípka na tú istú kartu** (aha moment).
  - `inyStudent.meno = "Peter"`: pole na karte blikne.
  - `console.log(student.meno)`: **predpoveď**, potom výpis.
  - Spread `{ ...student }`: nová karta, ale **`adresa` ukazuje na zdieľanú vnorenú kartu** (dve šípky do nej).
  - `structuredClone`: celý podstrom sa animovane zduplikuje.
  - `const` mutácia: `student.meno = …` prejde, `student = {…}` dá TypeError a na menovke je zámok. „`const` zamyká šípku, nie objekt.“
  - Primitíva: hodnoty sú priamo v stacku, bez šípok, a skopírujú sa.
- **Scéna B · Mutabilita v praxi** (P05 s. 9–10): mutujúca `applyDiscount(cart)` vs nemutujúca (spread). Vizuál, ako sa „potichu“ zmení pôvodný košík. Prečo na tom stavia React (P05 s. 11).
- **Overenie:** výpisy v konzole idú zo **skutočného behu** (prepis `console.log` ako v origináli). Stavy diagramu sú napísané vopred a test ich porovná s behom.

#### 4.2 Scope a closures

- **Zdroj:** P05 s. 7 (`var`/`let`/`const`), s. 12–14 (lexikálny scope, scope chain, closure, zapuzdrenie).
- **Zákazka:** *„Počítadlo návštev, ktoré nikto zvonka nepokazí.“*
- **Scéna A · Bubliny** (vnorené oblasti global › funkcia › blok):
  1. Hľadanie premennej: lupa skáče **zvnútra von** (scope chain).
  2. `var` v bloku „pretečie“ hranicu bloku do funkcie, `let` zostane.
  3. TDZ: prístup pred `let` dá ReferenceError (červená zóna), pri `var` vráti `undefined`.
  4. Tabuľka `var`/`let`/`const` (P05 s. 7).
- **Scéna B · Batoh:**
  1. `vytvorPozdrav()` sa vykoná a vznikne bublina s `meno`.
  2. Vráti vnútornú funkciu a vonkajšia bublina by mala zmiznúť…
  3. …ale zostane pripnutá k **batohu** vnútornej funkcie.
  4. `pozdrav()` neskôr vytiahne `meno` z batohu.
  5. `vytvorPocitadlo()` dvakrát: **dva nezávislé batohy** (rôzne `count`). Je to súkromný stav (P05 s. 14).
- **Bonus:** `for (var i…) setTimeout` vypíše 3, 3, 3, s `let` 0, 1, 2. Most k 4.3.

#### 4.3 Event loop

- **Zdroj:** P07 s. 2–6 (otázka, Code 1–3, diagram event loopu), P04 s. 9 (engine vs runtime), s. 10–12 (živá ukážka zamrznutého vlákna), P09 s. 2–5 (Web Workers).
- **Zákazka:** úvodná otázka z prednášky: *„Ako je možné, že jeden barista (jedno vlákno) zvláda klikania, časovače aj sieť a nezamrzne?“*
- **Metafora:** kuchyňa kaviarne, pozri [§5](#5-príbeh-kaviareň-bajt).
- **Scéna A · Code 1 → 2 → 3** (`LaneBoard`: Call Stack, Web APIs s krúžkom časovača, Microtask Queue „VIP“, Task Queue, Console). Vľavo kód so zvýrazneným riadkom. Výber úryvku cez `Tabs`.
  - **Predpoveď pred spustením:** „Zoraď výpisy“ (čipy A, B, C, D preusporiadané cez `createReorder`) a potom „Skontroluj“.
  - Kroky (Code 2): `console.log("A")` na stack a do konzoly → `setTimeout` odíde do Web APIs (krúžok 0 ms) a potom do Task Queue → `Promise.resolve().then` do Microtask → `console.log("D")` → stack je prázdny → **vedúci smeny** pozrie najprv VIP rad, C → potom rad lístkov, B.
  - Code 3: `queueMicrotask` počas vybavovania microtasku sa zaradí **ešte pred** taskom, čiže 1, 6, 3, 4, 5, 2.
  - Rozprávanie: „Event loop nevykonáva kód, iba plánuje“ (P07 s. 5).
- **Scéna B · Zamrznuté vlákno** (skutočné, nie simulácia): točiaci sa spinner (rAF), tlačidlo s počítadlom klikov a `FpsMeter`.
  1. „Zablokuj na 3 s“ (busy loop): spinner zamrzne, kliky sa hromadia a **vybavia sa až potom** (vidno rad taskov).
  2. „Rozdeľ na kúsky“ (`setTimeout` alebo `scheduler.yield`): zostane plynulé.
  3. „Web Worker“: výpočet beží v inom vlákne, hlavné vlákno je voľné (P09).
- **Scéna C · Engine vs runtime** (P04 s. 9): diagram, čo patrí V8 (stack, heap) a čo prehliadaču (Web APIs, event loop, renderovanie).
- **Overenie:** test spustí Code 1–3 v Node `vm` a porovná poradie výpisov s posledným krokom trace.

#### 4.4 Callback → Promise → async/await

- **Zdroj:** P07 s. 7–13 (callbacky, Promise, tri stavy, prehľad asynchrónneho JS, `queueMicrotask`), P08 s. 13 (async/await).
- **Zákazka:** *„Objednávka cez web: over sklad, potom zaplať, potom priprav. A čo ak dôjde mlieko?“*
- **Metafora:** bloček s číslom objednávky. Príbeh mamy a upratovania z prednášky spomenieme v poznámke.
- **Scéna A · Callback hell:** `overSklad(() => zaplat(() => priprav(() => …)))`. Odsadenie rastie ako schody doprava a ošetrenie chýb sa opakuje na každom schode.
- **Scéna B · Bloček** (`PromiseCard`, interaktívne):
  - Stav `pending` (spinner). Tlačidlá **Splň („cappuccino“)** / **Zamietni („došlo mlieko“)**.
  - Po vyrovnaní sa tlačidlá zamknú. Ďalší klik vypíše toast „stav sa už nemení“ (P07 s. 11).
  - Pripojené `.then` (zelená trubka), `.catch` (červená) a `.finally` sa rozsvietia podľa stavu.
- **Scéna C · Reťaz:** `.then(a => b).then(b => c)` ako potrubie s hodnotami ako žetónmi. `throw` v strede: žetón sčervenie a **preskočí** ďalšie `then` až do `.catch`.
- **Scéna D · async/await:** rovnaká reťaz prepísaná. Kód vedľa seba s prepojenými riadkami (hover). Pri `await` funkcia „vystúpi“ zo stacku a vráti sa cez microtask (malý `LaneBoard`, odkaz na 4.3).
- **Scéna E · `Promise.all` / `race`:** tri objednávky paralelne s `Progress` pruhmi. `all` čaká na najpomalšiu, jedno zamietnutie zamietne všetko. `race` berie prvú.
- **Tabuľka:** `queueMicrotask` vs Promise (P07 s. 13).

#### 4.5 Fetch, AJAX a Axios

- **Zdroj:** P08 s. 2–6 (história a porovnanie AJAX/jQuery/Fetch/Axios), s. 13–17 (fetch a async/await, dve fázy, JSON vs XML).
- **Zákazka:** *„Menu sa má načítať zo servera, aby ho barista mohol meniť bez programátora.“*
- **Scéna A · Cesta požiadavky** (`NetworkWire`, `Waterfall`, `JsonViewer`). Vľavo kód `fetchData()` zo slajdu.
  1. Zavolá sa `fetchData()`.
  2. `fetch(url)`: paket `GET /api/menu.json` (hlavičky) letí na server. Promise je `pending`. **Počítadlo klikov v UI stále funguje** (asynchrónnosť).
  3. Prídu **hlavičky** `HTTP/1.1 200 OK` a `Content-Type: application/json`. Prvý `await` končí a vznikne karta `Response` (`status 200`, `ok true`, `body: ReadableStream` 🔒 nečítané). Fáza 1 podľa slajdu.
  4. `response.json()`: kúsky tela 1–4 prúdia (progress). Fáza 2.
  5. JSON sa sparsuje na JS objekt (`JsonViewer`).
  6. Menu sa vykreslí do stránky kaviarne (odkaz na DOM).
  - **Prepínače chýb:** „Server vráti 404“ (**fetch sa nezamietne!**, `response.ok === false`, nutná kontrola) a „Bez internetu“ (TypeError, zvýrazní sa `catch`).
  - **Ovládanie:** `Slider` latencie (0–3 000 ms) a predvoľba „Pomalé 3G“.
  - **Reálny režim:** skutočný `fetch('/api/menu.json')` (statický súbor) s návodom „otvor DevTools → Network“. Kroky bežia v deterministickej simulácii.
- **Scéna B · Synchrónne vs asynchrónne** (dve časové osi vedľa seba): synchrónny XHR (`open(…, false)`), počas čakania je UI zamrznuté a kliky nereagujú (označené „simulácia“, synchrónny XHR je zastaraný). Pri asynchrónnom volaní UI pruh beží ďalej.
- **Scéna C · Evolúcia** (`Tabs` s rovnakou požiadavkou):
  - **XHR:** stavy `readyState` 0 → 4 ako progres, `onreadystatechange`.
  - **jQuery `$.ajax`:** callbacky `beforeSend`, `success`, `error`, `complete` (P08 s. 5).
  - **fetch:** Promise.
  - **Axios:** automatický JSON, **zamietne pri 4xx a 5xx** (rozdiel oproti fetch) a **interceptory** ako brána, cez ktorú prejde request.
  - Porovnávacia `Table` (P08 s. 6).
- **Scéna D · JSON vs XML:** rovnaké dáta (vizitka z P08 s. 17) vedľa seba s počtom bajtov. Hover nad kľúčom JSON zvýrazní XML prvok. `JSON.parse` a `JSON.stringify` tam a späť a prečo nie `eval` (P08 s. 17).
- **Falošné API:** `public/api/menu.json`, `public/api/menu.xml`, `public/api/objednavka.json`. 404 je skutočný request na neexistujúci súbor.

#### 4.6 Cookies, localStorage, sessionStorage

- **Zdroj:** P09 s. 6–11 (offline úložiská, cookies, web storage, storage objekt, IndexedDB, OPFS).
- **Zákazka:** *„Zákazník si chce pamätať košík aj po zatvorení prehliadača.“*
- **Metafora:** pečiatková kartička / skrinka / číslo stola, pozri [§5](#5-príbeh-kaviareň-bajt).
- **Scéna A · Tri šuplíky** (`StorageInspector` so **skutočným** úložiskom webu; kľúče s prefixom `webte-demo:`, tlačidlo „Vyčistiť demo“):
  1. `localStorage.setItem('kosik', 'espresso')`: v šuplíku pribudne riadok.
  2. `getItem`, `key(0)`, `length`.
  3. `setItem('kosik', {…})` bez `JSON.stringify` uloží `"[object Object]"` (pasca, **predpoveď**).
  4. Oprava cez `JSON.stringify` a `JSON.parse`.
  5. `removeItem` a `clear`.
  6. `document.cookie = "vernost=3; max-age=10"`: cookie s **odpočtom** expirácie, po 10 s zmizne (skutočné).
  7. Kvóta: merače cookie 4 KB vs storage ~5 MB. Pokus o 5 KB cookie: prehliadač ju zahodí.
- **Scéna B · Kto cestuje na server** (`NetworkWire`): každý request nesie **prílohu cookie**, localStorage nikdy necestuje. Server je simulovaný („echo“), lebo web je statický.
- **Scéna C · Taby:** tlačidlo „Otvor v novom tabe“. `sessionStorage` je pre každý tab vlastné, `localStorage` zdieľané a v druhom tabe príde udalosť `storage` ako toast (skutočné).
- **Prakticky:** košík kaviarne prežije F5 (tlačidlo „Obnov stránku“).
- **Ďalšie úložiská:** karta IndexedDB a OPFS (dve vety, P09 s. 10–11) a odkaz na rozsah C.
- **Atribúty cookies:** `path`, `domain`, `secure`, `SameSite` a `HttpOnly` (vysvetlenie, prečo `HttpOnly` cez JS nenastavíš).

---

### 05 · Grafika

#### 5.1 SVG vs Canvas

- **Zdroj:** P11 s. 15–19 (retained vs immediate mode, použitie, SVG v DOM).
- **Zákazka:** *„Chcem graf predaja káv a ilustráciu latte art.“*
- **Metafora:** magnetická tabuľa vs kriedová tabuľa.
- **Scéna** (rozdelená plocha, vľavo kód pre obe):
  1. Nakresli kruh v SVG aj na canvase. Vyzerajú rovnako.
  2. „Posuň kruh“: SVG zmení `setAttribute('cx')` (v `DomTree` sa zmení atribút), canvas musí `clearRect` a nakresliť všetko znova (záblesk „zmazania“).
  3. Klik na kruh: v SVG stačí poslucháč na `<circle>`, na canvase treba matematiku (vzorec vzdialenosti, P11 s. 19).
  4. Pohľad do DOM: SVG je veľa uzlov, canvas jeden `<canvas>` („čierna skrinka“).
  5. Zoom ×4: SVG ostré, canvas pixelovaný (vektor vs raster, odkaz na P01 s. 21).
  6. 10 000 bodov: canvas plynulý, SVG ťažké (`FpsMeter`).
- **Súhrn:** tabuľka Retained vs Immediate a kedy čo (P11 s. 17).

#### 5.2 Kreslíme na canvas

- **Zdroj:** P11 s. 20–23 (Canvas API, prvé kreslenie, gradienty, obdĺžniky, text, transformácie).
- **Zákazka:** *„Nakresli logo kaviarne: šálku a nad ňou paru.“*
- **Scéna** (canvas scenár, `CanvasStage` s **mriežkou súradníc**: 0,0 vľavo hore a **os y smeruje dole**, šípky os):
  1. `getContext('2d')`.
  2. `beginPath()`, `moveTo(125, 100)`: pero sa presunie (bod).
  3. `lineTo(150, 60)`, `lineTo(175, 100)`: **„duch“ cesty** (prerušovane), na plátne zatiaľ nič.
  4. `stroke()`: až teraz sa čiara nakreslí (pointa: cesta je plán, `stroke` alebo `fill` ho vykoná).
  5. `fill()`: výplň.
  6. `arc(150, 100, 25, 0, Math.PI, false)`: **uhlomer** ukáže začiatok a koniec v radiánoch s popiskami π. Prepínač `anticlockwise`.
  7. `closePath()`.
- **Scéna B · Gradienty:** `createLinearGradient(x0, y0, x1, y1)` s **ťahateľnými úchytmi** na plátne (pre klávesnicu sú záložné `Slider`y) a zoznamom `addColorStop`. Radiálny gradient má dve kružnice s úchytmi.
- **Scéna C · Text a transformácie:** `fillText` a vodiace čiary `textAlign` a `textBaseline` (ako na obrázku zo špecifikácie). Pri `translate`, `rotate` a `scale` sa **hýbe celá mriežka súradníc** (pointa: transformácia mení súradnicový systém, nie tvar).
- **Vyskúšaj:** posuvné čísla priamo v kóde a okamžité prekreslenie.

---

### 7.2 Definícia „hotovej“ lekcie (Definition of Done)

- [ ] Frontmatter prejde schémou, má `lecture` a `slides` odkaz.
- [ ] Zákazka (príbeh) na začiatku a „Hotovo“ na konci.
- [ ] Každý krok má `say` (1–3 vety) a scéna má 4–9 krokov.
- [ ] CSS lekcia: **parita Tailwind** (každý krok má `tw`) a fungujúce prepínanie tabov.
- [ ] Obojsmerné prepojenie kód ↔ náhľad.
- [ ] Aspoň jedna **predpoveď** a záverečný kvíz (3–5 otázok).
- [ ] Zhrnutie (3–5 bodov) a ťahák.
- [ ] Trace scenáre majú `verify` a test prechádza.
- [ ] Klávesnica (← → medzera R T), mobil, tmavý režim a `prefers-reduced-motion`.
- [ ] axe bez chýb, žiadne chyby v konzole pri prekrokovaní všetkých krokov.
- [ ] `npm run content:check` je zelený.

---

## 8. AI skill pre agentov

### 8.1 Čo a prečo

Študenti používajú AI asistentov (Claude, ChatGPT, Copilot). Skill im dá **mapu webu, spôsob vysvetľovania a hranice**. Asistent potom nevysvetľuje vlastnými slovami bez kontextu, ale nasmeruje študenta na konkrétnu lekciu a krok, kde to uvidí.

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
2. Vysvetli jadro jednou metaforou z Kaviarne Bajt (references/<kapitola>.md).
3. Pošli odkaz na lekciu a krok: <BASE_URL>/css/box-model/#krok-a-3.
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
| Unit | Vitest | `scan.ts` na fixtures (nový súbor sa objaví, neplatný frontmatter vráti chybu s cestou), `cssScenario` (kumulácia, mapovanie riadkov na kroky), `specificity.ts`, `nth.ts`, slugy a poradie |
| **Overenie trace** | Vitest a Node `vm` | Každý `traceScenario` s `verify` sa naozaj spustí a poradie výpisov sa musí zhodovať s `console` v poslednom kroku (event loop, Promise, kópie) |
| Komponenty | Vitest, Testing Library, jsdom | `StepPlayer` (klávesy, hash, autoplay, krajné kroky), `CodePanel` (klik na riadok → krok), `Predict`, `Quiz` |
| **Agent test** (UI SDK) | Vitest | Pre každý interaktívny celok: `agent.snapshot()` má mená všetkých ovládačov a `agent.act` vie `next`, `goTo` a prepnúť tab |
| E2E | Playwright | Pre **každú lekciu zo stromu obsahu**: stránka sa načíta, prekrokujú sa všetky kroky, nesmie byť chyba v konzole, iframe sa vykreslí, mobilný viewport. Snímky obrazovky ako vizuálna regresia (voliteľne). |
| Prístupnosť | `@axe-core/playwright` | Každá lekcia bez porušení |
| Obsah | `scripts/check-content.mjs` | `say` pri každom kroku, parita Tailwind, platné `lecture`, 4–9 krokov, existencia `verify` pri trace |
| Typy a lint | `tsc -b`, ESLint | Pozor: pri `"files": []` treba `tsc -b` (poznámka zo skillu UI SDK) |

CI (GitHub Actions): `lint → typecheck → unit → build → e2e (na out/) → deploy`.

---

## 10. Nasadenie

- `next build` vytvorí `out/` (čisté statické súbory).
- **GitHub Pages** (predvolené): workflow s `NEXT_PUBLIC_BASE_PATH=/webte-resources`. Cesty v iframe (`/vendor/tailwind-browser.js`, `/api/*`) musia rešpektovať `basePath` cez helper `asset()`.
- Alternatívy bez zmeny kódu: Vercel (static), Netlify, alebo **školský server** (stačí skopírovať `out/`).
- `trailingSlash: true` kvôli hostingom, ktoré servírujú `index.html` z priečinkov.

---

## 11. Fázy implementácie

Každá fáza končí funkčným stavom. Fázy 2–6 sa dajú čiastočne paralelizovať.

### F0 · Základ a spike (overenie rizík)

- [x] Skilly `shadcn` a `ui-sdk` sú už nainštalované v `~/.agents/skills/` (overené 2026-12-21).
- [ ] `npx shadcn@latest init --preset beEgoEQi --base ui-sdk --template next` v koreni repozitára.
- [ ] `output: 'export'` a overenie, že `next build` prejde.
- [ ] **Spike MDX:** `@next/mdx` s frontmatter pluginmi zapísanými ako reťazce (Turbopack), dynamický import `@/content/${…}.mdx` a `generateStaticParams`.
- [ ] **Spike „nový súbor“:** v dev režime pridať `content/99-test/01-x.mdx` a overiť, či sa objaví v navigácii a na URL po refreshi, prípadne aj bez neho. Ak nie, nasadiť zálohu (generovaný index a watcher).
- [ ] **Spike iframe:** `srcdoc` a `@tailwindcss/browser` zo `public/vendor` funguje offline a s `basePath`.
- [ ] **Spike Shiki** na klientovi (veľkosť balíka, lenivé načítanie).
- **Hotovo, keď:** prázdna lekcia z `content/` sa zobrazí v statickom builde a dev režim zachytí nový súbor.

### F1 · Engine a shell a vertikálny prierez *Tabuľka*

- [ ] `lib/content/*` (scan, zod schéma) a `AppSidebar` generovaný zo stromu, `Breadcrumb`, `LessonPager`, ⌘K `Command`, téma.
- [ ] `StepPlayer` primitive (UI SDK) s klávesmi, hashom a autoplayom.
- [ ] `CodePanel` (taby, zvýraznenie riadkov, klik na riadok, kopírovanie).
- [ ] `Sandbox` a `runtime.ts` (render, patch-css, set-classes, highlight, query, measure).
- [ ] `Narration`, `Story`, `Predict`, `Quiz` a MDX mapovanie.
- [ ] `cssScenario` builder.
- [ ] **Lekcia 2.7 Tabuľka** úplne (vrátane Tailwind tabu a NthRuler) ako referenčná lekcia.
- [ ] Testy: scan, cssScenario, StepPlayer, agent test, E2E pre 2.7.
- **Hotovo, keď:** 2.7 je lepšia ako `tabulka.html` na desktope aj mobile a `npm run new` vytvorí ďalšiu lekciu, ktorá sa hneď zobrazí.

### F2 · Kapitola CSS

- [ ] Vizualizéry `BoxOverlay`, `SelectorLens`, `SpecificityBoard`, `AxisOverlay`, posuvné čísla, `PropertyControls` a checkboxy pravidiel.
- [ ] Lekcie 2.1–2.6, 2.8–2.10.

### F3 · Kapitola HTML a úvod

- [ ] Drag and drop stavebnica (`createTransfer`, `createReorder`) s validáciou.
- [ ] Atlas tagov (dáta a karty).
- [ ] `NetworkWire` a `WaterfallView` (zdieľané s F5).
- [ ] Lekcie 0.1, 1.1–1.3.

### F4 · Kapitola Prehliadač a DOM

- [ ] `domScenario` (krok N od nuly), `DomTree` (Tree aj graf), `LayerStack` a `MutationObserver` most.
- [ ] Lekcie 3.1–3.7.

### F5 · Kapitola JavaScript a 3.8

- [ ] `traceScenario` s `verify`, `MemoryDiagram`, `LaneBoard`, `PromiseCard`, `JsonViewer`, `StorageInspector`, `FpsMeter` a falošné API v `public/api/`.
- [ ] Lekcie 3.8, 4.1–4.6.

### F6 · Grafika

- [ ] `canvasScenario` a `CanvasStage` (mriežka, pero, duch cesty, uhlomer, úchyty).
- [ ] Lekcie 5.1, 5.2.

### F7 · AI a obsahové nástroje

- [ ] `scripts/build-skill.mjs`, `build-llms.mjs` a `SKILL.md`.
- [ ] `lib/agent.ts` (WebMCP) a stránka „Pre AI asistentov“.
- [ ] `AGENTS.md` (ako pridať lekciu: pravidlá súborov, scenáre, Definition of Done).

### F8 · Doladenie a nasadenie

- [ ] Domovská stránka (mapa kapitol, „pokračuj“, evolúcia webu kaviarne), glosár, progres.
- [ ] Prístupnosť (axe), výkon (Lighthouse), mobil a tmavý režim.
- [ ] CI a deploy na GitHub Pages.

---

## 12. Riziká a otvorené body

| Riziko | Dopad | Opatrenie |
|---|---|---|
| Turbopack nezachytí nový MDX bez reštartu | Dev zážitok „pridám súbor a je tam“ | Spike F0, záloha cez generovaný index a watcher (§3.2 B) |
| `@next/mdx` a pluginy v Turbopacku (musia byť reťazce) | Build | Spike F0, prípadne `export const meta` v MDX namiesto frontmatteru |
| UI SDK je mladá knižnica | Chyby v komponentoch | Postup zo skillu: obísť chybu, dokončiť úlohu a ponúknuť nahlásenie (nikdy bez súhlasu) |
| Veľkosť `@tailwindcss/browser` | Výkon | Načítať až po otvorení Tailwind tabu, cache |
| Simulácie (event loop, sync XHR, pamäť) zavádzajú | Dôvera | `Badge` „simulácia“ a overovacie testy trace |
| `performance.memory` je neštandardné | Lekcia 3.8 | Vlastná inštrumentácia, poctivo označená |
| Autorské práva k slajdom | Právne a etické | Parafrázovať, odkazovať, kresliť vlastné vizuály |
| Rozsah (30 lekcií) | Čas | Vertikálny prierez najprv. Každá kapitola je samostatne nasaditeľná. |
| **Rozsah C neskôr** (Sass, Bootstrap, TS, MPA/SPA, bundlery, …) | | Architektúra to unesie: nová kapitola je nový priečinok. Kapitola 06 „Moderný frontend“ môže použiť ten istý engine (napr. stroj času SPA vs MPA, waterfall bundlovania). |

---

## 13. Rozhodnutia na kontrolu

Tieto voľby som urobil sám a nie sú výslovne zo zadania. Skontroluj ich pri čítaní:

1. **Príbeh Kaviarne Bajt** a postavy Pán Bajt, Ema a Barista. Tabuľka v 2.7 používa položky kaviarne namiesto pôvodných produktov, štruktúra zostáva rovnaká.
2. **Rozsah B** presne takto: 30 lekcií, a do rozsahu som pridal 3.1 (render a accessibility tree, ARIA) a 3.4 (rodokmeň rozhraní).
3. **MDX a `.steps.ts`** ako formát obsahu, **iframe** ako náhľad a **trace s overovacím testom** pre asynchrónne veci.
4. **Mono font Fira Code** (preset má iba Inter).
5. **Farby konceptov** (HTML oranžová, CSS modrá, JS žltá, DOM zelená) a **farby box modelu ako v DevTools**.
6. **Nasadenie na GitHub Pages** ako predvolené (funguje aj školský server).
7. **Skill `webte-tutor`** generovaný z obsahu, distribúcia cez `npx skills add` (predpokladá **verejný GitHub repozitár**).
8. **WebMCP ovládanie lekcií** cez UI SDK bridge iba s navigačnými akciami.
9. Navigačný sidebar je v lekcii **predvolene zbalený**, aby kód mohol byť vždy vľavo.
10. **Simulované** sú: synchrónny XHR, merač pamäte a server „echo“ pre cookies. Všetko ostatné je skutočný prehliadač.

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

<Story who="bajt">
  Kartičky s kávou sú nalepené na sebe. Chcem medzi nimi vzduch!
</Story>

Každý prvok na stránke je krabica. Poďme ju rozbaliť vrstvu po vrstve.

<Scene id="a" title="Vrstvy krabice" scenario={boxModel} tabs={["css", "tailwind", "html"]} />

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
  html: `<div class="karta">Espresso</div>\n<div class="karta">Cappuccino</div>`,
  overlay: "box-model",
  steps: [
    {
      id: "obsah", title: "Len obsah", who: "ema",
      css: `.karta { width: 200px; background: #dbeafe; }`,   // iframe je izolovaný: tokeny aplikácie (var(--…)) v ňom neexistujú
      tw: { ".karta": "w-[200px] bg-sky-100" },
      say: "Toto je čistý obsah: 200 px široký.",
    },
    {
      id: "padding", title: "Padding",
      css: `.karta { padding: 20px; }`,
      tw: { ".karta": "p-5" },
      say: "Padding je bublinková fólia – krabica narástla na **240 px**.",
      math: "200 + 20 + 20 = 240",
    },
    {
      id: "kolaps", title: "Kolaps marginov",
      css: `.karta { margin: 16px 0; }`,
      tw: { ".karta": "my-4" },
      say: "Medzera medzi kartami je 16 px, nie 32 – zvislé marginy sa zlúčili.",
      predict: { question: "Aká bude medzera medzi kartami?", options: ["16 px", "32 px", "0 px"], answer: 0 },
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
- Pôvodná poznámka a obrázky zo slajdov: Obsidian `notes/webte/webte materialy.md`.
- Dokumentácia: shadcn (`npx shadcn@latest docs <komponent>`), UI SDK (`node_modules/@ui-sdk/react/docs/llms.txt`), Next.js (MDX a static export), MDN.
