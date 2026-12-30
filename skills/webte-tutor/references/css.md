<!-- Generované príkazom `npm run docs` z content/ (scripts/build-skill.mjs). Neupravuj ručne. -->

# CSS

## Anatómia pravidla a pripojenie CSS

- Cesta: `/css/anatomia/`
- Popis: Z čoho sa skladá CSS pravidlo a kam ho zapísať
- Tagy: css, tailwind
- Pojmy (glosar.md): CSS pravidlo, deklarácia, Tailwind trieda

### Zhrnutie

- Pravidlo má selektor a v `{ }` deklarácie `vlastnosť: hodnota;`.
- Deklarácie oddeľuje `;`.
- CSS sa pripája atribútom `style`, značkou `<style>` alebo externým súborom cez `<link>` či `@import`.
- Externý súbor je jeden pre viac stránok, ale je to ďalšia požiadavka.
- Tailwind trieda je skratka pre CSS deklarácie.

### Scény a kroky

#### Pravidlo po deklaráciách

1. Selektor a farba `/css/anatomia/#krok-a-1`
2. Druhá deklarácia `/css/anatomia/#krok-a-2`
3. Pravidlo pre nadpis `/css/anatomia/#krok-a-3`
4. Zarovnanie nadpisu `/css/anatomia/#krok-a-4`
5. Selektor triedy `/css/anatomia/#krok-a-5`
6. Pozadie a vnútorný okraj `/css/anatomia/#krok-a-6`
7. Viac selektorov naraz `/css/anatomia/#krok-a-7`

## Selektory

- Cesta: `/css/selektory/`
- Popis: Ktoré prvky stránky vyberie selektor, ukázané v náhľade aj v strome prvkov
- Tagy: css, selektory
- Pojmy (glosar.md): kombinátor, pseudotrieda, selektor

### Zhrnutie

- `p`, `.trieda`, `#id` a `*` vyberajú podľa značky, triedy, identifikátora alebo všetko.
- Čiarka znamená „aj“, medzera „vnútri“ a záleží pri nej na poradí. `>` vyberá iba priame deti.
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

#### Čiarka a medzera v selektore

1. Hromadná deklarácia `/css/selektory/#krok-b-1`
2. Chýbajúca čiarka `/css/selektory/#krok-b-2`
3. Čiarka namiesto medzery `/css/selektory/#krok-b-3`
4. Záleží na poradí `/css/selektory/#krok-b-4`

## Špecificita, kaskáda a dedičnosť

- Cesta: `/css/specificita/`
- Popis: Ktorá deklarácia vyhrá, keď viac pravidiel nastavuje tú istú vlastnosť, a odkiaľ prvok berie hodnotu, keď ju nenastaví žiadne
- Tagy: css, selektory, kaskada, dedicnost
- Pojmy (glosar.md): dedičnosť, kaskáda, špecificita

### Zhrnutie

- Poradie síl: `!important`, atribút `style`, špecificita, poradie v kóde.
- Špecificita je trojica (ID, trieda, prvok) a porovnáva sa zľava.
- Neskoršie pravidlo vyhráva iba pri rovnakej špecificite.
- `:where()`, `*` a kombinátory majú nulu, `:is()` preberá najsilnejší argument.
- Textové vlastnosti sa dedia, rozmery, odsadenia a okraje nie. `inherit` dedenie vynúti.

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
2. :is berie najsilnejší argument `/css/specificita/#krok-b-2`
3. * a kombinátory majú nulu `/css/specificita/#krok-b-3`

#### Čo sa dedí

1. Farba sa dedí `/css/specificita/#krok-c-1`
2. Odkaz prevezme farbu `/css/specificita/#krok-c-2`
3. Okraj a padding sa nededia `/css/specificita/#krok-c-3`
4. Vlastná hodnota v podstrome `/css/specificita/#krok-c-4`
5. Vynútené dedenie `/css/specificita/#krok-c-5`

## Box model

- Cesta: `/css/box-model/`
- Popis: Ako width, padding, border, margin a box-sizing menia veľkosť prvku a ako display určuje, či zaberie celý riadok
- Tagy: css, rozlozenie, display
- Pojmy (glosar.md): box model, box-sizing, margin, padding, riadkový prvok, zlučovanie marginov

### Zhrnutie

- Pri `content-box` sa padding a okraj pripočítajú k `width`.
- Pri `border-box` sú súčasťou `width` a obsah sa zúži.
- `margin` je mimo prvku a nemá pozadie.
- Zvislé marginy susedných blokov sa zlúčia na väčší z nich, rovnako aj margin rodiča a jeho prvého alebo posledného dieťaťa.
- `width` a `height` sa na riadkové prvky s textom (napríklad `span`) neuplatňujú, na `inline-block` a `block` áno. Výnimkou sú prvky s vlastným obsahom, napríklad `img` a `video`.

### Scény a kroky

#### Vrstvy boxu

1. Šírka obsahu `/css/box-model/#krok-a-1`
2. Padding `/css/box-model/#krok-a-2`
3. Okraj `/css/box-model/#krok-a-3`
4. Margin `/css/box-model/#krok-a-4`
5. Kolaps marginov `/css/box-model/#krok-a-5`
6. border-box `/css/box-model/#krok-a-6`

#### ul a li

1. Padding zoznamu `/css/box-model/#krok-b-1`
2. Margin položiek `/css/box-model/#krok-b-2`
3. Padding položiek `/css/box-model/#krok-b-3`
4. Margin unikne z rodiča `/css/box-model/#krok-b-4`

## Text pred CSS a po ňom

- Cesta: `/css/text/`
- Popis: Ako textové vlastnosti postupne menia neštýlovaný HTML článok, ako fungujú stavy odkazu a čím sa líšia jednotky px, rem a em
- Tagy: css, text
- Pojmy (glosar.md): rem

### Zhrnutie

- `font-family`, `color` a `line-height` nastavené na obale článku zdedia potomkovia.
- Hodnota `line-height` bez jednotky je násobok veľkosti písma.
- Stavy odkazu sa zapisujú v poradí L-V-F-H-A.
- `px` je pevné, `rem` sa riadi písmom koreňa a `em` písmom rodiča.

### Scény a kroky

#### Písmo a odseky

1. Písmo `/css/text/#krok-a-1`
2. Farba textu a pozadia `/css/text/#krok-a-2`
3. Hierarchia nadpisu `/css/text/#krok-a-3`
4. Riadkovanie `/css/text/#krok-a-4`
5. Šírka riadku `/css/text/#krok-a-5`
6. Medzery medzi odsekmi `/css/text/#krok-a-6`
7. Odkaz `/css/text/#krok-a-7`
8. Citát `/css/text/#krok-a-8`

## Tabuľka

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

#### Tabuľka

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

## Layout

- Cesta: `/css/layout/`
- Popis: Ako float a position posúvajú prvky mimo bežného toku stránky
- Tagy: css
- Pojmy (glosar.md): float, pozicovanie

### Zhrnutie

- `float` posunie obrázok na kraj a text ho obteká, `clear` obtekanie ukončí.
- `position: relative` si miesto v toku necháva, `absolute` nie a meria sa od najbližšieho pozicovaného predka.
- `fixed` sa drží okna, `sticky` sa prilepí, až keď k nemu doposúvaš.
- Na stĺpce použi flexbox alebo grid, nie `float`.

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
