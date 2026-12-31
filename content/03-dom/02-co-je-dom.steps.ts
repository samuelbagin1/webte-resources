import { domOverview } from "@/lib/scenario/dom-overview"

export const prehlad = domOverview(`<html lang="sk">
  <head>
    <title>Rozvrh</title>
  </head>
  <body>
    <!-- dni -->
    <table>
      <tbody>
        <tr>
          <th>Po</th>
          <td>WEBTE</td>
        </tr>
        <tr>
          <th>Ut</th>
          <td>MATE</td>
        </tr>
      </tbody>
    </table>
  </body>
</html>`)

export const kviz = [
  { question: "Ktorý prvok je v grafe rodičom riadkov `tr`?", options: ["`tbody`", "`table`", "`body`"], answer: 0, explain: "Riadky sú v zdroji vnorené v `tbody`, preto sú v strome jeho deťmi." },
  { question: "Je komentár `<!-- dni -->` uzlom stromu?", options: ["Áno, má vlastný uzol", "Nie, prehliadač ho zahodí"], answer: 0, explain: "Uzlom je prvok, text aj komentár. Komentár sa iba nevykreslí na stránke." },
  { question: "Čo z toho nie je uzol dokumentu?", options: ["`window.location`", "Text `Po`", "Prvok `title`"], answer: 0, explain: "`location` je vlastnosť objektu `window`. Text aj prvok `title` sú uzly dokumentu." },
]

export const tahak = `document.documentElement // <html>
document.head, document.body
// strom späť ako text HTML
document.documentElement.outerHTML`
