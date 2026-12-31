<!-- Generované príkazom `npm run docs` z content/ (scripts/build-skill.mjs). Neupravuj ručne. -->

# JavaScript

## Kópie a referencie

- Cesta: `/javascript/kopie/`
- Popis: Čo sa pri priradení a kopírovaní skopíruje, hodnota alebo odkaz na ten istý objekt
- Tagy: javascript, referencie, kopia, const, structuredClone
- Pojmy (glosar.md): hlboká kópia, plytká kópia, prototyp, referencia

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

#### Poradie vykonania: Code 1 · Promise

1. Výpis A `/javascript/event-loop/#krok-a-microtask-1`
2. setTimeout `/javascript/event-loop/#krok-a-microtask-2`
3. Promise then `/javascript/event-loop/#krok-a-microtask-3`
4. Časovač uplynul `/javascript/event-loop/#krok-a-microtask-4`
5. Výpis D `/javascript/event-loop/#krok-a-microtask-5`
6. Skript skončil `/javascript/event-loop/#krok-a-microtask-6`
7. Microtasky `/javascript/event-loop/#krok-a-microtask-7`
8. Ďalší task `/javascript/event-loop/#krok-a-microtask-8`

#### Poradie vykonania: Code 2 · queueMicrotask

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
- `async` funkcia vždy vráti Promise.
- `await` pokračuje v microtasku a chybu zamietnutia vyhodí.

### Scény a kroky

#### Tri načítania za sebou

1. Prvé volanie `/javascript/promise-async/#krok-a-1`
2. Druhá úroveň `/javascript/promise-async/#krok-a-2`
3. Tretia úroveň `/javascript/promise-async/#krok-a-3`
4. Výsledok `/javascript/promise-async/#krok-a-4`
5. Ošetrenie chýb `/javascript/promise-async/#krok-a-5`

#### Čo urobí await

1. Volanie async funkcie `/javascript/promise-async/#krok-c-1`
2. await `/javascript/promise-async/#krok-c-2`
3. Kód za volaním `/javascript/promise-async/#krok-c-3`
4. Vlákno je voľné `/javascript/promise-async/#krok-c-4`
5. Časovač uplynul `/javascript/promise-async/#krok-c-5`
6. resolve `/javascript/promise-async/#krok-c-6`
7. Funkcia pokračuje `/javascript/promise-async/#krok-c-7`

## Fetch, AJAX a Axios

- Cesta: `/javascript/fetch/`
- Popis: Čo sa deje na sieti a v kóde pri načítaní dát a ako sa dáta dostanú do stránky
- Tagy: javascript, fetch, ajax, xhr, jquery, axios, json, xml
- Pojmy (glosar.md): AJAX, HTTP odpoveď, HTTP požiadavka, JSON

### Zhrnutie

- `fetch` sa splní po hlavičkách, telo čítaš druhým `await`.
- `404` Promise nezamietne. Stav skontroluj cez `res.ok`.
- Bez odpovede sa `fetch` zamietne s `TypeError`.
- Axios predvolene zamietne stavy mimo 2xx a dáta vráti hotové v `res.data`.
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

#### XHR, jQuery a Axios: XMLHttpRequest

1. Odoslanie `/javascript/fetch/#krok-b-xhr-1`
2. Príde odpoveď `/javascript/fetch/#krok-b-xhr-2`
3. Spracovanie dát `/javascript/fetch/#krok-b-xhr-3`
4. Vykreslenie `/javascript/fetch/#krok-b-xhr-4`

#### XHR, jQuery a Axios: jQuery $.ajax

1. Odoslanie `/javascript/fetch/#krok-b-ajax-1`
2. Príde odpoveď `/javascript/fetch/#krok-b-ajax-2`
3. Spracovanie dát `/javascript/fetch/#krok-b-ajax-3`
4. Vykreslenie `/javascript/fetch/#krok-b-ajax-4`

#### XHR, jQuery a Axios: Axios

1. Odoslanie `/javascript/fetch/#krok-b-axios-1`
2. Príde odpoveď `/javascript/fetch/#krok-b-axios-2`
3. Spracovanie dát `/javascript/fetch/#krok-b-axios-3`
4. Vykreslenie `/javascript/fetch/#krok-b-axios-4`

## Cookies, localStorage, sessionStorage

- Cesta: `/javascript/uloziska/`
- Popis: Kam sa hodnota zapíše, ako dlho tam vydrží, kto ju vidí a či sa posiela na server
- Tagy: javascript, cookies, localstorage, sessionstorage, storage
- Pojmy (glosar.md): cookie, localStorage, sessionStorage

### Zhrnutie

- `localStorage` a `sessionStorage` ukladajú iba reťazce; objekty prevádzaj cez JSON.
- `sessionStorage` patrí tabu, `localStorage` všetkým tabom pôvodu.
- Cookie sa posiela na server s každou zodpovedajúcou požiadavkou a má limit okolo 4 KB.
- Zápis do úložiska môže vyhodiť chybu.

### Scény a kroky

#### Zápis a čítanie: localStorage

1. Zápis `/javascript/uloziska/#krok-a-local-1`
2. Čítanie `/javascript/uloziska/#krok-a-local-2`
3. Objekt bez JSON `/javascript/uloziska/#krok-a-local-3`
4. JSON.stringify `/javascript/uloziska/#krok-a-local-4`
5. JSON.parse `/javascript/uloziska/#krok-a-local-5`
6. Zmazanie `/javascript/uloziska/#krok-a-local-6`

#### Zápis a čítanie: sessionStorage

1. Zápis `/javascript/uloziska/#krok-a-session-1`
2. Čítanie `/javascript/uloziska/#krok-a-session-2`
3. Objekt cez JSON `/javascript/uloziska/#krok-a-session-3`
4. JSON.parse `/javascript/uloziska/#krok-a-session-4`
5. Zmazanie `/javascript/uloziska/#krok-a-session-5`

#### Zápis a čítanie: Cookie

1. Zápis `/javascript/uloziska/#krok-a-cookie-1`
2. Čítanie `/javascript/uloziska/#krok-a-cookie-2`
3. Zmena `/javascript/uloziska/#krok-a-cookie-3`
4. Objekt cez JSON `/javascript/uloziska/#krok-a-cookie-4`
5. JSON.parse `/javascript/uloziska/#krok-a-cookie-5`
6. Zmazanie `/javascript/uloziska/#krok-a-cookie-6`
