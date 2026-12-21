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
| `--ring` | 500 | 500 | focus aspoň 3 : 1 v oboch režimoch |
| `--sidebar` | 100 | 900 | odlíšenie od plochy |
| `--sidebar-foreground`, `--sidebar-primary*`, `--sidebar-ring` | ako hlavné tokeny | ako hlavné tokeny | |
| `--sidebar-accent` / `--sidebar-border` | 200 / 200 | 800 / 800 | |
| `--destructive` | z presetu | z presetu | červená zostáva |

Kontrasty sú vypočítané podľa WCAG z hex hodnôt.

## Pravidlá použitia

- Komponenty a aplikácia používajú iba semantické tokeny (`bg-background`, `text-muted-foreground`, `border-border`). Utility `*-loblolly-*` slúžia len na miesta bez semantického slotu a vždy cez pomenovaný token.
- Ukážky v iframe (Tailwind tab v lekciách) používajú štandardnú paletu Tailwindu (`text-zinc-800`, `bg-sky-100`), aby sa dal kód skopírovať do iného projektu. Loblolly je farba aplikácie, nie obsahu lekcií.
- Farba nikdy nie je jediný nosič informácie: vždy je pri nej text alebo ikona.

## Pozor na `shadcn apply`

Príkazy `shadcn apply` a `shadcn init --force` prepíšu hodnoty tokenov v `app/globals.css` späť na hodnoty presetu (`zinc`). Po každej zmene presetu skontroluj blok `loblolly: mapovanie tokenov` v `:root` aj `.dark` a v prípade potreby ho obnov podľa tabuľky vyššie. `@layer ui-sdk;` musí zostať prvý riadok súboru.

## Súvisiace

- [PLAN.md, §6.12 Dizajn systém](../PLAN.md)
- [app/globals.css](../app/globals.css)
