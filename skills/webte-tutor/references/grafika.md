<!-- Generované príkazom `npm run docs` z content/ (scripts/build-skill.mjs). Neupravuj ručne. -->

# Grafika

## SVG vs Canvas

- Cesta: `/grafika/svg-vs-canvas/`
- Popis: Ten istý kruh v SVG a na canvase a čo z toho vyplýva pre posun, klik, DOM, zoom a výkon
- Tagy: svg, canvas, grafika, dom
- Pojmy (glosar.md): canvas, SVG

### Zhrnutie

- SVG drží tvary ako prvky, canvas iba pixely.
- Posun v SVG je zmena atribútu, na canvase nové nakreslenie.
- Klik na tvar v SVG rieši DOM, na canvase výpočet.
- Zväčšené SVG ostáva ostré, bitmapa canvasu nie.
- Výkon pri veľa objektoch si over meraním.

### Scény a kroky

#### Kruh v SVG a na canvase

1. Rovnaký kruh `/grafika/svg-vs-canvas/#krok-a-1`
2. Posun `/grafika/svg-vs-canvas/#krok-a-2`
3. Klik `/grafika/svg-vs-canvas/#krok-a-3`
4. Druhý kruh `/grafika/svg-vs-canvas/#krok-a-4`
5. Zoom ×4 `/grafika/svg-vs-canvas/#krok-a-5`

## Kreslíme na canvas

- Cesta: `/grafika/kreslime-na-canvas/`
- Popis: Ktoré volanie 2D kontextu posunie pero, pridá časť cesty a ktoré naozaj zmení pixely
- Tagy: canvas, grafika, javascript
- Pojmy (glosar.md): cesta na canvase, transformácia súradníc

### Zhrnutie

- `moveTo`, `lineTo`, `arc` a `closePath` menia iba cestu.
- `stroke` a `fill` nakreslia cestu a nechajú ju; novú začne `beginPath`.
- Gradient je hodnota pre `fillStyle`, jeho súradnice sú v sústave plátna.
- `translate`, `rotate` a `scale` menia sústavu pre ďalšie volania.
- `save` a `restore` uchovajú štýly a transformáciu, cestu nie.

### Scény a kroky

#### Cesta, výplň a oblúk

1. getContext `/grafika/kreslime-na-canvas/#krok-a-1`
2. moveTo `/grafika/kreslime-na-canvas/#krok-a-2`
3. lineTo `/grafika/kreslime-na-canvas/#krok-a-3`
4. stroke `/grafika/kreslime-na-canvas/#krok-a-4`
5. fill `/grafika/kreslime-na-canvas/#krok-a-5`
6. beginPath `/grafika/kreslime-na-canvas/#krok-a-6`
7. arc `/grafika/kreslime-na-canvas/#krok-a-7`
8. closePath `/grafika/kreslime-na-canvas/#krok-a-8`
9. stroke výseku `/grafika/kreslime-na-canvas/#krok-a-9`

#### Lineárny a radiálny prechod

1. createLinearGradient `/grafika/kreslime-na-canvas/#krok-b-1`
2. Prvá zarážka `/grafika/kreslime-na-canvas/#krok-b-2`
3. Druhá zarážka `/grafika/kreslime-na-canvas/#krok-b-3`
4. fillStyle `/grafika/kreslime-na-canvas/#krok-b-4`
5. fillRect `/grafika/kreslime-na-canvas/#krok-b-5`
6. createRadialGradient `/grafika/kreslime-na-canvas/#krok-b-6`
7. Zarážky a fillStyle `/grafika/kreslime-na-canvas/#krok-b-7`
8. fillRect `/grafika/kreslime-na-canvas/#krok-b-8`

#### Text a súradnicová sústava

1. fillText `/grafika/kreslime-na-canvas/#krok-c-1`
2. textAlign `/grafika/kreslime-na-canvas/#krok-c-2`
3. textBaseline `/grafika/kreslime-na-canvas/#krok-c-3`
4. translate `/grafika/kreslime-na-canvas/#krok-c-4`
5. rotate `/grafika/kreslime-na-canvas/#krok-c-5`
6. scale `/grafika/kreslime-na-canvas/#krok-c-6`
7. fillRect `/grafika/kreslime-na-canvas/#krok-c-7`
8. restore `/grafika/kreslime-na-canvas/#krok-c-8`
