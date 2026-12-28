<!-- Generované príkazom `npm run docs` z content/ (scripts/build-skill.mjs). Neupravuj ručne. -->

# HTML

## Kostra dokumentu a blokové prvky

- Cesta: `/html/kostra/`
- Popis: Ako vzniká HTML dokument a ako display určuje, či prvok zaberie celý riadok, alebo tečie v texte
- Tagy: html, display, kostra
- Pojmy (glosar.md): blokový prvok, DOCTYPE, riadkový prvok

### Zhrnutie

- Dokument má `<!DOCTYPE html>` a prvok `html` s vetvami `head` a `body`.
- `div` je predvolene blokový a `span` riadkový; oba nenesú význam.
- `width` a `height` sa na riadkové prvky s textom (napríklad `span`) neuplatňujú, na `inline-block` a `block` áno. Výnimkou sú prvky s vlastným obsahom, napríklad `img` a `video`: tie rozmery prijmú aj ako `inline`.
- `display` je CSS, kategórie obsahu sú pravidlá HTML.

### Scény a kroky

#### Prvky v dokumente

1. Kostra dokumentu `/html/kostra/#krok-a-1`
2. Prvý div `/html/kostra/#krok-a-2`
3. Druhý div `/html/kostra/#krok-a-3`
4. Span v odseku `/html/kostra/#krok-a-4`

#### Riadkový prvok a display

1. Šírka na riadkovom prvku `/html/kostra/#krok-b-1`
2. inline-block `/html/kostra/#krok-b-2`
3. block `/html/kostra/#krok-b-3`
4. none `/html/kostra/#krok-b-4`

## Sémantické tagy a stavebnica

- Cesta: `/html/semantika/`
- Popis: Výmena div za významové prvky nezmení vzhľad, ale zmení, čo o stránke vie prehliadač a čítačka
- Tagy: html, semantika, pristupnost
- Pojmy (glosar.md): orientačný bod, sémantický prvok

### Zhrnutie

- Významové prvky vyzerajú predvolene ako `div`, líšia sa významom.
- `header`, `nav`, `main`, `aside` a `footer` tvoria orientačné body; `header` a `footer` iba mimo sekcií.
- `header` a `footer` sa do seba nevnárajú a `main` je na stránke iba jeden.
- `article` a `section` majú mať nadpis a úrovne nadpisov sa nepreskakujú.

### Scény a kroky

#### Z div na sémantiku

1. Iba div `/html/semantika/#krok-a-1`
2. header `/html/semantika/#krok-a-2`
3. nav `/html/semantika/#krok-a-3`
4. article a section `/html/semantika/#krok-a-4`
5. aside `/html/semantika/#krok-a-5`
6. footer `/html/semantika/#krok-a-6`
7. Súhrn `/html/semantika/#krok-a-7`

## Atlas HTML tagov

- Cesta: `/html/atlas-tagov/`
- Popis: Bežné tagy na jednom mieste, každý so živou ukážkou a predvoleným štýlom, ktorý mu dá prehliadač
- Tagy: html, tagy, atribúty
- Pojmy (glosar.md): atribút, prázdny prvok

### Zhrnutie

- Tag vyberaj podľa významu obsahu, vzhľad nastav v CSS.
- `strong` a `em` nesú význam; `b` a `i` text iba odlišujú.
- Prázdne prvky nemajú zatváraciu značku.
- Relatívna adresa sa počíta od priečinka aktuálnej stránky, `../` vedie o priečinok vyššie.
- `img` má mať `alt`; pri ozdobnom obrázku prázdny.
