# Dizajn systém

Tu nájdeš paletu loblolly, jej mapovanie na shadcn tokeny a pravidlá, ako farby používať.

## Paleta loblolly

Paleta nahrádza `zinc` z presetu `beEgoEQi`. Je zaregistrovaná v `app/globals.css` v bloku `@theme` ako `--color-loblolly-50` až `--color-loblolly-950`, takže existujú aj utility `bg-loblolly-100` a podobne. Hodnoty sú hex, nekonvertujú sa na OKLCH.

| Odtieň | Hex | Odtieň | Hex |
|---|---|---|---|
| 50 | `#f9fbfb` | 600 | `#4b5d63` |
| 100 | `#f3f5f6` | 700 | `#374a51` |
| 200 | `#e5e9eb` | 800 | `#1f3137` |
| 300 | `#bac5c9` | 900 | `#111f27` |
| 400 | `#9ca9af` | 950 | `#030c12` |
| 500 | `#6b7980` | | |

## Mapovanie na shadcn tokeny

Hodnoty sú čísla odtieňov loblolly. Mapovanie je v `app/globals.css` v bloku označenom komentárom `loblolly: mapovanie tokenov` v `:root` aj `.dark`.

| Token | Svetlý | Tmavý | Poznámka |
|---|---|---|---|
| `--background` | 50 | 950 | |
| `--foreground`, `--card-foreground`, `--popover-foreground` | 950 | 50 | kontrast 19 : 1 |
| `--card`, `--popover` | 50 | 900 | v svetlom režime oddelené okrajom a tieňom |
| `--primary` / `--primary-foreground` | 900 / 50 | 200 / 900 | 16.2 : 1 / 13.8 : 1 |
| `--secondary`, `--muted`, `--accent` | 100 | 800 | |
| `--secondary-foreground`, `--accent-foreground` | 900 | 50 | |
| `--muted-foreground` | 600 | 400 | 600 na 50 má 6.6 : 1, 400 na 950 má 8.2 : 1. Odtieň 500 nestačí (4.3 : 1 < 4.5 : 1). |
| `--border` | 200 | 800 | dekoratívne oddeľovače |
| `--input` | 500 | 500 | okraj poľa musí mať aspoň 3 : 1 (4.3 : 1 a 4.4 : 1). Odtieň 300 má iba 1.7 : 1. |
| `--input-fill` | 200 | 800 | výplň poľa: `bg-input/*` ju berie cez `--background-color-input` v `@theme inline`. Štýl `luma` má okraj poľa priehľadný, preto ho `globals.css` v `@layer utilities` nastaví na `--input`. |
| `--ring` | 500 | 500 | focus aspoň 3 : 1 v oboch režimoch |
| `--sidebar` | 100 | 900 | odlíšenie od plochy |
| `--sidebar-foreground`, `--sidebar-primary*`, `--sidebar-ring` | ako hlavné tokeny | ako hlavné tokeny | |
| `--sidebar-accent` / `--sidebar-border` | 200 / 200 | 800 / 800 | |
| `--destructive` | z presetu | z presetu | červená zostáva |

Kontrasty sú vypočítané podľa WCAG z hex hodnôt.

## Tokeny kódu (CodePanel)

Pozadia riadkov a farby konceptov sú v `app/globals.css` (`:root` aj `.dark`) a v `@theme inline` zaregistrované ako utility (`bg-diff-added`, `text-css`, `border-html` ...).

| Token | Svetlý | Tmavý | Použitie |
| --- | --- | --- | --- |
| `--diff-added` | `oklch(0.93 0.07 150)` | `oklch(0.34 0.08 150)` | pozadie nového riadku (`+`) |
| `--diff-changed` | `oklch(0.94 0.08 90)` | `oklch(0.36 0.07 90)` | pozadie zmeneného riadku (`~`) |
| `--diff-removed` | `oklch(0.93 0.06 25)` | `oklch(0.34 0.09 25)` | pozadie odstráneného riadku (`−`) |
| `--html` | `oklch(0.58 0.19 40)` | `oklch(0.72 0.16 45)` | koncept HTML, ľavý okraj zvýrazneného riadku |
| `--css` | `oklch(0.55 0.18 260)` | `oklch(0.72 0.13 255)` | koncept CSS a Tailwind |
| `--js` | `oklch(0.58 0.14 85)` | `oklch(0.82 0.14 90)` | koncept JavaScript |
| `--dom` | `oklch(0.55 0.15 150)` | `oklch(0.75 0.15 150)` | koncept DOM a HTTP |

Pozadia sú svetlé (svetlý režim) alebo tmavé (tmavý režim) a text zostáva v `--foreground` a farbách Shiki, takže kontrast textu sa nemení. Farby konceptov sú len okraje a akcenty (nie text), potrebujú aspoň 3 : 1 voči pozadiu (vypočítané: svetlý režim 4.2 až 4.8 : 1, tmavý 7.5 až 11.3 : 1). Stav riadku nikdy nenesie iba farba: `+`, `~`, `−`, `▶`, prečiarknutie a skrytý popis pre čítače obrazovky (`sr-only`); stlmený riadok má 40 % nepriehľadnosť.

## Tokeny box modelu

`--box-margin`, `--box-border`, `--box-padding`, `--box-content` (plné farby diagramu) a `--box-*-overlay` (priesvitné nad náhľadom, hodnoty zvýraznenia z Chrome DevTools). `--box-text` je text na diagrame. Sú rovnaké v oboch témach, lebo diagram má vlastné svetlé plochy a náhľad je vždy biely. Z rovnakého dôvodu odznaky `NthBadges` používajú pevné odtiene loblolly a obrysy `SelectorMarks` farbu `amber`.

## Písma a vynútené farby

Inter (rozhranie) a Fira Code (kód) sú lokálne podmnožiny so slovenskými znakmi v `app/fonts/`; znaky mimo podmnožiny vykreslí systémové písmo. Postup regenerovania je v `app/fonts/README.md`.

Vo vynútených farbách (`forced-colors`) systém nahradí pozadia. Stav, ktorý nesie iba pozadie (vybraná záložka, jazdec, zhoda v číslovaní), dostáva `Highlight` a `forced-color-adjust: none`.

## Pravidlá použitia

- Komponenty a aplikácia používajú iba semantické tokeny (`bg-background`, `text-muted-foreground`, `border-border`). Utility `*-loblolly-*` slúžia len na miesta bez semantického slotu a vždy cez pomenovaný token.
- Ukážky v iframe (Tailwind tab v lekciách) používajú štandardnú paletu Tailwindu (`text-zinc-800`, `bg-sky-100`), aby sa dal kód skopírovať do iného projektu. Loblolly je farba aplikácie, nie obsahu lekcií.
- Farba nikdy nie je jediný nosič informácie: vždy je pri nej text alebo ikona.

## Pozor na `shadcn apply`

Príkazy `shadcn apply` a `shadcn init --force` prepíšu hodnoty tokenov v `app/globals.css` späť na hodnoty presetu (`zinc`). Po každej zmene presetu skontroluj blok `loblolly: mapovanie tokenov` v `:root` aj `.dark` a v prípade potreby ho obnov podľa tabuľky vyššie. `@layer ui-sdk;` musí zostať prvý riadok súboru.

## Súvisiace

- [PLAN.md, §6.12 Dizajn systém](../PLAN.md)
- [app/globals.css](../app/globals.css)
