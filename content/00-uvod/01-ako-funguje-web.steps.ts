import type { WebLayersDemo } from "@/lib/scenario/web-preview"

const html = `<main>
  <h1>Zoznam úloh</h1>
  <ul id="ulohy">
    <li>Prečítať zadanie</li>
  </ul>
  <button type="button" id="pridat">Pridať</button>
</main>`

export const stranka = {
  html,
  document: `<!doctype html>
<html lang="sk">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Zoznam úloh</title>
  <link rel="stylesheet" href="styly.css">
  <script src="app.js" defer></script>
</head>
<body>
${html}
</body>
</html>`,
  css: `body { margin: 0; padding: 1rem; font: 1rem system-ui; }
main { max-width: 24rem; margin: auto; padding: 1rem;
       border: 1px solid #6b7980; border-radius: .75rem; background: #e5eef5; color: #172936; }
h1 { margin: 0; font-size: 1.25rem; }
ul { padding-inline-start: 1.5rem; }
button { padding: .5rem .85rem; border: 0; border-radius: .35rem;
         background: #244b67; color: white; font: inherit; cursor: pointer; }`,
  js: `const tlacidlo = document.querySelector("#pridat");
const zoznam = document.querySelector("#ulohy");

tlacidlo?.addEventListener("click", () => {
  const uloha = document.createElement("li");
  uloha.textContent = "Úloha " + (zoznam.children.length + 1);
  zoznam.append(uloha);
});`,
  watch: { trigger: "#pridat", items: "#ulohy > li" },
} satisfies WebLayersDemo

export const kviz = [
  {
    question: "Ktorý súbor prehliadač načíta ako prvý?",
    options: ["`styly.css`", "`index.html`", "`app.js`"],
    answer: 1,
    explain:
      "Odkazy na CSS a JavaScript sú zapísané až v HTML, preto ho prehliadač potrebuje najskôr.",
  },
  {
    question: "Čo sa stane, keď vypneš iba CSS?",
    options: [
      "Tlačidlo prestane pridávať položky",
      "Stránka stratí vzhľad, tlačidlo funguje ďalej",
      "Zoznam zmizne",
    ],
    answer: 1,
    explain:
      "CSS určuje iba vzhľad. Zoznam a tlačidlo sú v HTML, kliknutie rieši JavaScript.",
  },
  {
    question: "Ktorá vrstva pridá po kliknutí na „Pridať“ položku do zoznamu?",
    options: ["HTML", "CSS", "JavaScript"],
    answer: 2,
    explain: "JavaScript pripojí obsluhu kliknutia a tá vloží nový prvok `li`.",
  },
]

export const tahak = `<!doctype html>
<html lang="sk">
<head>
  <meta charset="utf-8">
  <title>Zoznam úloh</title>

  <!-- CSS: vzhľad -->
  <link rel="stylesheet" href="styly.css">

  <!-- JavaScript: správanie;
       defer ho spustí až po načítaní HTML -->
  <script src="app.js" defer></script>
</head>
<body>
  <!-- HTML: štruktúra a obsah -->
  <h1>Zoznam úloh</h1>
  <ul id="ulohy"></ul>
  <button type="button" id="pridat">
    Pridať
  </button>
</body>
</html>`
