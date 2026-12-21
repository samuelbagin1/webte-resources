/** Výzvy selektorového golfu: `solution` určuje cieľ aj dĺžku pre hviezdičku. */
export const golf = [
  {
    task: "Vyber všetky položky s triedou `cena`.",
    solution: ".cena",
  },
  {
    task: "Vyber priame položky zoznamu `#ovocie`, bez vnorených.",
    solution: "#ovocie>li",
  },
  {
    task: "Vyber iba položky s atribútom `data-akcia` v zozname zeleniny.",
    solution: "[data-akcia]",
  },
  {
    task: "Vyber prvý odsek za každým nadpisom `h2`.",
    solution: "h2+p",
  },
  {
    task: "Vyber všetky položky zoznamu `.zoznam` okrem vypredanej.",
    solution: ".zoznam li:not(.vypredane)",
  },
]
