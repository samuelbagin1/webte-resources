<!-- Generované príkazom `npm run docs` z content/ (scripts/build-skill.mjs). Neupravuj ručne. -->

# JavaScript

## Kópie a referencie

- Cesta: `/javascript/kopie/`
- Popis: Čo sa pri priradení a kopírovaní skopíruje, hodnota alebo odkaz na ten istý objekt
- Tagy: javascript, referencie, kopia, const, structuredClone
- Pojmy (glosar.md): hlboká kópia, plytká kópia, referencia

### Zhrnutie

- Priradenie objektu alebo poľa skopíruje odkaz, nie obsah.
- Spread (`{ ...a }`, `[...a]`) je plytká kópia: vnorené objekty ostávajú zdieľané.
- `structuredClone` vytvorí hlbokú kópiu údajov.
- `const` zakazuje nové priradenie premennej, nie zmenu objektu.

### Scény a kroky

#### Priradenie a kópie: Objekty

1. Vytvor objekt `/javascript/kopie/#krok-a-objekty-1`
2. Priraď do druhej premennej `/javascript/kopie/#krok-a-objekty-2`
3. Zmeň meno `/javascript/kopie/#krok-a-objekty-3`
4. Prečítaj cez student `/javascript/kopie/#krok-a-objekty-4`
5. Porovnaj identitu `/javascript/kopie/#krok-a-objekty-5`

#### Priradenie a kópie: Polia

1. Vytvor pole `/javascript/kopie/#krok-a-polia-1`
2. Priraď pole `/javascript/kopie/#krok-a-polia-2`
3. Pridaj prvok `/javascript/kopie/#krok-a-polia-3`
4. Dĺžka cez cisla `/javascript/kopie/#krok-a-polia-4`
5. Porovnaj identitu `/javascript/kopie/#krok-a-polia-5`

#### Priradenie a kópie: Shallow copy

1. Objekt s adresou `/javascript/kopie/#krok-a-plytka-1`
2. Skopíruj cez spread `/javascript/kopie/#krok-a-plytka-2`
3. Zmeň meno kópie `/javascript/kopie/#krok-a-plytka-3`
4. Zmeň mesto kópie `/javascript/kopie/#krok-a-plytka-4`
5. Meno originálu `/javascript/kopie/#krok-a-plytka-5`
6. Mesto originálu `/javascript/kopie/#krok-a-plytka-6`

#### Priradenie a kópie: Deep copy

1. Objekt s adresou `/javascript/kopie/#krok-a-hlboka-1`
2. Hlboká kópia `/javascript/kopie/#krok-a-hlboka-2`
3. Zmeň meno kópie `/javascript/kopie/#krok-a-hlboka-3`
4. Zmeň mesto kópie `/javascript/kopie/#krok-a-hlboka-4`
5. Mesto originálu `/javascript/kopie/#krok-a-hlboka-5`
6. Mesto kópie `/javascript/kopie/#krok-a-hlboka-6`

#### Priradenie a kópie: Mutácia const

1. Deklaruj const `/javascript/kopie/#krok-a-const-1`
2. Zmeň pole objektu `/javascript/kopie/#krok-a-const-2`
3. Prečítaj meno `/javascript/kopie/#krok-a-const-3`
4. Skús nové priradenie `/javascript/kopie/#krok-a-const-4`
5. Stav po chybe `/javascript/kopie/#krok-a-const-5`

#### Priradenie a kópie: Pole spread

1. Pole objektov `/javascript/kopie/#krok-a-spread-1`
2. Spread poľa `/javascript/kopie/#krok-a-spread-2`
3. Pridaj do kópie `/javascript/kopie/#krok-a-spread-3`
4. Zmeň spoločný objekt `/javascript/kopie/#krok-a-spread-4`
5. Dĺžka originálu `/javascript/kopie/#krok-a-spread-5`
6. Prvok originálu `/javascript/kopie/#krok-a-spread-6`

#### Priradenie a kópie: Primitívne

1. Číslo v premennej `/javascript/kopie/#krok-a-primitiva-1`
2. Skopíruj hodnotu `/javascript/kopie/#krok-a-primitiva-2`
3. Priraď do b `/javascript/kopie/#krok-a-primitiva-3`
4. Prečítaj a `/javascript/kopie/#krok-a-primitiva-4`
5. Prečítaj b `/javascript/kopie/#krok-a-primitiva-5`

#### Zľava s mutáciou a bez nej

1. Prvý košík `/javascript/kopie/#krok-b-1`
2. Mutujúca zľava `/javascript/kopie/#krok-b-2`
3. Pôvodný košík `/javascript/kopie/#krok-b-3`
4. Druhý košík `/javascript/kopie/#krok-b-4`
5. Nemutujúca zľava `/javascript/kopie/#krok-b-5`
6. Porovnaj odkazy `/javascript/kopie/#krok-b-6`

## Scope a closures

- Cesta: `/javascript/scope/`
- Popis: Kde JavaScript hľadá premennú a prečo funkcia vidí premenné funkcie, v ktorej vznikla
- Tagy: javascript, scope, closure, var, let, const, tdz
- Pojmy (glosar.md): closure, scope, temporal dead zone

### Zhrnutie

- Meno sa hľadá od scope, kde sa používa, smerom von.
- `var` má funkčný scope a pred priradením hodnotu `undefined`.
- `let` a `const` majú blokový scope a pred deklaráciou sú v temporal dead zone.
- Closure je funkcia spolu s väzbou na scope, v ktorom vznikla.

### Scény a kroky

#### Hľadanie zvnútra von

1. Globálny scope `/javascript/scope/#krok-a-1`
2. Volanie funkcie `/javascript/scope/#krok-a-2`
3. Blok if `/javascript/scope/#krok-a-3`
4. Nájdi vek `/javascript/scope/#krok-a-4`
5. Nájdi meno `/javascript/scope/#krok-a-5`
6. Nájdi mesto `/javascript/scope/#krok-a-6`

#### Kedy sa dá premenná čítať

1. Vstup do funkcie `/javascript/scope/#krok-b-1`
2. Čítanie var pred zápisom `/javascript/scope/#krok-b-2`
3. Čítanie let v TDZ `/javascript/scope/#krok-b-3`
4. Inicializácia let `/javascript/scope/#krok-b-4`
5. Blok s var a let `/javascript/scope/#krok-b-5`
6. c po bloku `/javascript/scope/#krok-b-6`
7. d po bloku `/javascript/scope/#krok-b-7`

#### Funkcia a scope, v ktorom vznikla

1. Definícia funkcie `/javascript/scope/#krok-c-1`
2. Volanie vytvorPozdrav `/javascript/scope/#krok-c-2`
3. Vráť vnútornú funkciu `/javascript/scope/#krok-c-3`
4. Zavolaj pozdrav `/javascript/scope/#krok-c-4`
5. Volanie skončilo `/javascript/scope/#krok-c-5`

#### Súkromný stav v closure

1. Prvé počítadlo `/javascript/scope/#krok-d-1`
2. Druhé počítadlo `/javascript/scope/#krok-d-2`
3. a() `/javascript/scope/#krok-d-3`
4. a() znova `/javascript/scope/#krok-d-4`
5. b() `/javascript/scope/#krok-d-5`

#### var a let v cykle

1. Cyklus s var `/javascript/scope/#krok-e-1`
2. Cyklus s let `/javascript/scope/#krok-e-2`
3. Callbacky cyklu var `/javascript/scope/#krok-e-3`
4. Callbacky cyklu let `/javascript/scope/#krok-e-4`

## Event loop

- Cesta: `/javascript/event-loop/`
- Popis: Kam putuje každý kus asynchrónneho kódu a prečo z toho vyjde dané poradie výpisov
- Tagy: javascript, event-loop, microtask, task, web-worker
- Pojmy (glosar.md): event loop, microtask, task

### Zhrnutie

- Skript je prvý task; synchrónny kód sa vykoná celý.
- Po tasku sa vyprázdnia všetky microtasky, aj tie pridané počas vyprázdňovania.
- Potom môže nasledovať vykreslenie a jeden ďalší task.
- Dlhý synchrónny kód zdrží kliknutia aj vykreslenie.
- Web Worker presunie výpočet do iného vlákna.

### Scény a kroky

#### Poradie vykonania: Code 1 · časovač

1. Výpis A `/javascript/event-loop/#krok-a-casovac-1`
2. setTimeout `/javascript/event-loop/#krok-a-casovac-2`
3. Časovač uplynul `/javascript/event-loop/#krok-a-casovac-3`
4. Výpis C `/javascript/event-loop/#krok-a-casovac-4`
5. Skript skončil `/javascript/event-loop/#krok-a-casovac-5`
6. Ďalší task `/javascript/event-loop/#krok-a-casovac-6`

#### Poradie vykonania: Code 2 · Promise

1. Výpis A `/javascript/event-loop/#krok-a-microtask-1`
2. setTimeout `/javascript/event-loop/#krok-a-microtask-2`
3. Promise then `/javascript/event-loop/#krok-a-microtask-3`
4. Časovač uplynul `/javascript/event-loop/#krok-a-microtask-4`
5. Výpis D `/javascript/event-loop/#krok-a-microtask-5`
6. Skript skončil `/javascript/event-loop/#krok-a-microtask-6`
7. Microtasky `/javascript/event-loop/#krok-a-microtask-7`
8. Ďalší task `/javascript/event-loop/#krok-a-microtask-8`

#### Poradie vykonania: Code 3 · queueMicrotask

1. Výpis 1 `/javascript/event-loop/#krok-a-front-1`
2. setTimeout `/javascript/event-loop/#krok-a-front-2`
3. Promise then `/javascript/event-loop/#krok-a-front-3`
4. queueMicrotask `/javascript/event-loop/#krok-a-front-4`
5. Koniec skriptu `/javascript/event-loop/#krok-a-front-5`
6. Prvý microtask `/javascript/event-loop/#krok-a-front-6`
7. Druhý microtask `/javascript/event-loop/#krok-a-front-7`
8. Tretí microtask `/javascript/event-loop/#krok-a-front-8`
9. Ďalší task `/javascript/event-loop/#krok-a-front-9`

## Callback → Promise → async/await

- Cesta: `/javascript/promise-async/`
- Popis: Ten istý asynchrónny postup zapísaný tromi spôsobmi a ako Promise mení stav a posiela hodnoty ďalej
- Tagy: javascript, callback, promise, async, await
- Pojmy (glosar.md): await, callback, Promise

### Zhrnutie

- Callback hell vzniká, keď ďalší krok musí byť zapísaný vo vnútri predošlého.
- Promise je `pending`, `fulfilled` alebo `rejected` a vyrovná sa iba raz.
- `then` posiela návratovú hodnotu ďalej; chyba preskočí články až po `catch`.
- `await` pokračuje v microtasku a chybu zamietnutia vyhodí.
- `all` sa zamietne pri prvej chybe, `race` preberie prvý výsledok. Operácie sa tým nerušia.

### Scény a kroky

#### Tri načítania za sebou

1. Prvé volanie `/javascript/promise-async/#krok-a-1`
2. Druhá úroveň `/javascript/promise-async/#krok-a-2`
3. Tretia úroveň `/javascript/promise-async/#krok-a-3`
4. Výsledok `/javascript/promise-async/#krok-a-4`
5. Ošetrenie chýb `/javascript/promise-async/#krok-a-5`

#### Hodnoty v reťazi

1. Zostavenie reťaze `/javascript/promise-async/#krok-c-1`
2. Hodnota ide ďalej `/javascript/promise-async/#krok-c-2`
3. throw v strede `/javascript/promise-async/#krok-c-3`
4. Preskočený then `/javascript/promise-async/#krok-c-4`
5. catch `/javascript/promise-async/#krok-c-5`
6. Po catch `/javascript/promise-async/#krok-c-6`
7. finally `/javascript/promise-async/#krok-c-7`

#### Čo urobí await

1. Executor `/javascript/promise-async/#krok-d-1`
2. Volanie async funkcie `/javascript/promise-async/#krok-d-2`
3. await `/javascript/promise-async/#krok-d-3`
4. Kód za volaním `/javascript/promise-async/#krok-d-4`
5. Skript skončil `/javascript/promise-async/#krok-d-5`
6. Funkcia pokračuje `/javascript/promise-async/#krok-d-6`

## Fetch, AJAX a Axios

- Cesta: `/javascript/fetch/`
- Popis: Čo sa deje na sieti a v kóde pri načítaní dát a ako sa dáta dostanú do stránky
- Tagy: javascript, fetch, ajax, xhr, jquery, axios, json, xml
- Pojmy (glosar.md): AJAX, JSON

### Zhrnutie

- `fetch` sa splní po hlavičkách, telo čítaš druhým `await`.
- `404` Promise nezamietne. Stav skontroluj cez `res.ok`.
- Bez odpovede sa `fetch` zamietne s `TypeError`.
- Axios predvolene zamietne stavy mimo 2xx a má interceptory.
- JSON je oproti XML kratší a mapuje sa priamo na objekty a polia.

### Scény a kroky

#### Cesta požiadavky: Úspech 200

1. Volanie fetch `/javascript/fetch/#krok-a-ok-1`
2. Prídu hlavičky `/javascript/fetch/#krok-a-ok-2`
3. Kontrola res.ok `/javascript/fetch/#krok-a-ok-3`
4. res.json() `/javascript/fetch/#krok-a-ok-4`
5. Objekt z JSON `/javascript/fetch/#krok-a-ok-5`
6. Vykreslenie `/javascript/fetch/#krok-a-ok-6`

#### Cesta požiadavky: Server vráti 404

1. Volanie fetch `/javascript/fetch/#krok-a-404-1`
2. Príde 404 `/javascript/fetch/#krok-a-404-2`
3. Kontrola res.ok `/javascript/fetch/#krok-a-404-3`
4. Blok catch `/javascript/fetch/#krok-a-404-4`

#### Cesta požiadavky: Bez internetu

1. Volanie fetch `/javascript/fetch/#krok-a-offline-1`
2. Spojenie zlyhá `/javascript/fetch/#krok-a-offline-2`
3. Blok catch `/javascript/fetch/#krok-a-offline-3`
4. Výpis chyby `/javascript/fetch/#krok-a-offline-4`

#### Blokovanie hlavného vlákna

1. send() čaká `/javascript/fetch/#krok-b-1`
2. Klik počas čakania `/javascript/fetch/#krok-b-2`
3. Odpoveď `/javascript/fetch/#krok-b-3`
4. fetch nečaká `/javascript/fetch/#krok-b-4`
5. Klik počas čakania `/javascript/fetch/#krok-b-5`
6. Callback po odpovedi `/javascript/fetch/#krok-b-6`

#### Štyri zápisy: XMLHttpRequest

1. Nový objekt `/javascript/fetch/#krok-c-xhr-1`
2. open `/javascript/fetch/#krok-c-xhr-2`
3. send a hlavičky `/javascript/fetch/#krok-c-xhr-3`
4. Telo `/javascript/fetch/#krok-c-xhr-4`
5. Hotovo `/javascript/fetch/#krok-c-xhr-5`

#### Štyri zápisy: jQuery $.ajax

1. Objekt nastavení `/javascript/fetch/#krok-c-jquery-1`
2. beforeSend `/javascript/fetch/#krok-c-jquery-2`
3. success `/javascript/fetch/#krok-c-jquery-3`
4. complete `/javascript/fetch/#krok-c-jquery-4`
5. Pri 404 `/javascript/fetch/#krok-c-jquery-5`

#### Štyri zápisy: fetch

1. fetch `/javascript/fetch/#krok-c-fetch-1`
2. Kontrola `/javascript/fetch/#krok-c-fetch-2`
3. Dáta `/javascript/fetch/#krok-c-fetch-3`
4. finally `/javascript/fetch/#krok-c-fetch-4`

#### Štyri zápisy: Axios

1. Interceptory `/javascript/fetch/#krok-c-axios-1`
2. Pred odoslaním `/javascript/fetch/#krok-c-axios-2`
3. Odpoveď 200 `/javascript/fetch/#krok-c-axios-3`
4. res.data `/javascript/fetch/#krok-c-axios-4`
5. Pri 404 `/javascript/fetch/#krok-c-axios-5`

## Cookies, localStorage, sessionStorage

- Cesta: `/javascript/uloziska/`
- Popis: Kam sa hodnota zapíše, ako dlho tam vydrží, kto ju vidí a či sa posiela na server
- Tagy: javascript, cookies, localstorage, sessionstorage, storage
- Pojmy (glosar.md): cookie, localStorage, sessionStorage

### Zhrnutie

- `localStorage` a `sessionStorage` ukladajú iba reťazce; objekty prevádzaj cez JSON.
- `sessionStorage` patrí tabu, `localStorage` všetkým tabom pôvodu.
- Cookie sa posiela na server s každou zodpovedajúcou požiadavkou a má limit okolo 4 KB.
- Udalosť `storage` dostanú ostatné taby, nie zapisujúci.
- Zápis do úložiska môže vyhodiť chybu.

### Scény a kroky

#### Zápis a čítanie

1. Kľúč neexistuje `/javascript/uloziska/#krok-a-1`
2. setItem `/javascript/uloziska/#krok-a-2`
3. sessionStorage `/javascript/uloziska/#krok-a-3`
4. key a length `/javascript/uloziska/#krok-a-4`
5. Objekt bez JSON `/javascript/uloziska/#krok-a-5`
6. JSON.stringify `/javascript/uloziska/#krok-a-6`
7. removeItem `/javascript/uloziska/#krok-a-7`
8. Cookie s max-age `/javascript/uloziska/#krok-a-8`
9. Príliš veľká cookie `/javascript/uloziska/#krok-a-9`

#### Hlavička Cookie

1. Dve uloženia `/javascript/uloziska/#krok-b-1`
2. Prvý request `/javascript/uloziska/#krok-b-2`
3. Ďalší request `/javascript/uloziska/#krok-b-3`
4. Mimo Path `/javascript/uloziska/#krok-b-4`
5. Iba ručne `/javascript/uloziska/#krok-b-5`
