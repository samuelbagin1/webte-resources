export const anatomyFixture = {
  selector: "p",
  declarations: [
    { prop: "color", value: "blue" },
    { prop: "font-size", value: "120%" },
  ],
}

export const fileTabsFixture = {
  label: "Ukážka súborov",
  tabs: [
    {
      id: "html",
      label: "index.html",
      note: "Jeden súbor.",
      files: [
        { name: "index.html", lang: "html" as const, code: "<p>Text</p>" },
      ],
    },
    {
      id: "css",
      label: "styly.css",
      note: "Štýly v samostatnom súbore.",
      files: [
        { name: "styly.css", lang: "css" as const, code: "p { color: blue; }" },
      ],
    },
  ],
}

export const generatedCssFixture = {
  html: `<p class="text-blue-700 text-red-700">1. odsek</p>
<p class="text-red-700 text-blue-700">2. odsek</p>
<p class="text-red-700 text-blue-700!">3. odsek</p>`,
  notes: [
    { selector: ".text-red-700", text: "vyhráva v odsekoch 1 a 2" },
    { selector: ".text-blue-700\\!", text: "vyhráva v odseku 3" },
  ],
}

export const golfFixture = {
  html: `<ul>
  <li class="cena">Jablko</li>
  <li>Hruška</li>
</ul>`,
  challenges: [
    { task: "Vyber položku s triedou `cena`.", solution: ".cena" },
    { task: "Vyber všetky položky.", solution: "li" },
  ],
}
