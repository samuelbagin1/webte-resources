# 0006 · Knižnice nad rámec shadcn a UI SDK

Dátum: 2026-12-21 · Stav: prijaté, čiastočne nahradené

> Voľby `motion` a `d3-hierarchy` neplatia: ani jedna knižnica sa nepridala. Presun kariet v `LaneBoard` robí vlastný FLIP (`components/learn/lane-board/use-flip.ts`) a `DomTree` si rozloženie počíta sám (`components/learn/dom-tree/`). Ostatné voľby platia.

## Kontext

Obmedzenie projektu: najprv shadcn a UI SDK, iná knižnica až vtedy, keď ich nepokrývajú potrebu. Plán už pomenúva `motion`, `d3-hierarchy` a `shiki`, a pre drag and drop a toasty počíta s UI SDK. PLAN.md (§6.16) navrhuje tieto voľby overiť skillom `/pick-ui-library`.

**Poznámka k overeniu:** skill `/pick-ui-library` môže spustiť iba používateľ (agent ho cez nástroj nevie vyvolať). Tento ADR preto vychádza z obmedzenia projektu a zo súčasného stavu kódu. Porovnanie s kurátorovaným zoznamom skillu treba doplniť, keď používateľ spustí `/pick-ui-library`. Ak sa výsledok líši, vznikne nové ADR a tento sa označí ako nahradený.

## Zvážené možnosti a rozhodnutie

| Úloha | Voľba | Alternatíva | Verdikt |
|---|---|---|---|
| Presun kariet medzi pruhmi (layout a shared-element animácie) | `motion` (`layoutId`) | CSS prechody; ručné FLIP | **ponechať.** CSS samo nevie animovať zmenu rodiča prvku. Ručné FLIP by sme museli písať a ladiť sami. Nainštaluje sa až pri `LaneBoard`. |
| Výpočet rozloženia DOM stromu | `d3-hierarchy` (iba výpočet súradníc, kreslí SVG) | ručný výpočet; plná `d3` | **ponechať.** Malá, bez DOM, robí iba layout. Tree z UI SDK je zoznam, nie grafový diagram. Nainštaluje sa až pri `DomTree`. |
| Zvýrazňovanie syntaxe | `shiki` (klient, lenivo) | Prism, highlight.js | **ponechať.** Už je nainštalované a overené spikom (jadro ~40 KB gzip, jazyky po ~12 KB), podporuje aj HTTP. Kód sa mení za behu, takže statické zvýraznenie nestačí. |
| Drag and drop | UI SDK `createReorder` a `createTransfer` | `dnd-kit` | **ponechať UI SDK.** Pokrýva potrebu, bez novej závislosti. Knižnicu hľadať až ak nestačí pre voľné ťahanie (napr. úchyty gradientu). |
| Toasty | UI SDK `toast()` | `sonner` | **ponechať UI SDK.** Je v pravidlách base `ui-sdk`. |

## Rozhodnutie

Ponechávame všetkých päť volieb. Nová knižnica sa pridáva len po otestovaní, že `npx shadcn@latest search` a UI SDK potrebu nepokrývajú, a s novým ADR.

## Dôsledky

- `motion` a `d3-hierarchy` ešte nie sú v `package.json`, pribudnú vo fáze, ktorá ich potrebuje.
- Formálne overenie skillom `/pick-ui-library` zostáva otvorené (pozri poznámku v Kontexte).

## Súvisiace

- [Postup pri tvorbe UI](../postup-ui.md)
- [PLAN.md, §2 Obmedzenia a §6.1 Stack](../../PLAN.md)
