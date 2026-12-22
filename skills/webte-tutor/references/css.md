<!-- Generované príkazom `npm run docs` z content/ (scripts/build-skill.mjs). Neupravuj ručne. -->

# CSS

## Anatómia pravidla, pripojenie CSS a Tailwind

- Cesta: `/css/anatomia/`
- Popis: Z čoho sa skladá CSS pravidlo, kam ho zapísať a čo vytvorí trieda v Tailwinde
- Tagy: css, tailwind
- Pojmy (glosar.md): CSS pravidlo, deklarácia, Tailwind trieda

### Zhrnutie

- Pravidlo má selektor a v `{ }` deklarácie `vlastnosť: hodnota;`.
- Deklarácie oddeľuje `;`. Neplatnú deklaráciu prehliadač zahodí.
- CSS sa pripája atribútom `style`, značkou `<style>` alebo externým súborom cez `<link>` či `@import`.
- Externý súbor je jeden pre viac stránok, ale je to ďalšia požiadavka.
- Tailwind trieda sa prekladá na CSS deklarácie; jedna trieda ich môže nastaviť viac.

### Scény a kroky

#### Pravidlo po deklaráciách

1. Selektor a farba `/css/anatomia/#krok-a-1`
2. Druhá deklarácia `/css/anatomia/#krok-a-2`
3. Pravidlo pre nadpis `/css/anatomia/#krok-a-3`
4. Zarovnanie nadpisu `/css/anatomia/#krok-a-4`

#### Chybné deklarácie

1. Chýba bodkočiarka `/css/anatomia/#krok-b-1`
2. Správny zápis `/css/anatomia/#krok-b-2`
3. Neplatná hodnota `/css/anatomia/#krok-b-3`
4. Platná hodnota `/css/anatomia/#krok-b-4`

#### Triedy a vlastnosti

1. Farba textu `/css/anatomia/#krok-c-1`
2. Veľkosť textu `/css/anatomia/#krok-c-2`
3. Hrúbka písma `/css/anatomia/#krok-c-3`
4. Zarovnanie na stred `/css/anatomia/#krok-c-4`

## Selektory

- Cesta: `/css/selektory/`
- Popis: Ktoré prvky stránky vyberie selektor, ukázané v náhľade aj v strome prvkov
- Tagy: css, selektory
- Pojmy (glosar.md): kombinátor, pseudotrieda, selektor

### Zhrnutie

- `p`, `.trieda`, `#id` a `*` vyberajú podľa značky, triedy, identifikátora alebo všetko.
- Medzera vyberá potomkov na každej úrovni, `>` iba priame deti.
- `+` vyberá hneď nasledujúceho súrodenca, `~` všetkých nasledujúcich.
- `[atribút]` a `^=`, `$=`, `*=` vyberajú podľa atribútov.
- Pseudotriedy (`:first-child`, `:nth-child`, `:not`, `:hover`) vyberajú podľa polohy alebo stavu.

### Scény a kroky

#### Selektory krok po kroku

1. Typ prvku `/css/selektory/#krok-a-1`
2. Trieda `/css/selektory/#krok-a-2`
3. Identifikátor `/css/selektory/#krok-a-3`
4. Potomok `/css/selektory/#krok-a-4`
5. Priame dieťa `/css/selektory/#krok-a-5`
6. Susedný súrodenec `/css/selektory/#krok-a-6`
7. Všetci ďalší súrodenci `/css/selektory/#krok-a-7`
8. Atribút `/css/selektory/#krok-a-8`
9. Začiatok hodnoty `/css/selektory/#krok-a-9`
10. Nepárne položky `/css/selektory/#krok-a-10`
11. Prvé dieťa `/css/selektory/#krok-a-11`
12. Negácia `/css/selektory/#krok-a-12`
13. Stav pod myšou `/css/selektory/#krok-a-13`

## Dedičnosť, hromadná a kontextová deklarácia

- Cesta: `/css/dedicnost/`
- Popis: Ktoré hodnoty sa šíria z rodiča na potomkov a ako čiarka a medzera v selektore menia výber prvkov
- Tagy: css, selektory
- Pojmy (glosar.md): dedičnosť

### Zhrnutie

- Textové vlastnosti sa dedia, rozmery, odsadenia a okraje nie.
- Vlastná deklarácia prvku má prednosť pred zdedenou hodnotou.
- `inherit` vynúti prevzatie hodnoty rodiča.
- Čiarka v selektore znamená „aj“, medzera znamená „vnútri“ a záleží na poradí.

### Scény a kroky

#### Čo sa dedí

1. Farba sa dedí `/css/dedicnost/#krok-a-1`
2. Okraj sa nededí `/css/dedicnost/#krok-a-2`
3. Padding sa nededí `/css/dedicnost/#krok-a-3`
4. Vlastná hodnota v podstrome `/css/dedicnost/#krok-a-4`
5. Vynútené dedenie `/css/dedicnost/#krok-a-5`

#### Čiarka a medzera v selektore

1. Hromadná deklarácia `/css/dedicnost/#krok-b-1`
2. Chýbajúca čiarka `/css/dedicnost/#krok-b-2`
3. Kontextová deklarácia `/css/dedicnost/#krok-b-3`
4. Záleží na poradí `/css/dedicnost/#krok-b-4`
5. Čiarka namiesto medzery `/css/dedicnost/#krok-b-5`

## Špecificita a kaskáda

- Cesta: `/css/specificita/`
- Popis: Ktorá deklarácia vyhrá, keď viac pravidiel nastavuje tú istú vlastnosť toho istého prvku
- Tagy: css, selektory, kaskada
- Pojmy (glosar.md): kaskáda, špecificita

### Zhrnutie

- Poradie síl: `!important`, atribút `style`, špecificita, poradie v kóde.
- Špecificita je trojica (ID, trieda, prvok) a porovnáva sa zľava.
- Neskoršie pravidlo vyhráva iba pri rovnakej špecificite.
- `:where()`, `*` a kombinátory majú nulu, `:is()` preberá najsilnejší argument.

### Scény a kroky

#### Súboj o farbu nadpisu

1. Selektor prvku `/css/specificita/#krok-a-1`
2. Trieda `/css/specificita/#krok-a-2`
3. Remíza `/css/specificita/#krok-a-3`
4. ID `/css/specificita/#krok-a-4`
5. Inline štýl `/css/specificita/#krok-a-5`
6. !important `/css/specificita/#krok-a-6`

#### :where, :is, * a kombinátory

1. :where má nulu `/css/specificita/#krok-b-1`
2. Prvok prebije :where `/css/specificita/#krok-b-2`
3. Univerzálny selektor `/css/specificita/#krok-b-3`
4. :is berie najsilnejší argument `/css/specificita/#krok-b-4`
5. Kombinátory nepridávajú nič `/css/specificita/#krok-b-5`

## Box model

- Cesta: `/css/box-model/`
- Popis: Ako width, padding, border, margin a box-sizing menia veľkosť prvku a priestor okolo neho
- Tagy: css, rozlozenie
- Pojmy (glosar.md): box model, box-sizing, margin, padding, zlučovanie marginov

### Zhrnutie

- Pri `content-box` sa padding a okraj pripočítajú k `width`.
- Pri `border-box` sú súčasťou `width` a obsah sa zúži.
- `margin` je mimo prvku a nemá pozadie.
- Zvislé marginy susedných blokov sa zlúčia na väčší z nich.

### Scény a kroky

#### Vrstvy boxu

1. Šírka obsahu `/css/box-model/#krok-a-1`
2. Padding `/css/box-model/#krok-a-2`
3. Okraj `/css/box-model/#krok-a-3`
4. Margin `/css/box-model/#krok-a-4`
5. Pozadie `/css/box-model/#krok-a-5`
6. Kolaps marginov `/css/box-model/#krok-a-6`
7. border-box `/css/box-model/#krok-a-7`

#### ul a li

1. Box zoznamu `/css/box-model/#krok-b-1`
2. Padding zoznamu `/css/box-model/#krok-b-2`
3. Box položiek `/css/box-model/#krok-b-3`
4. Margin položiek `/css/box-model/#krok-b-4`
5. Padding položiek `/css/box-model/#krok-b-5`

## Text pred CSS a po ňom

- Cesta: `/css/text/`
- Popis: Ako textové vlastnosti postupne menia neštýlovaný HTML článok, odkazy a blok kódu
- Tagy: css, text
- Pojmy (glosar.md): rem

### Zhrnutie

- `font-family`, `color` a `line-height` nastavené na obale článku zdedia potomkovia.
- Hodnota `line-height` bez jednotky je násobok veľkosti písma.
- Stavy odkazu sa zapisujú v poradí L-V-F-H-A.
- `rem` sa riadi veľkosťou písma koreňa, `px` nie.
- `overflow-x: auto` drží dlhý riadok vnútri bloku.

### Scény a kroky

#### Písmo a odseky

1. Písmo `/css/text/#krok-a-1`
2. Farba textu a pozadia `/css/text/#krok-a-2`
3. Hierarchia nadpisu `/css/text/#krok-a-3`
4. Riadkovanie `/css/text/#krok-a-4`
5. Šírka riadku `/css/text/#krok-a-5`
6. Medzery medzi odsekmi `/css/text/#krok-a-6`
7. Odsadenie prvého riadku `/css/text/#krok-a-7`
8. Citát `/css/text/#krok-a-8`

#### Odkazy, kód a kartička

1. Farba odkazu `/css/text/#krok-b-1`
2. Podčiarknutie `/css/text/#krok-b-2`
3. Písmo kódu `/css/text/#krok-b-3`
4. Blok kódu `/css/text/#krok-b-4`
5. Posuvník v bloku `/css/text/#krok-b-5`
6. Okraj kartičky `/css/text/#krok-b-6`
7. Zaoblenie `/css/text/#krok-b-7`

## Tabuľka krok po kroku

- Cesta: `/css/tabulka/`
- Popis: Ako sa HTML tabuľka mení pridávaním CSS vlastností riadok po riadku
- Tagy: css
- Pojmy (glosar.md): nth-child

### Zhrnutie

- `:nth-child(an+b)` vyberie súrodencov s poradím `a·n + b` pre `n = 0, 1, 2…`; poradie sa čísluje od 1.
- `odd` je `2n+1`, `even` je `2n`, `n+2` je „od druhého ďalej“ a `-n+3` je „prvé tri“.
- `:nth-last-child` čísluje od konca, `:last-child` je to isté ako `:nth-last-child(1)`.
- `nth-of-type` počíta iba súrodencov rovnakej značky, `nth-child` všetkých.
- Selektory sa dajú skladať: `tr:last-child td:last-child` vyberie jedinú bunku.

### Scény a kroky

#### Tabuľka krok po kroku

1. Šírka a zlúčené okraje `/css/tabulka/#krok-a-1`
2. Bez okrajov buniek `/css/tabulka/#krok-a-2`
3. Hlavička `/css/tabulka/#krok-a-3`
4. Párne riadky `/css/tabulka/#krok-a-4`
5. Nepárne riadky `/css/tabulka/#krok-a-5`
6. Čísla vpravo `/css/tabulka/#krok-a-6`
7. Posledný riadok tučne `/css/tabulka/#krok-a-7`
8. Posledný stĺpec tučne `/css/tabulka/#krok-a-8`
9. Výsledná cena väčším písmom `/css/tabulka/#krok-a-9`
10. Druhý riadok od konca `/css/tabulka/#krok-a-10`
11. Posledné tri riadky `/css/tabulka/#krok-a-11`

## Layout kedysi a dnes

- Cesta: `/css/layout/`
- Popis: Ako sa rozloženie stránky stavalo tabuľkami, pozíciovaním a floatmi a ako dnes flexboxom a gridom
- Tagy: css
- Pojmy (glosar.md): float, pozicovanie

### Zhrnutie

- `float` vyberie prvok z toku, text ho obteká a rodič sa o jeho výšku nezväčší.
- `clear` posunie prvok pod floaty, `display: flow-root` ich obklopí rodičom.
- `position: relative` si miesto v toku necháva, `absolute` nie a meria sa od najbližšieho pozicovaného predka.
- Flexbox rozmiestňuje v jednom smere, grid v riadkoch aj stĺpcoch.

### Scény a kroky

#### Float, clear a výška rodiča

1. float: left `/css/layout/#krok-a-1`
2. float: right `/css/layout/#krok-a-2`
3. clear: both `/css/layout/#krok-a-3`
4. flow-root `/css/layout/#krok-a-4`

#### inline-block a position

1. width na inline `/css/layout/#krok-b-1`
2. inline-block `/css/layout/#krok-b-2`
3. relative `/css/layout/#krok-b-3`
4. absolute `/css/layout/#krok-b-4`
5. Pozicovaný predok `/css/layout/#krok-b-5`

## Flexbox

- Cesta: `/css/flexbox/`
- Popis: Ako vlastnosti flex kontajnera a položiek rozmiestnia prvky v jednom smere
- Tagy: css
- Pojmy (glosar.md): flexbox, hlavná os

### Zhrnutie

- `flex-direction` určuje hlavnú os; `justify-content` pracuje po nej, `align-items` naprieč.
- Položky sa predvolene zmenšujú (`flex-shrink: 1`), nie však pod šírku najdlhšieho obsahu.
- `flex-wrap: wrap` dovolí ďalšie riadky.
- `flex-grow` delí voľné miesto, `flex: 1` delí celé miesto rovnako.
- `margin: auto` na položke pohltí voľné miesto.

### Scény a kroky

#### Osi a zarovnanie

1. display: flex `/css/flexbox/#krok-a-1`
2. column `/css/flexbox/#krok-a-2`
3. justify-content `/css/flexbox/#krok-a-3`
4. späť row `/css/flexbox/#krok-a-4`
5. align-items `/css/flexbox/#krok-a-5`
6. gap `/css/flexbox/#krok-a-6`
7. space-between `/css/flexbox/#krok-a-7`

#### Keď položkám nestačí miesto

1. width a shrink `/css/flexbox/#krok-b-1`
2. flex-shrink: 0 `/css/flexbox/#krok-b-2`
3. flex-wrap `/css/flexbox/#krok-b-3`
4. margin-left: auto `/css/flexbox/#krok-b-4`

#### flex-grow a flex-basis

1. flex-grow `/css/flexbox/#krok-c-1`
2. flex-basis: 0 `/css/flexbox/#krok-c-2`
3. Pomer 1 : 1 : 2 `/css/flexbox/#krok-c-3`

## Grid a responzivita

- Cesta: `/css/grid/`
- Popis: Ako grid rozdelí stránku na riadky a stĺpce a ako media queries menia rozloženie podľa šírky
- Tagy: css
- Pojmy (glosar.md): grid, jednotka fr, media query

### Zhrnutie

- `grid-template-columns` a `grid-template-rows` určujú stopy, `fr` delí voľné miesto.
- `grid-column` používa čísla čiar, `grid-template-areas` názvy oblastí.
- `repeat(auto-fit, minmax(…))` mení počet stĺpcov bez media query.
- `@media` pridá pravidlá iba pri splnenej podmienke.
- Bez `meta viewport` sa media queries pre telefón neuplatnia.

### Scény a kroky

#### Stĺpce, riadky a oblasti

1. Stĺpce `/css/grid/#krok-a-1`
2. Riadky `/css/grid/#krok-a-2`
3. gap `/css/grid/#krok-a-3`
4. Čísla čiar `/css/grid/#krok-a-4`
5. Oblasti `/css/grid/#krok-a-5`
6. fr `/css/grid/#krok-a-6`

#### repeat, auto-fit a minmax

1. Tri stĺpce `/css/grid/#krok-b-1`
2. auto-fit `/css/grid/#krok-b-2`
3. Celý riadok `/css/grid/#krok-b-3`
4. Väčšie minimum `/css/grid/#krok-b-4`

#### Rozloženie podľa šírky

1. Desktop `/css/grid/#krok-c-1`
2. max-width `/css/grid/#krok-c-2`
3. min-width `/css/grid/#krok-c-3`
4. Skrytie na mobile `/css/grid/#krok-c-4`
