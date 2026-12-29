# 0030 · Zlúčenie lekcií a odstránenie opakovaného materiálu

Dátum: 2026-12-28 · Stav: prijaté

## Kontext

[PLAN.md, §7.0](../../PLAN.md) počíta s 30 lekciami. Pri prechode obsahu sa ukázalo, že dve z nich nestoja samostatne:

- **3.4 Hierarchia rozhraní** ukazovala reťaz prototypov, ale žiadnu zmenu stránky. Prakticky dôležitý je z nej rozdiel medzi prvkom a textovým uzlom, ktorý vysvetľuje lekcia 3.3.
- **2.3 Dedičnosť, hromadná a kontextová deklarácia** spájala dve nesúvisiace témy a medzeru v selektore už učí lekcia 2.2.

## Zvážené možnosti

- **A. Nechať 30 lekcií.** Bez práce, ale obsah sa opakuje.
- **B. Obe témy vypustiť.** Dedičnosť aj rozhrania sú v prednáškach (P02 s. 12, P06 s. 10–11), preto nemajú z webu zmiznúť.
- **C. Zlúčiť do susedných lekcií.** Témy ostanú, opakovanie zmizne.

## Rozhodnutie

C:

| Pôvodná časť | Nové miesto |
|---|---|
| čiarka a medzera v selektore | `/css/selektory/`, scéna B |
| dedičnosť a jej ihrisko | `/css/specificita/`, scéna C |
| vrstvy rozhraní, skrátené na dva kroky | `/dom/navigacia/`, scéna C |

Ostatné súbory sa neprečíslujú: číslo určuje iba poradie, takže medzera po 03 v CSS a 04 v DOM ničomu neprekáža a čísla lekcií v pláne ostávajú platné.

Z ostatných lekcií sme vyradili ukážky, ktoré opakovali inú lekciu alebo mali slabú pointu:

| Lekcia | Vyradené | Dôvod |
|---|---|---|
| 2.5 | 3 z 5 krokov scény `ul` a `li` | opakovali padding a margin zo scény A |
| 2.6 | okraj a zaoblenie kartičky | netýkajú sa textu; `border-radius` je veta v 2.5 |
| 2.8 | `width` na inline, `inline-block` | rovnaké kroky má 1.1 |
| 3.2 | vývoj DOM a výber podľa poradia formulárov | výber prvkov učí 3.5, z histórie ostal odsek |
| 3.6 | `DocumentFragment` | ukážka počítala zápisy, ale bez viditeľného prínosu |
| 4.1 | záložka „Polia“ | rovnaká ako „Objekty“ |
| 4.3 | úryvok s jediným časovačom | celý je v úryvku s Promise |
| 4.5 | synchrónny XHR, záložky jQuery a `fetch` | zastarané alebo ukázané v 4.3 a v scéne A; jQuery ostal v porovnávacej tabuľke |
| 5.2 | radiálny prechod | princíp je rovnaký ako pri lineárnom |

## Dôsledky

- Web má 28 lekcií.
- Adresy `/css/dedicnost/` a `/dom/hierarchia/` prestali existovať. Statický web nemá presmerovania, staré odkazy skončia na stránke 404.
- `LayerStack` ostáva, používa ho lekcia 3.3. `BlockingTimelines` už žiadna lekcia nepoužíva, ostáva iba v katalógu.
- Hash niektorých krokov sa zmenil, staré odkazy na ne otvoria lekciu bez daného kroku.
