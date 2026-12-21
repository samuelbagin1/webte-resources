# Postup pri tvorbe UI

Tu nájdeš, kedy použiť ktorý UI skill a ktorý prompt z aiforui.dev a v akom poradí postupovať pri novom vizuálnom prvku.

Cieľ: rozhodnutia o vzhľade a pohybe majú mať podklad (prieskum a presné hodnoty), nie odhad. Platí pre AI agenta aj pre človeka, ktorý s ním pracuje.

## Inštalácia skillov

```bash
npx skills@latest add emilkowalski/skills
```

## Skilly a kedy ich použiť

| Skill | Kedy | Kde v projekte |
|---|---|---|
| `/ui-research` | pred stavbou nového vizualizéra alebo interakcie. Zistí, ako to riešia najlepšie produkty a knižnice, a vráti jedno odporúčanie s presnými hodnotami (stavy, klávesnica, pohyb, texty). | `StepPlayer` a časová os, prepojenie kód a náhľad, `BoxOverlay`, `DomTree`, `LaneBoard`, stavebnica s drag and drop, posuvné čísla |
| `/pick-ui-library` | keď treba knižnicu na úlohu, ktorú **nepokrýva shadcn ani UI SDK**. Najprv vždy `npx shadcn@latest search` a dokumentácia UI SDK. | výsledok sa zapisuje ako ADR, pozri [0006](rozhodnutia/0006-kniznice-ui.md) |
| `/animation-vocabulary` | keď treba pohybový efekt presne pomenovať v zadaní, prompte alebo dokumentácii | názvy efektov v dokumentácii vizualizérov: bliknutie zhôd selektora, presun karty medzi pruhmi, rast stromu, paket na drôte |
| `/animate` | pri **každej** novej animácii: či animovať vôbec, účel, nástroj (CSS alebo `motion`), vlastnosti, krivka a trvanie, prerušenie, odchod | všetky pohyby. Animuje sa iba zmena, trvania sú tokeny z [dizajn systému](dizajn.md). |
| `/apple-design` | gestá, pružiny, ťahanie, prerušiteľné prechody, `prefers-reduced-motion` | stavebnica, úchyty gradientu, `Resizable` panely, ťahanie časovej osi a posuvných čísel |
| `/emil-design-eng` | doladenie hotového komponentu: stavy stlačenia a hoveru, oneskorenie tooltipov, pôvod popoveru, transition vs keyframes. Výstup je tabuľka Pred / Po / Prečo. | ovládanie krokov, body na časovej osi, `CodePanel`, `ChangeLog`. Záverečný prechod v každej fáze. |

## Poradie pri novom vizuálnom prvku

1. Prompt *Make it verifiable*: dohodnúť, ako sa overí, že prvok funguje (test, snímka, agent test).
2. `/ui-research`: jedno odporúčanie s presnými hodnotami.
3. `/pick-ui-library`, iba ak shadcn a UI SDK nestačia.
4. Implementácia podľa zásad Single Responsibility Principle z [PLAN.md, §6.14](../PLAN.md).
5. `/animation-vocabulary` pomenuje efekt, `/animate` ho postaví, pri gestách a pružinách s `/apple-design`.
6. `/emil-design-eng` doladí detaily.
7. Prompt *Could this be simpler?*

## Prompty z aiforui.dev

Zoznam je na [aiforui.dev/prompts](https://aiforui.dev/prompts). Text promptu si skopíruj priamo zo stránky, kde sú uvedení aj autori jednotlivých promptov. Tu je iba to, kedy ktorý v projekte použiť.

| Skupina | Prompt | Kedy v tomto projekte |
|---|---|---|
| Doladenie | Polish pass | koniec každej fázy na lekciách danej kapitoly: viac šírok, dotyk, pomalé 3G, snímky pred a po |
| | Fix layout shift | načítanie iframe, Shiki a Tailwindu nesmie posúvať stránku. Panel „Čo sa zmenilo“ s rôznym počtom riadkov nesmie posúvať ovládanie krokov (rezervovaná výška). |
| | Size skeletons to the real UI | `Skeleton` pre lenivo načítaný kód, náhľad a vizualizéry |
| | Keyboard only | ovládanie krokov, `CodePanel`, posuvné čísla, stavebnica, napokon celý web |
| Uberanie | Cut the extra words | texty `explain`, popisky a úvodné vety lekcií (vecný jazyk) |
| | Remove the slop | review každej lekcie: preč všetko, čo nepomáha vidieť efekt kódu |
| | Rebuild on a scale | iba škála medzier a typografie. Limit 5 farieb tu **neplatí**, lebo farby konceptov, zmien a box modelu nesú význam. |
| Stav a architektúra | Implicit state machines | `StepPlayer` (hrá, pauza, koniec), sandbox (načítava, pripravený, chyba), `Predict` (otázka, odpoveď, odhalenie) |
| | Learn from last week's bugs | na konci každej fázy, výstup ako ADR |
| Výkon | The missing 10x | sandbox: „krok N = znova od nuly“ pri DOM a canvas scenároch, `patch-css` vs `render` |
| | A smaller first load | záverečné ladenie výkonu (cieľ Lighthouse ≥ 95): veľkosť JS a LCP pred a po |
| | Faster web fonts | Inter a Fira Code: podmnožina znakov musí obsahovať **slovenskú diakritiku** (latin-ext: ľ, š, č, ť, ž, ô, ä, ĺ, ŕ) |
| Kontrola práce | Make it verifiable | pred každou úlohou z implementačného plánu |
| | Hand off the plan | keď sa úloha odovzdá inému agentovi, napr. písanie lekcií podľa `docs/obsah.md` |
| | Everything that's broken | koniec fázy, pred jej commitom |
| | Could this be simpler? | po každej väčšej zmene, spolu so zásadami SRP |
| | A little delusional | príležitostne pri výkone a veľkosti kódu. Výsledok vždy over testami. |

Voliteľne je k dispozícii aj reťaz z [aiforui.dev/polish](https://aiforui.dev/polish): `/break-ui`, `/fix-layout-shift`, `/mobile-native`, `/review-animations`, `/emil-design-eng`.

## Súvisiace

- [PLAN.md, §6.16 Postup pri tvorbe UI](../PLAN.md)
- [Dizajn systém](dizajn.md)
- [ADR 0006: knižnice nad rámec shadcn a UI SDK](rozhodnutia/0006-kniznice-ui.md)
- [Rozhodnutia (ADR)](rozhodnutia/README.md)
