# Prehľad lekcií

Čo sa v lekciách zmenilo od commitu `dd76650`. Číslo je kapitola a číslo súboru v `content/`. Pomlčka znamená, že obsah lekcie sa nemenil.

| Číslo | Lekcia | Stav | Čo sa zmenilo |
|---|---|---|---|
| 0.1 | Ako funguje web | upravená | bez časti „Cesta stránky“, nový ťahák a kvíz o troch vrstvách |
| 1.1 | Kostra dokumentu | upravená | premenovaná, pribudla stavebnica z 1.2; pribudli `header`, `nav`, `main`, `section`, `footer`; `display` presunutý do 2.5 |
| 1.2 | Sémantické tagy a stavebnica | odstránená | stavebnica presunutá do 1.1 |
| 1.3 | Atlas HTML tagov | upravená | bez otázky na začiatku, lepšie popisy tagov, celá tabuľka pri tabuľkových tagoch |
| 2.1 | Anatómia pravidla a pripojenie CSS | upravená | premenovaná, bez častí „Bodkočiarka a neplatná hodnota“ a „To isté v Tailwinde“; ukážka má dva stĺpce kódu (HTML s CSS, HTML s Tailwindom) a tri nové kroky; ihrisko má HTML pod CSS a 8 ovládačov |
| 2.2 | Selektory | upravená | pribudla čiarka a medzera v selektore; obe ukážky majú dva stĺpce kódu, vysvetlenia spomínajú Tailwind; bez selektorového golfu |
| 2.3 | Dedičnosť | odstránená | obsah presunutý do 2.2 a 2.4 |
| 2.4 | Špecificita, kaskáda a dedičnosť | upravená | pribudla dedičnosť; bez kalkulačky, hry „Ktoré vyhrá?“ a ihriska „Dedenie farby“, bez časti Tailwind; ukážky prerobené na nový tvar kódu, vysvetlenia opravené |
| 2.5 | Box model | upravená | kratšia ukážka zoznamu, pribudol `display` z 1.1, z neho ostalo iba ihrisko; kód v dvoch stĺpcoch, únik marginu z rodiča ako krok, viac ovládačov, vysvetlenia opravené |
| 2.6 | Text pred CSS a po ňom | upravená | bez okraja a zaoblenia kartičky, bez ukážky „Odkazy a kód“; kód v dvoch stĺpcoch, stavy odkazu ako jedna tabuľka so živými odkazmi, vysvetlenia opravené; jednotky px, rem, em a Tailwind na jednom posuvníku |
| 2.7 | Tabuľka | upravená | premenovaná z „Tabuľka krok po kroku“; kód v dvoch stĺpcoch, vysvetlenia s dôvodom a Tailwindom, prerobené ihrisko nth-child |
| 2.8 | Layout | upravená | premenovaná z „Layout kedysi a dnes“; `float` ako karta s obrázkom a obtekaním, `position` ako štyri karty s posuvníkmi x a y, bez porovnania piatich techník |
| 2.9 | Flexbox | upravená | kroky a ihrisko nahradili štyri karty s ovládačmi: kontajner s osami, `flex-wrap`, `flex-grow` a `margin-left: auto`; CSS a Tailwind v stĺpcoch |
| 2.10 | Grid a responzivita | upravená | mriežka má dva stĺpce kódu a rozmery položiek v náhľade, `auto-fit` a `@media` sú karty s ovládačmi, breakpointy tabuľka; ukážka viewport meta je preč |
| 3.1 | Od HTML k pixelom | upravená | bez časti „ARIA a klávesnica“, kvíz a ťahák o skrývaní prvkov, pri vykresľovaní pointa a tabuľka, čo sa pri zmene štýlu zopakuje; tri stromy nahradila interaktívna karta o skrývaní prvku |
| 3.2 | Čo je DOM | upravená | história skrátená na odsek, bez parsera krok po kroku a cvičenia „Vynechané značky“, kvíz o grafe |
| 3.3 | Navigácia v strome | odstránená | celá, do 3.2 prešla iba poznámka o `firstChild` a odsadení |
| 3.4 | Hierarchia rozhraní | odstránená | obsah bol v 3.3, ktorá je tiež odstránená |
| 3.5 | Hľadanie prvkov | upravená | úvod s tabuľkou metód, metódy majú rôzne výsledky, bez kroku s chýbajúcim prvkom, pridané položky ostávajú medzi krokmi, jasnejší výpis zmien, pomalý náhľad sa už nezasekne |
| 3.6 | Tvorba, vkladanie, odstraňovanie | prerobená | úvod s tabuľkou metód, krokovaná ukážka, z ktorej vznikne zoznam úloh ovládaný v náhľade; preč sú mini konzola, `innerHTML` a XSS, porovnanie dvoch zápisov a `DocumentFragment` |
| 3.7 | Udalosti | prerobená | úvod s tabuľkou udalostí; tri krokované ukážky: stránka reagujúca na klik, písanie a klávesy, cesta udalosti v dvoch boxoch, delegovanie na zozname úloh; preč sú `handleEvent`, `AbortController` a `CustomEvent` (posledné dva ostali v ťaháku) |
| 3.8 | Memory leaks | odstránená | celá, obsah sa nikam nepresunul |
| 4.1 | Kópie a referencie | drobná úprava | veta o poliach namiesto záložky „Polia“ |
| 4.2 | Scope a closures | odstránená | celá, obsah sa nikam nepresunul |
| 4.3 | Event loop | prerobená | porovnávacia tabuľka zamrznutia a konzola |
| 4.4 | Callback → Promise → async/await | prerobená | hodnoty premenných a diagram volaní, krokovanie Promise, pozastavenie pri `await`; preč sú reťaz a `Promise.all` |
| 4.5 | Fetch, AJAX a Axios | prerobená | dva Promise a okno stránky; XHR, `$.ajax` a Axios robia tú istú úlohu; preč sú skutočné požiadavky |
| 4.6 | Cookies, localStorage, sessionStorage | prerobená | úvodná tabuľka, tri záložky, JSON, karty a konzola; preč sú časti o serveri a dvoch taboch |
| 5.1 | SVG vs Canvas | prerobená | dva kódy vedľa seba bez poslucháčov, väčšie plochy, vysvetlenie v štyroch častiach; meranie 1 000, 5 000 a 10 000 bodov jedným tlačidlom |
| 5.2 | Kreslíme na canvas | upravená | bez radiálneho prechodu; výpisy v poradí kódu, popis k častiam A a C |
