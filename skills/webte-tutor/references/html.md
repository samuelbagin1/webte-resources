<!-- Generované príkazom `npm run docs` z content/ (scripts/build-skill.mjs). Neupravuj ručne. -->

# HTML

## Kostra dokumentu

- Cesta: `/html/kostra/`
- Popis: Z čoho sa skladá HTML dokument a na čo sú header, nav, main, section, footer, div a span
- Tagy: html, kostra, semantika, pristupnost
- Pojmy (glosar.md): blokový prvok, DOCTYPE, orientačný bod, sémantický prvok

### Zhrnutie

- Dokument má `<!DOCTYPE html>` a prvok `html` s vetvami `head` a `body`.
- `header` je hlavička, `nav` hlavné odkazy, `main` hlavný obsah a `footer` pätička stránky.
- `section` a `article` majú mať vlastný nadpis a úrovne nadpisov sa nepreskakujú.
- `main` je na stránke iba jeden, `header` a `footer` sa do seba nevnárajú.
- `div` je predvolene blokový a `span` riadkový; oba nenesú význam.

### Scény a kroky

#### Prvky v dokumente

1. Kostra dokumentu `/html/kostra/#krok-a-1`
2. header `/html/kostra/#krok-a-2`
3. nav `/html/kostra/#krok-a-3`
4. main `/html/kostra/#krok-a-4`
5. section `/html/kostra/#krok-a-5`
6. p a span `/html/kostra/#krok-a-6`
7. div `/html/kostra/#krok-a-7`
8. footer `/html/kostra/#krok-a-8`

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
