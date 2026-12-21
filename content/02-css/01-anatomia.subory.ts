/** Tri spôsoby pripojenia CSS. */
export const pripojenie = [
  {
    id: "inline",
    label: "inline",
    note: "CSS je v atribúte `style` priamo na prvku. Platí iba pre tento prvok. **1 súbor, 1 požiadavka.**",
    files: [
      {
        name: "index.html",
        lang: "html" as const,
        code: `<p style="color: blue">Text odseku</p>`,
      },
    ],
  },
  {
    id: "interny",
    label: "interný",
    note: "CSS je v značke `<style>` v hlavičke dokumentu. Platí pre celú túto stránku. **1 súbor, 1 požiadavka.**",
    files: [
      {
        name: "index.html",
        lang: "html" as const,
        code: `<head>
  <style>
    p { color: blue; }
  </style>
</head>
<body>
  <p>Text odseku</p>
</body>`,
      },
    ],
  },
  {
    id: "externy",
    label: "externý",
    note: "CSS je v samostatnom súbore, ktorý pripojí `<link>`. Ten istý súbor môžu použiť všetky stránky. **2 súbory, 2 požiadavky.**",
    files: [
      {
        name: "index.html",
        lang: "html" as const,
        code: `<head>
  <link rel="stylesheet" href="styly.css">
</head>
<body>
  <p>Text odseku</p>
</body>`,
      },
      { name: "styly.css", lang: "css" as const, code: `p { color: blue; }` },
    ],
  },
]
