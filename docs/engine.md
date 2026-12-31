# Engine lekcie

Tu nájdeš verejné API a správanie častí, z ktorých je zložená scéna: `Scene`, `StepPlayer`, `CodePanel`, panel zmien, obmedzený pohyb a klienta sandboxu.

## Čo tu nájdeš

- [Scene](#scene)
- [StepPlayer](#stepplayer)
- [Úpravy nad krokom](#úpravy-nad-krokom)
- [CodePanel](#codepanel)
- [ChangeLog](#changelog)
- [Obmedzený pohyb](#obmedzený-pohyb)
- [Klient sandboxu](#klient-sandboxu)
- [Súvisiace](#súvisiace)

## Scene

Všetky scény zdieľajú rám `SceneFrame` (`components/learn/scene-frame.tsx`): `StepPlayer` doň vkladá obsah a ovládanie krokov, ihrisko, „Tri vrstvy“ a „Tri stromy“ ho používajú bez ovládania. Panel zmien a ovládače vo výsledku nemajú vlastný box.

`components/learn/scene.tsx`. Zloží prehrávač krokov, panel kódu, náhľad v iframe, panel zmien a vysvetlenie.

| Prop | Typ | Význam |
|---|---|---|
| `id` | `string` | id scény v hashi URL |
| `title` | `string` | prístupný názov scény a náhľadu |
| `scenario` | `CssScenario` | výsledok `cssScenario` ([obsah.md](obsah.md#css-scéna-v-stepsts)) |
| `tabs` | `("css" \| "tailwind" \| "html")[]` | záložky; predvolene `css`, `tailwind` (ak má scenár `tw`), `html` |
| `columns` | `boolean` | namiesto záložiek dva stĺpce kódu, pozri [Dva stĺpce kódu](#dva-stĺpce-kódu) |

Výsledok obsahuje náhľad, ovládače a vizualizér prekrytia. Panel zmien a vysvetlenie majú vlastný panel, takže ich vysoký diagram neodsunie mimo obraz.

**Nastaviteľná šírka.** So `scenario.viewport` má iframe zvolenú šírku (voľba používateľa, inak `width` kroku, inak `viewport.width`) a do panela sa zmenší celý (`preview.tsx`, `use-viewport.ts`, `viewport-controls.tsx`). Scéna pred meraním kroku počká 80 ms, kým iframe šírku prevezme.

**Prepočet zmien** (`use-resize-diff.ts`): po zmene šírky používateľom a po zobrazení náhľadu, ktorý bol pri meraní v skrytej záložke (mobil), sa rozdiel kroku zmeria znova v jednej úlohe (`from` = stav N−1).

**Široký obsah.** Ak je najmenšia šírka obsahu náhľadu (min-content, správa `size`) väčšia než panel, `Preview` dá iframe väčšiu šírku a zmenší ho cez `transform: scale()` aj s prekrytím (`use-fit-preview.ts`). V iframe ostávajú skutočné px, takže merania a zmeny sa nemenia. Najmenšia mierka je 0,6, zvyšok sa v náhľade posúva; mierka je vypísaná v rohu.

**Rozloženie** (`scene-layout.tsx`, [ADR 0028](rozhodnutia/0028-rozlozenie-ukazky.md)) používajú všetky scény. Dostane tri časti: `code`, `result` a `aside` (zmeny a vysvetlenie).

- Od 768 px je kód hore, výsledok dole (42 : 58, ťahateľný delič, pomer sa pamätá v `localStorage`) a `aside` je panel široký 18 rem vpravo na celú výšku. Výška je `clamp(40rem, 100svh - 11rem, 60rem)`; každá časť sa posúva samostatne.
- Ak je samotná scéna užšia než 48 rem (tablet s otvoreným bočným panelom), `aside` je pod výsledkom. Prepína to container query, iframe sa znova nepripája. Šírku panela drží mriežka scény, nie panel: v HTML je až za kódom a prehliadač kreslí skôr, než ho načíta, takže bez rezervovaného stĺpca by kód uskočil.
- Do 767 px sú záložky „Kód“ a „Výsledok“; `aside` je vo „Výsledku“ pod náhľadom.
- Voliteľné `tools` (DOM scéna) pridá do panela vpravo oblasť „Nástroje ukážky“ nad zmeny. Panel je potom široký 22 až 26 rem a zmeny majú najviac 45 % jeho výšky; obe časti sa posúvajú samostatne.

Priebeh kroku (`use-css-scene.ts`):

1. Cieľ kroku sa v náhľade zvýrazní na 600 ms.
2. Aplikuje sa kumulatívne CSS (`patchCss`), v záložke Tailwind kumulatívne triedy (`setClasses`).
3. Panel dostane rozdiel medzi stavom po kroku N−1 a po kroku N, sledovaný podľa `watch` kroku N. Platí to pri kroku vpred, späť, skoku aj odkaze: ak náhľad nie je v stave N−1, scéna ho doň najprv uvedie (bez merania) a až potom zacieli a aplikuje krok N.

Kým sa zmena aplikuje, panel má `aria-busy="true"` a text „Aplikuje sa zmena…“. Riadky predchádzajúceho kroku sa tak neukážu vedľa nového vysvetlenia.

Prepnutie medzi CSS a Tailwind načíta iframe znova a vykreslí rovnaký krok. Prechod myšou alebo fokus na riadku v záložke CSS zvýrazní v náhľade prvky jeho selektora, v záložkách HTML a Tailwind prvok, v ktorom sa riadok začína (`lib/scenario/html-lines.ts`). Klik na prvok v náhľade zablikne a posunie do výhľadu pravidlo, ktoré prvok vyberá. Prekrytie podľa `scenario.overlay` pridá vizualizér nad náhľad a pod neho ([Prekrytia](#prekrytia)). Krok a zmeny sa oznámia čítačom obrazovky cez `aria-live`.

### Dva stĺpce kódu

S `columns` je vľavo HTML s CSS a vpravo HTML s Tailwindom ([ADR 0047](rozhodnutia/0047-css-ukazka-v-dvoch-stlpcoch.md)). Prepínač „Pripojenie CSS“ v ľavom stĺpci má dve voľby:

- **Interný:** jeden blok, CSS je v značke `<style>`.
- **Externý:** dva bloky pod sebou, hore `styly.css`, pod ním `index.html` s `<link>`.

Bloky zloží `cssColumns` (`lib/scenario/css-columns.ts`), kreslí ich `CssColumnsView` (`components/learn/css-columns.tsx`). Krok zvýrazní riadky vo všetkých blokoch; riadky kostry dokumentu nikdy nie sú nové. Scéna je vyššia (najmenej 50 rem) a kód má 62 % výšky (`codeLayout` v `SceneLayout`); vizualizér prekrytia je vedľa náhľadu; v úzkom priestore sú bloky pod sebou a posúva sa celá časť s kódom. Náhľad beží s CSS, skratka `T` tu nie je. Bez tried `tw` je iba ľavý stĺpec. Scenár nesmie mať `frame` ani úpravy používateľa, inak build zastaví chyba.

`Playground` s `columns` má rovnaké stĺpce a ovládače (`controls`) v nich menia hodnotu aj triedu. Každá hodnota ovládača preto potrebuje `tw`; políčka, ťahateľné čísla, prepínače a počítadlá obsahu stĺpce nepodporujú. Ovládače sú nad náhľadom, vizualizér vedľa neho a kód má 48 % výšky. Pri `overlay: "nth"` je pravítko pod náhľadom a kód má tiež 48 % výšky, lebo tabuľka potrebuje celú šírku.

## Prekrytia

`components/learn/overlay/`. `Overlay` vyberie podľa `scenario.overlay` jeden modul; bez `overlay` nekreslí nič.

| `overlay` | Nad náhľadom | Pod náhľadom | Modul a hook |
|---|---|---|---|
| `nth` | `NthBadges` | `NthRuler` | `nth-overlay.tsx`, `use-nth-overlay.ts` |
| `box` | `BoxOverlay` | `BoxModel` | `box-overlay-kind.tsx`, `use-box-overlay.ts` |
| `selector` | `SelectorMarks` | `SelectorLens` | `selector-overlay-kind.tsx`, `use-selector-overlay.ts` |
| `specificity` | nič | `SpecificityBoard` | `specificity-overlay-kind.tsx`, `use-specificity-overlay.ts` |
| `flex`, `grid` | `AxisOverlay` | `AxisFacts` | `axis-overlay-kind.tsx`, `use-axis-overlay.ts` |

„Pod náhľadom“ znamená v časti výsledku za ovládačmi.

Spoločné správanie (`use-overlay-data.ts`): dáta sa merajú po každom prekreslení náhľadu a znova pri správach `size` a `scroll` z iframe, takže prekrytia ostávajú na mieste aj po posune a zmene veľkosti. Vrstva nad náhľadom je `PreviewLayer` (odsadená o 1 px okraja iframe, skrytá pre čítače).

## Úpravy nad krokom

Jeden model pre políčka, ťahateľné čísla a ovládače (`lib/edit/`, čisté funkcie):

| Časť | Robí |
|---|---|
| `edits.ts` | `Edits` = prepísané hodnoty, vypnuté pravidlá či deklarácie a stav prepínačov; `editedCss(css, edits)`. Pravidlo v `@media` má kľúč `ruleKey` |
| `override.ts` | z úprav vyrobí CSS, Tailwind triedy a sledovania pre náhľad |
| `code.ts` | kód záložky CSS s hodnotami kroku, pridanými riadkami a odkazmi na riadky |
| `lib/scenario/content.ts` | prepínače a počítadlá obsahu: atribúty, CSS a triedy |
| `controls.ts`, `numbers.ts`, `watch.ts` | hodnoty ovládačov, čísla v deklarácii, čo sledovať |

`components/learn/use-edits.ts` drží stav pre dvojicu krok a záložka. Pri zmene ktorejkoľvek sa úpravy zahodia. `use-override.ts` ich aplikuje nad hotovým krokom bez zacielenia; zmeny ráta iframe voči stavu kroku (`from` v `patch-css` a `set-classes`) v jednej úlohe, takže sa medzistav nevykreslí. Po zrušení úprav sa náhľad vráti do stavu kroku a pri prechode na iný krok sa najprv obnoví stav N−1.

`Playground` je tá istá scéna bez `StepPlayer`: jeden krok, bez zacielenia a bez `math`. So `stacked` ukáže namiesto záložiek CSS a pod ním HTML; kód má vtedy 48 % výšky.

## StepPlayer

`components/learn/step-player/step-player.tsx`.

| Prop | Typ | Predvolené | Význam |
|---|---|---|---|
| `scene` | `string` | | id scény v hashi |
| `steps` | `{ id, title }[]` | | kroky, aspoň jeden |
| `label` | `string` | | `aria-label` skupiny |
| `linesAt` | `(index) => number` | 1 | počet riadkov kódu v kroku; prehrávanie dá každému sekundu (`LINE_MS` v `lib/step/line-time.ts`) |
| `className` | `string` | | |
| `tools` | `ReactNode` | | ďalšie tlačidlá v ovládacej lište (`Scene` sem dáva nápovedu skratiek) |
| `children` | `ReactNode` | | obsah scény |

Deti čítajú stav cez `useStep()`: `scene`, `steps`, `index` (od 0), `count`, `step`, `direction`, `playing`, `api`. Mimo `StepPlayer` hook vyhodí chybu.

**Ovládanie:** tlačidlá predchádzajúci, prehrať alebo pozastaviť, ďalší a od začiatku, posuvník a body krokov s tooltipom. Bod má zásahovú plochu 24 px, viditeľný kruh 12 px. Prehrávanie sa na poslednom kroku zastaví; spustenie z posledného kroku začne od prvého.

**Klávesy:**

| Kláves | Akcia |
|---|---|
| `→` / `←` | ďalší / predchádzajúci krok (pri `dir="rtl"` opačne) |
| medzera | prehrať alebo pozastaviť; na tlačidle a odkaze patrí medzera prvku |
| `R` | od začiatku |
| `T` | v `Scene` so záložkou Tailwind prepne CSS ↔ Tailwind (z HTML na Tailwind) |
| `?` | otvorí dialóg „Klávesové skratky“; rovnako tlačidlo s ikonou klávesnice (od šírky 768 px) |

`T` a `?` obsluhuje hook `useSceneKey` s rovnakým pravidlom, ktorej scéne klávesa patrí, ako ostatné klávesy (`use-code-toggle-key.ts`, `shortcuts-help.tsx`). Dialóg uvádza aj `D` (svetlý a tmavý režim) a `Ctrl K` / `⌘ K` (vyhľadávanie).

Klávesy fungujú, keď je fokus v scéne alebo na `body`; na `body` patria naposledy použitej scéne, inak prvej na stránke. V textových poliach, pri `Ctrl`, `Meta` a `Alt` sa neberú.

**Hash:** `#krok-<scéna>-<n>`, `n` od 1. Pri načítaní a `hashchange` sa prečíta, pri zmene kroku sa zapíše cez `history.replaceState`. Neplatné číslo alebo cudzia scéna sa ignorujú.

**Posun na scénu z odkazu** (`components/shell/step-link/`): po načítaní stránky, po prechode z inej stránky a po `hashchange` sa scéna z hashu posunie tesne pod pevnú hornú lištu (bez animácie) a dostane fokus. Na scénu v záložke sa počká, kým sa pripojí. Kým používateľ neurobí nič (koliesko, dotyk, kláves, klik), poloha sa najviac 3 s obnovuje, keď sa nad scénou dokresľuje obsah. Zmena kroku neposúva, lebo `replaceState` neposiela `hashchange`. Pri obnovení stránky a návrate v histórii polohu obnovuje prehliadač.

**Lišta na úzkom displeji:** do 767 px CSS (`order`) presunie ovládanie krokov nad obsah scény, takže sa pri zmene výšky výsledku nehýbe ([ADR 0021](rozhodnutia/0021-ovladanie-krokov-nad-obsahom.md)).

**Agent:** primitive deklaruje akcie `next`, `prev`, `goTo`, `reset`, `play`, `pause` a zoznam krokov (`id`, názov) pre agenta UI SDK. Aplikácia ním posúva kroky pre nástroje WebMCP ([ai.md](ai.md)). `api.goTo` prijíma index od 0 alebo id kroku.

## CodePanel

`components/learn/code-panel/code-panel.tsx`.

| Prop | Typ | Význam |
|---|---|---|
| `tabs` | `{ id, code: CodeVersions, label?: string }[]` | `id` je `html`, `css`, `tailwind`, `js` alebo `http` |
| `label` | `string` | prístupný názov |
| `step` | `number` | aktuálny krok; predvolene zo `StepPlayer`, mimo neho stav „hotovo“ |
| `onLineClick` | `(index) => void` | klik na riadok |
| `onLineHover` | `(index \| null) => void` | prechod myšou alebo fokus |
| `onTabLineHover` | `(index \| null, tab) => void` | to isté aj s id záložky |

`CodeVersions` (`lib/code/line-marks.ts`): `lines` (finálny kód), `introducedAt[i]` (krok vzniku riadku), `changedAt[i]` (kroky úprav), `previous[i]` (staršie texty riadku, každý platí pred krokom `until`), `removedAt[i]` (krok, od ktorého riadok neplatí), `focusAt[n]` (riadky zvýraznené v kroku n). Všetky indexy sú od 0.

Panel má v každom kroku rovnaké riadky na rovnakých miestach. Text riadku je ten, ktorý platí v aktuálnom kroku (`codeAt`), takže hodnota prepísaná neskorším krokom sa neukáže skôr. Riadok, ktorý ešte nepribudol, ukazuje svoju prvú hodnotu.

| Stav riadku | Kedy | Zobrazenie |
|---|---|---|
| `dim` | riadok pribudne neskôr | stlmený |
| `new` | pribudol v tomto kroku | pozadie a `+` |
| `changed` | upravil sa v tomto kroku | pozadie a `~` |
| `removed` | prestal platiť v tomto kroku (trieda nahradená skratkou) | pozadie, prečiarknutie a `−` |
| `gone` | prestal platiť v skoršom kroku | prečiarknutý |
| `plain` | platí a nemení sa | bez značky |
| `focus` | je vo `focusAt` | ľavý okraj vo farbe jazyka, bez inej značky aj `▶` |

Stav opisuje aj skrytý text pre čítače, nie iba farba. Kód sa posunie tak, aby bol vidieť celý zvýraznený úsek kroku; ak je vyšší než panel, začne jeho prvým riadkom. Klik na riadok vo vnútri `StepPlayer` skočí na krok, v ktorom riadok pribudol. Záložka môže mať `edit` (políčka a ťahateľné čísla). Riadok s číslom nie je tlačidlo (tlačidlo v tlačidle nie je platné), na krok skáče číslo riadku alebo klik myšou. Číslo je `spinbutton`: šípky nemenia krok scény. Ťahá sa vodorovne (`touch-action: pan-y`), zvislý ťah posúva stránku. V kóde je jedna zastávka `Tab`, medzi riadkami sa chodí `↑`, `↓`, `Home` a `End`.

Zvolená záložka sa pamätá v `localStorage` pod kľúčom `webte:code-tab` a platí pre všetky panely na stránke. Ak ju panel nemá, ukáže prvú svoju. Tlačidlo „Kopírovať“ skopíruje iba riadky platné v aktuálnom kroku (`copyTextAt`): bez budúcich, odstránených a vypnutých riadkov.

Syntax sa zvýrazní, až keď je panel najviac 200 px od výhľadu (`use-near-viewport.ts`). Dovtedy sa ukazuje rovnaký text bez farieb, takže výška sa nemení.

**Sledovanie zmeny** (`use-follow-lines.ts`): po zmene kroku sa oblasť kódu posunie tak, aby bolo vidieť celý zvýraznený úsek, inak prvý súvislý úsek nových, zmenených alebo odstránených riadkov. Posúva sa iba táto oblasť, nikdy nie stránka; riadok, ktorý už vidieť, ňou nepohne.

## ChangeLog

`change-log.tsx` iba zobrazuje; riadky počíta `toChangeRows` v `lib/diff/style-diff.ts`.

Props: `rows`, `more`, `isEmpty`, `math`, `pending` (zmena sa ešte aplikuje).

Pravidlá `toChangeRows`, v poradí:

1. Farby `rgb()` a `rgba()` sa prepíšu na `#rrggbb`, resp. krátke `rgba()` a `transparent`. Pixely sa zaokrúhlia na 1 desatinné miesto. Prázdna hodnota je `—`.
2. Pri `watch` ostanú iba zmeny sledovaného selektora a vlastností, v poradí z `props`.
3. Rovnaká zmena na viacerých prvkoch je jeden riadok s počtom (`td (4×)`). Štítok hovorí, čo sa naozaj zmenilo: pri zozname selektorov (`h1, p`) iba zmenené časti, pri časti prvkov ich poradie (`.karta č. 2`), pri viac ako troch počet (`td (8 z 18)`).
4. Rozmer boxu (`box-width`, `box-height`, zobrazený ako „šírka boxu“ a „výška boxu“) sa vynechá, ak sa zhoduje s vypočítanou `width` alebo `height`. Líši sa napríklad pri `content-box`, keď sa k boxu pripočíta padding.
5. Štyri strany s rovnakou zmenou sa zlúčia (`padding`, `margin`, `border-width`, `border-style`, `border-color`).
6. Riadky s rovnakou hodnotou pred a po sa vynechajú.
7. Zobrazí sa najviac 5 riadkov, zvyšok ako „+N ďalšie“.

Pri dlhých hodnotách `data:` sa v riadku aj v jeho texte pre čítačky zobrazí skrátená hodnota s odlišnou časťou. Zdrojová hodnota ostáva plná.

Ručné `changes` kroku nahradia vypočítané a nefiltrujú sa podľa `watch`. Bez riadkov sa zobrazí „Bez viditeľnej zmeny“.

**Časová os** (`step-log.tsx`): krokované scény vkladajú panel cez `StepLog`. Zmeny predošlých krokov sú pod sebou v poradí (oblasť „Predchádzajúce zmeny“, vlastný posun na najnovší záznam) a za nimi „Čo sa zmenilo“ aktuálneho kroku s vysvetlením.

- Po návrate na skorší krok os končí pred ním.
- Scény, ktorých zmeny pozná scenár (trace, model, sieť, HTML, canvas), ich dodajú cez `entryAt`. Ostatné sa zapisujú až po zobrazení kroku, preto preskočený krok má iba názov a text „Preskočený krok“.
- Úpravy používateľa sa do osi nezapisujú. Nástroj `read_step` číta iba aktuálny krok.

## Obmedzený pohyb

Pri `prefers-reduced-motion: reduce`:

- zacielenie pred zmenou nečaká, zvýraznenie sa ukáže naraz so zmenou,
- obrys v iframe nepulzuje,
- riadky kódu neblikajú a posun na ne je okamžitý,
- odznaky poradia, vrstvy prekrytí a body krokov sú bez prechodu.

Prehrávanie krokov sa nemení, lebo ho spúšťa používateľ.

## Klient sandboxu

`createClient(createBridge({ target }))` z `lib/sandbox`. V Reacte ich drží `useSandbox({ tailwind })`, ktorý vracia `iframeRef`, `srcdoc`, `ready`, `generation` a `client`. Iframe vykreslí `<Sandbox>` so `sandbox="allow-scripts"`.

| Metóda | Výsledok |
|---|---|
| `render(html, css, tailwind, js?)` | nahradí obsah a štýl lekcie; voliteľne v čerstvom iframe vykoná dôveryhodný skript po vložení HTML a CSS |
| `patchCss(css, watch?)` | vymení štýl lekcie; s `watch` vráti zmeny, inak `[]` |
| `setClasses(map, watch?)` | nahradí atribút `class` prvkov; s `watch` vráti zmeny |
| `patchCss(css, watch, { from, attrs, fromAttrs })`, `setClasses(…)` | `watch` môže byť zoznam; `from` a `fromAttrs` určia stav, voči ktorému sa rátajú zmeny; `attrs` nastaví atribúty podľa cesty |
| `highlight(selector, tone, ms)` | zvýrazní (`target` alebo `hover`) na `ms`, `0` zruší; vráti počet zhôd |
| `query(selector)` | `{ count, paths }` |
| `measure(selector, props?)` | box metriky každej zhody vrátane `box-sizing`; s `props` aj vypočítané vlastnosti |
| `inspectRendering(selector)` | podstrom, pravidlá lekcie, štýly, metriky prvku a výška tela dokumentu pre ukážku vykresľovania |
| `utilities()` | CSS, ktoré Tailwind vygeneroval pre triedy v dokumente |
| `domRender(input)`, `domNavigate(input)`, `domCommand(input)` | prehratie DOM scény, pohyb po strome a príkaz mini konzoly, pozri [DOM scéna](#dom-scéna) |
| `on(listener)` | odber `ready`, `click`, `size`, `scroll`, `mutation`; vráti odhlásenie |

Náhľad zachováva natívne správanie ovládacích prvkov. Aktivácia odkazov a odoslanie formulára sú zrušené, aby sa dokument náhľadu nepresmeroval ani neobnovil. Kliknutie stále posiela cestu prvku do rodiča.

Požiadavka bez odpovede zlyhá po 3 s, `domRender` po 30 s. DOM scéna po 3 s ukáže hlášku s tlačidlom „Skúsiť znova“ (nový iframe), ale odpoveď, ktorá príde neskôr, ešte použije. Neplatný selektor odmietne volanie s chybou. Správy, polia a príklady sú v generovanom [protokole sandboxu](sandbox-protokol.md).

## HtmlScene a stavebnica

`HtmlScene` (`components/learn/html-scene/`) používa ten istý `StepPlayer`, `CodePanel`, `ChangeLog` a `Explain` ako `Scene`, ale bez sandboxu.

Stavebnica (`components/learn/builder/`) má vlastný primitive nad `createTransfer`: jeden zoznam na paletu, `body` a každý blok. Strom drží React a primitive hlási iba dokončený presun (`onMove`). `createTransfer` pri ukazovateli nad vnorenými zoznamami vyberie prvý prihlásený, preto ich `nested-lists.ts` po každej zmene prihlási od najhlbšieho.

## Sieťová scéna a Tri vrstvy

`NetworkScene` spája `StepPlayer`, `CodePanel`, `NetworkWire` a `WaterfallView`. Scenár určuje čas a správy každého kroku. Kód pozná interval riadkov každej správy, takže kliknutie na paket či riadok časovej osi zvýrazní správu a kliknutie na riadok kódu otvorí príslušný krok. Režim `page` pripojí náhľad zo zdrojov `page`.

`WebLayers` používa `CodePanel` s názvami súborov a iframe `WebPreview`. Každá zmena prepínača vytvorí čerstvý dokument. Náhľad pošle existujúcu udalosť `click` a rodič pomocou `query` porovná počet prvkov zadaných cez `watch.items` pred kliknutím a po ňom.

## DOM scéna

`DomScene` používa `StepPlayer` a iframe s nepriehľadným pôvodom. Každý skok vytvorí nový dokument, prehrá bloky 1 až N a porovná snímky N−1 a N.

Klient `domRender` vráti identifikátor prehratia, snímky `before` a `snapshot` a polohu navigátora. `domNavigate` číta natívnu vlastnosť podľa požiadavky s identifikátorom rovnakého prehratia. `on` doručí `mutation { renderId, tree, added }` po 50 ms bez ďalšej mutácie. `added { start, end }` je HTML detí, ktoré pribudli v prvku `keep` pred prvým pôvodným dieťaťom a za ním; ďalšie prehratie ich dostane v `restore` a vloží na tie isté miesta až po vykonaní kódu, takže živé kolekcie ich obsahujú a statické nie. „Obnoviť krok“ ich zahodí. Pri zrušení prehratia sa staré výsledky ignorujú. Technické skripty sa odstránia pred vykonaním kódu a základné písmo aj CSS lekcie sa pripoja cez `adoptedStyleSheets`. Správa `size` v DOM scéne meria výšku obsahu bez zmeny DOM. Podľa nej má náhľad najmenšiu výšku (64 až 240 px), inak vypĺňa celú časť výsledku.

HTML je na stránke od začiatku, takže nemá značky nových riadkov; kroky pridávajú iba JavaScript. Oba zdroje sú vedľa seba s ťahateľným deličom a zalomenými riadkami (`dom-code.tsx`), na mobile v záložkách, prvý je JavaScript. Pod nimi je iba náhľad. Strom DOM, vrstvy rozhraní, cesta a objekt udalosti, navigátor, výsledné hodnoty, konzola, mini konzola a ovládanie parsera sú v paneli vpravo (`dom-tools.tsx`).

Snímka nesie uzly s identitou, rodičom a poradím, hodnoty výrazov vrátane referencií, výpisy konzoly a prípadnú výnimku. Odpojené uzly dosiahnuteľné z pomenovaných hodnôt sú v zóne „Mimo stromu“. `domDiff` počíta zmeny podľa identity. Pozri [zápis scenára](obsah.md#dom-scény) a [protokol](sandbox-protokol.md).

Prototypy a udalosti sa prenášajú ako voliteľné údaje `snapshot.prototype` a `snapshot.event`. `snapshot.nodes[].listeners` nesie počet aktívnych registrácií na uzle. Interakcie bez zmien stromu používajú rovnaký odber `mutation` ako zmeny pozorované cez `MutationObserver`. `domCommand` vyžaduje identifikátor prehratia a pracuje iba v zapnutej mini konzole.

## Trace scéna

`traceScenario` (`lib/scenario/trace.ts`) skladá kroky z vopred napísaných stavov. Engine stav nečíta: porovnanie dodáva pohľad `TraceView` (`kind`, `empty`, `diff`) a komponent sa vyberá podľa `kind` v `components/learn/trace/trace-visual.tsx`. Pohľady sú `memoryView`, `scopeView`, `lanesView`, `callbacksView`, `chainView` a `reachView`; riadky panelu počítajú `lib/diff/trace-diff.ts`, `lane-diff.ts`, `callback-diff.ts`, `chain-diff.ts` a `reach-diff.ts`. Pohľad môže mať aj diagram na spodku bočného panela (`DIAGRAMS`).

- `TraceScene` a `TraceSnippets` sú serverové komponenty. Do prehliadača pošlú dáta bez funkcie `verify`.
- StepPlayer, klávesy a hash sú rovnaké ako pri ostatných scénach.
- `verify.roots` vymenuje globálne objekty (`window`), ktoré beh nahradí prázdnym objektom a zapíše do snímok.

Nový pohľad: súbor s pohľadom v `lib/scenario/`, porovnanie v `lib/diff/`, komponent v `components/learn/` a jedna položka v `VISUALS`.

## Modelová scéna

`modelScenario` (`lib/scenario/model.ts`) skladá kroky z ručne napísaných stavov, riadkov panelu a výpisov. Vizuál sa vyberá podľa `view` v `components/learn/model/views.tsx` (`fetch`, `blocking`, `echo`, `chain`). Na rozdiel od trace scény sa kód nevykonáva vo `vm`, lebo používa `fetch`, XHR alebo knižnicu.

- Celý program je viditeľný od prvého kroku; `CodeVersions.jumpAt` určuje, na ktorý krok skočí klik na riadok.
- `verify` je voliteľné. `fetchVerify` (`lib/scenario/fetch-verify.ts`) spustí zobrazený kód s náhradným `fetch`, `axios`, `$.ajax`, `XMLHttpRequest` a `document` a porovná adresu, výpisy a zoznam s posledným krokom.

## Scéna úložiska

`storageScenario` (`lib/scenario/storage.ts`) zapisuje krok ako úsek kódu. `useStorageRun` pred každým krokom zmaže záznamy s predponou `webte-demo:`, vykoná kód predchádzajúcich krokov, odfotí úložisko, vykoná kód kroku a rozdiel zapíše do panelu zmien. Preto funguje aj skok a krok späť.

- Čistenie maže iba kľúče s predponou `webte-demo:`; `clear()` sa nevolá.
- Chybu zápisu (zakázané alebo plné úložisko) scéna ukáže ako upozornenie.
- Odpočet cookie sa po návrate na krok začne odznova, lebo krok cookie vytvorí znova.

## Canvas scéna

`canvasScenario` (`lib/scenario/canvas.ts`) dostane jeden program a kroky so zoznamom riadkov. `canvasFrame(scenario, krok, hodnoty)` vykoná kód po posledný riadok kroku na prázdnom záznamovom plátne (`lib/canvas/`) a porovná ho s predošlým krokom. Výsledkom sú riadky panelu v poradí: sústava, cesta, pero, prechod, štýly a nakoniec „plátno: …“, teda v poradí, v akom ich píše kód.

- `CanvasScene` (`components/learn/canvas-scene/`): `StepPlayer`, `CodePanel`, `CanvasStage`, prepínače, `ChangeLog`, vysvetlenie a posuvníky.
- `CanvasStage` (`components/learn/canvas-stage/`): skutočné pixely (ostré podľa `devicePixelRatio`, prekreslené po zmene veľkosti) a SVG prekrytie s mriežkou, perom, nenakreslenou cestou, uhlomerom, vodiacimi čiarami textu a osou gradientu. Plátno má `role="img"` s popisom stavu.
- Úchyty sú posuvníky: šípky menia polohu po 5, so `Shift` po 1; neprepínajú krok.
- `CanvasPlayground`: scenár s jedným krokom bez prehrávača; kód sa mení spolu s posuvníkmi.

`compareScenario` (`lib/scenario/compare.ts`) je [modelová scéna](#modelová-scéna) s pohľadom `svg-canvas` a dvoma kódmi v `panes`. `CodePair` ich ukáže vedľa seba a krok zvýrazní riadky v oboch; trvanie kroku určuje dlhší z nich. `SvgCanvasStage` z každej strany vytvorí plochu a jej `<script>` nad ňou naozaj vykoná.

`PointsBenchmark` meria postupne 1 000, 5 000 a 10 000 bodov, pri každom počte 2,5 s SVG a potom 2,5 s canvas. Naraz merať nemôže, lebo obe strany kreslia v jednom vlákne. V pokoji sú v oboch plochách nehybné body. Zastaví sa tlačidlom, po skrytí karty, po odchode celej časti z obrazovky, po odchode zo stránky a pri snímke dlhšej než 1,5 s.

## Súvisiace

- [Pravidlá pre autorov lekcií](obsah.md)
- [Architektúra](architektura.md)
- [Protokol sandboxu](sandbox-protokol.md)
- [Vizualizéry](vizualizery.md)
- [ADR 0002: iframe sandbox](rozhodnutia/0002-iframe-sandbox.md)
