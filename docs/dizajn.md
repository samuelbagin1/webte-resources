# Dizajn systém

Tu nájdeš paletu, jej mapovanie na shadcn tokeny a pravidlá, ako farby používať.

## Paleta a tokeny

Paleta nahrádza `zinc` z presetu `beEgoEQi`: teplá neutrálna sivá a modrá. Hodnoty sú v `app/globals.css` v bloku označenom komentárom `paleta: mapovanie tokenov` v `:root` aj `.dark`.

| Rola | Svetlý | Tmavý | Tokeny |
|---|---|---|---|
| Brand blue | `#0071DD` | `#0071DD` | `--primary`, `--sidebar-primary` (výplne tlačidiel a stavov, text na nej je biely, 4,8 : 1) |
| Background | `#FDFDFC` | `#111110` | `--background`, `--sidebar`; v tmavom režime aj `--raised` |
| Surface | `#F9F9F8` | `#191918` | `--inset`; v tmavom režime aj `--card` |
| Elevated surface | `#F1F0EF` | `#222221` | `--muted`, `--secondary`, `--sidebar-accent`; v tmavom režime aj `--popover` |
| Hover surface | `#E9E9E7` | `#2A2A28` | `--accent`, `--input-fill` |
| Subtle border | `#E2E1DE` | `#31312E` | `--sidebar-border` |
| Default border | `#DAD9D6` | `#3B3A37` | `--border` |
| Muted text | `#82827C` | `#7C7B74` | `--input` (okraj poľa, 3,8 : 1 a 4,5 : 1). Na text nestačí, ten potrebuje 4,5 : 1 na každej ploche. |
| Secondary text | `#43423D` | `#B5B3AD` | `--muted-foreground`, `--node-comment` (najmenej 8,3 : 1 a 6,9 : 1) |
| Primary text | `#21201C` | `#FFFFFF` | `--foreground` a všetky `*-foreground` okrem `--muted-foreground` a `--primary-foreground` |
| Heading | `#000000` | `#FFFFFF` | `--heading` (`h1` až `h6`, utilita `text-heading`) |
| Accent blue | `#0D74CE` | `#70B8FF` | `--link`, farba odkazov (`text-primary`) |
| Focus ring | `#349DFE` | `#349DFE` | `--ring`, `--sidebar-ring` (vo svetlom režime 2,8 : 1, v tmavom 6,7 : 1) |

K tomu patrí:

- **`text-primary` je farba odkazov, nie výplne.** `--text-color-primary` v `@theme inline` ho nasmeruje na `--link`, lebo `#0071DD` má ako text v tmavom režime iba 4 : 1. `bg-primary` a `border-primary` ostávajú modré `--primary`. Odkaz nedávaj na `bg-muted` ani `bg-accent`: vo svetlom režime tam má 4,2 : 1 a menej.
- **`--primary-hover`** (`#0062C0`) je tlačidlo pod kurzorom. Shadcn ho zosvetľuje, čím by biely text stratil kontrast.
- **`--input-fill`** je výplň poľa: `bg-input/*` ju berie cez `--background-color-input`. Štýl `luma` má okraj poľa priehľadný, preto ho `globals.css` v `@layer utilities` nastaví na `--input`.
- **`paper`, `paper-line`, `ink`, `ink-soft`** sú pevné farby pre prvky nad bielym náhľadom. V tmavom režime sa nemenia.
- **`--destructive`** ostáva z presetu.

Kontrasty sú vypočítané podľa WCAG z hex hodnôt.

### Plochy mimo palety

| Token | Svetlý | Tmavý | Použitie |
|---|---|---|---|
| `--raised` | `#ffffff` | `#111110` (ako pozadie) | rám scény, karta lekcie, vyhľadávanie a tlačidlo témy. Vo svetlom režime ho od pozadia delí vlasová čiara a krátky tieň, v tmavom iba čiara. Rovnakú bielu majú `--card` a `--popover`. |
| `--shadow-raised` | dva krátke tiene | žiadny | utilita `shadow-raised` |
| `--screen` | `#111110` | `#0b0b0a` | „obrazovka“ karty lekcie, tmavá v oboch režimoch |
| `--screen-ink`, `--screen-muted` | `#70b8ff`, `#b5b3ad` | rovnaké | kresba a stav lekcie na obrazovke |

Biela paleta nemá, preto `--raised` pribudol ako samostatný token; 13 hodnôt palety sa nemení.

## Vzhľad a rozloženie

Rozhodnutie: [ADR 0025](rozhodnutia/0025-vizualny-smer.md).

| Prvok | Pravidlo |
|---|---|
| Plocha | stránka, horná lišta a bočný panel majú jedno pozadie bez deliacich čiar; hierarchiu nesie odstup, veľkosť a farba textu |
| Horná lišta | `components/shell/lesson-header.tsx`, drží sa hore, výška `--header-height` (4 rem). Obsah pod ňou mizne do stratena (1 rem, `app/surfaces.css`). `scroll-padding-top` z toho istého tokenu drží kotvy, odkazy na kroky a fokus pod lištou. |
| Bočný panel | kapitola je „priečinok“: ikona a názov (odkaz na kapitolu). Lekcie sú odsadené s tichou vodiacou čiarou, v sekundárnom texte; aktuálna má zaoblené pozadie. Po zbalení ostanú ikony na spoločnej osi (stred panela). Zbalenie sa pamätá medzi stránkami; pred hydratáciou ho drží `app/surfaces.css`. |
| Hlavička stránky | `PageHeader` v `components/shell/page-layout.tsx`: riadok v `font-mono` nad nadpisom, nadpis 30 px (od 768 px 40 px), úvodný odsek 18 px v sekundárnej farbe, riadok s pravdivými údajmi |
| Stĺpec obsahu | `PageBody`: 48 rem, lekcia 80 rem kvôli scénam ([ADR 0028](rozhodnutia/0028-rozlozenie-ukazky.md)); text lekcie najviac 42 rem |
| Próza | nadpis sekcie 20 px, odstup pred ním 56 px; odseky a zoznamy v sekundárnej farbe, zvýraznený text v primárnej; odrážka je pomlčka |
| Rám scény | `components/learn/scene-frame.tsx`: vonkajší obrys, medzera 6 px a vnútorný rám. Kód je nad výsledkom a delí ich jedna čiara, vpravo je úzky panel zmien a vysvetlenia, ovládanie krokov je spodný riadok toho istého rámu (na úzkom displeji horný). Do 639 px vonkajší obrys odpadá. |
| Karta lekcie | `components/shell/cards/`: rám, tmavá obrazovka s kresbou, názov a popis; celá karta je jeden odkaz |
| Hlavné tlačidlo | prechod z `--primary` do `--primary-hover` s 1 px svetlou hornou hranou; biely text má na oboch koncoch prechodu aspoň 4,7 : 1. Ostatné tlačidlá sú bez výplne. |
| Záložky | nevybraná má plnú farbu `--muted-foreground` (60 % textu malo 4,2 : 1); vybraná v tmavom režime `--border` |
| Prepínač lekcie | `components/shell/switches/` („Vysvetlenie“), iba na lekciách: popis a dráha od 1280 px, pod tým ikona. Stav vzhľadu riadi variant `explanations-off:` z atribútu na `<html>`. Vyhľadávanie je pod 1024 px iba ikona. |
| Kód v odkaze | bez sivej plochy, s vlasovým obrysom; modrý text na `--muted` mal 4,19 : 1 |
| Pohyb | pribudol posun gombíka prepínača (vypnutý pri obmedzenom pohybe) a kreslenie šípok dedenia v strome prvkov (vysvetľuje smer dedenia, pri obmedzenom pohybe iba prelínanie); ostatné sú krátke farebné prechody komponentov |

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

Pozadia sú svetlé (svetlý režim) alebo tmavé (tmavý režim) a text zostáva v `--foreground` a farbách Shiki, takže kontrast textu sa nemení. Farby konceptov sú len okraje a akcenty (nie text), potrebujú aspoň 3 : 1 voči pozadiu (vypočítané: svetlý režim 4.2 až 4.8 : 1, tmavý 7.5 až 11.3 : 1). Stav riadku nikdy nenesie iba farba: `+`, `~`, `−`, `▶`, prečiarknutie a skrytý popis pre čítače obrazovky (`sr-only`); stlmený riadok má 40 % nepriehľadnosť. Vlastnosti v JavaScripte (`uzol.parentNode`) dostanú modrú konštánt z tej istej témy (`lib/highlight.ts`).

## Tokeny box modelu

`--box-margin`, `--box-border`, `--box-padding`, `--box-content` (plné farby diagramu) a `--box-*-overlay` (priesvitné nad náhľadom, hodnoty zvýraznenia z Chrome DevTools). `--box-text` je text na diagrame. Sú rovnaké v oboch témach, lebo diagram má vlastné svetlé plochy a náhľad je vždy biely. Z rovnakého dôvodu odznaky `NthBadges` používajú pevné farby `paper` a `ink` a obrysy `SelectorMarks` farbu `amber`.

## Písma a vynútené farby

Inter (rozhranie) a Fira Code (kód) sú lokálne podmnožiny so slovenskými znakmi v `app/fonts/`; znaky mimo podmnožiny vykreslí systémové písmo. Postup regenerovania je v `app/fonts/README.md`.

Vo vynútených farbách (`forced-colors`) systém nahradí pozadia. Stav, ktorý nesie iba pozadie (vybraná záložka, jazdec, zhoda v číslovaní), dostáva `Highlight` a `forced-color-adjust: none`.

## Pravidlá použitia

- Komponenty a aplikácia používajú iba semantické tokeny (`bg-background`, `text-muted-foreground`, `border-border`).
- Ukážky v iframe (Tailwind tab v lekciách) používajú štandardnú paletu Tailwindu (`text-zinc-800`, `bg-sky-100`), aby sa dal kód skopírovať do iného projektu. Paleta vyššie je farba aplikácie, nie obsahu lekcií.
- Farba nikdy nie je jediný nosič informácie: vždy je pri nej text alebo ikona.

## Pozor na `shadcn apply`

Príkazy `shadcn apply` a `shadcn init --force` prepíšu hodnoty tokenov v `app/globals.css` späť na hodnoty presetu (`zinc`). Po každej zmene presetu skontroluj blok `paleta: mapovanie tokenov` v `:root` aj `.dark` a v prípade potreby ho obnov podľa tabuľky vyššie. `@layer ui-sdk;` musí zostať prvý riadok súboru.

## Súvisiace

- [PLAN.md, §6.12 Dizajn systém](../PLAN.md)
- [app/globals.css](../app/globals.css)
