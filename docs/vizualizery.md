# Vizualizéry

Tu nájdeš zoznam vizualizérov v `components/learn/`: čo každý ukazuje, aké props dostáva, kde je v kóde a ktoré lekcie ho používajú. Živé ukážky všetkých stavov sú na stránke `/katalog` (v `npm run dev` na `http://localhost:3000/katalog/`).

## Čo tu nájdeš

- [Zásady](#zásady)
- [Ako pridať vizualizér](#ako-pridať-vizualizér)
- [Vizualizéry](#vizualizéry-1)
- [Použitie v lekciách](#použitie-v-lekciách) (generované)
- [Súvisiace](#súvisiace)

## Zásady

- Vizualizér je „hlúpy“: dostane stav v props a vráti obraz. Nepozná sandbox ani `lib/sandbox`; hranicu stráži ESLint (`eslint.config.mjs`).
- Zloženie z vizualizérov, sandboxu a krokov robí `Scene` (spolu s hookmi `use-*`).
- Vizualizér sa dá preto ukázať v `/katalog` s dátami z `tests/fixtures/visualizers/` a testovať bez iframe.

## Ako pridať vizualizér

1. Komponent patrí do `components/learn/` (vlastný priečinok, ak má viac súborov) s TSDoc pri exportoch.
2. Fixtures s typovanými dátami pridaj do `tests/fixtures/visualizers/` a sekciu do `app/katalog/sections.tsx`.
3. Pridaj sekciu nižšie a názov do `VISUALIZERS` v `scripts/docs/usage-doc.mjs`, aby sa zobrazilo použitie v lekciách.
4. Spusti `npm run docs`.

## Vizualizéry

### ChangeLog

Panel „Čo sa zmenilo“: riadky `selektor vlastnosť pred → po`, „+N ďalšie“, prázdny stav a výpočet.

- Props: `rows` (`ChangeRow[]` z `toChangeRows`), `more`, `isEmpty`, `math`, `pending` (zmena sa ešte aplikuje, `aria-busy`).
- Kód: `components/learn/change-log.tsx`; zmeny počíta `lib/diff/style-diff.ts`.
- Katalóg: `/katalog#change-log`.

### NthRuler

Pás poradí 1..N so zvýraznenými zhodami a tabuľka `n → an+b`. Pri `fromEnd` sa čísluje od konca.

- Props: `formula` (`{ a, b }`), `count`, `fromEnd`, `source` (pseudotrieda tak, ako je v kóde).
- Kód: `components/learn/nth/nth-ruler.tsx`; logika v `lib/nth.ts`.
- Katalóg: `/katalog#nth-ruler`.

### NthBadges

Čísla poradia nad prvkami v náhľade, presne nad iframe. Nereaguje na myš a je skrytá pre čítače (rovnaká informácia je v `NthRuler`).

- Props: `badges` (`NthBadge[]` z `lib/nth-badges.ts`).
- Kód: `components/learn/nth/nth-badges.tsx`.

### NthPlayground

Ihrisko: vzorec `an+b` a voľba `nth-child`, `nth-of-type` alebo `nth-last-child` rozsvieti zhodné prvky v ukážke osem súrodencov. Beží bez iframe.

- Props: žiadne (je to MDX komponent `<NthPlayground />`).
- Kód: `components/learn/nth/nth-playground.tsx`.

### Explain

Vysvetlenie kroku: 1 – 2 vety s inline `**tučným**` a `` `kódom` ``. Iné značky sa nevyhodnocujú.

- Props: `text`.
- Kód: `components/learn/explain.tsx`; rozbor textu v `lib/text/inline-md.ts`.
- Katalóg: `/katalog#explain`.

### Predict

Predpoveď pred odhalením kroku: otázka s možnosťami, „Ukáž odpoveď“ vyhodnotí tip, „Preskočiť“ odhalí krok bez tipu.

- Props: `predict` (`question`, `options`, `answer`), `resolved`, `onResolve`. Otázka a možnosti vykresľujú `**tučné**` a `` `kód` ``.
- Kód: `components/learn/predict.tsx`.
- Katalóg: `/katalog#predict`.

### Quiz

Kvíz na konci lekcie: každá otázka sa overuje samostatne, po poslednej sa ukáže skóre a „Skúsiť znova“.

- Props: `id`, `questions` (`question`, `options`, `answer`, `explain`), `title`. Texty vykresľujú `**tučné**` a `` `kód` ``.
- Kód: `components/learn/quiz.tsx`.
- Katalóg: `/katalog#quiz`.

### CodePanel

Záložky kódu (HTML, CSS, Tailwind, JavaScript, HTTP). Riadky, ktoré ešte nepribudli, sú stlmené; nové a zmenené majú glyf `+` a `~`; krok môže riadok zvýrazniť.

- Props: `tabs` (`{ id, code: CodeVersions }[]`), `step`, `label`, `onLineClick`, `onLineHover`.
- Kód: `components/learn/code-panel/code-panel.tsx`; značky riadkov počíta `lib/code/line-marks.ts`.
- Katalóg: `/katalog#code-panel`.

### Cheatsheet

Karta s kódom na zapamätanie so zvýraznením a tlačidlom „Kopírovať“.

- Props: `children` (kód), `lang`, `title`.
- Kód: `components/learn/cheatsheet.tsx`.

### StepPlayer

Prehrávač krokov: klávesy, hash v URL, autoplay a ovládacia lišta. Obsah scény číta aktuálny krok cez `useStep()`.

- Props: `scene`, `steps`, `label`, `autoplayMs`, `className`, `tools`, `children`.
- Kód: `components/learn/step-player/step-player.tsx`.

### Scene

Zloží scénu lekcie: prehrávač krokov, panel kódu, náhľad v sandboxe, „Čo sa zmenilo“, vysvetlenie a predpoveď. Je to jediný vizualizér, ktorý smie poznať sandbox.

- Props: `id`, `title`, `scenario`, `tabs`.
- Kód: `components/learn/scene.tsx` a hooky `use-scene.ts`, `use-css-scene.ts`.

<!-- BEGIN:generated-usage -->
## Použitie v lekciách

Generované z `content/` príkazom `npm run docs`; neupravuj ručne.

- **Scene**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
- **StepPlayer**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
- **CodePanel**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
- **ChangeLog**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
- **Explain**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
- **Predict**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
- **NthRuler**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
- **NthBadges**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
- **NthPlayground**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
- **Quiz**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
- **Cheatsheet**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
<!-- END:generated-usage -->

## Súvisiace

- [Protokol sandboxu](sandbox-protokol.md)
- [Testovanie](testovanie.md)
- [Dizajn](dizajn.md)
- [Postup pri práci na UI](postup-ui.md)
