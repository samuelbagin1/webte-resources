export const kviz = [
  {
    question: "Po ktorej osi zarovnáva `justify-content`?",
    options: ["Vždy vodorovne", "Po hlavnej osi", "Po priečnej osi"],
    answer: 1,
    explain: "Hlavnú os určuje `flex-direction`.",
  },
  {
    question: "Čo znamená skratka `flex: 1`?",
    options: ["`flex: 1 1 auto`", "`flex: 1 1 0%`", "`flex: 0 1 1px`"],
    answer: 1,
    explain: "Pri nulovej východiskovej veľkosti sa delí celé miesto, nie iba zvyšok.",
  },
  {
    question: "Ktorá deklarácia odsunie poslednú položku riadku úplne doprava?",
    options: ["`align-self: flex-end`", "`margin-left: auto`", "`float: right`"],
    answer: 1,
    explain: "Automatický margin pohltí voľné miesto. `float` sa na flex položky neuplatní.",
  },
  {
    question: "Kontajner nemá `flex-wrap`. Čo spravia položky, ktoré sa nezmestia?",
    options: [
      "Zalomia sa do ďalšieho riadku",
      "Zmenšia sa, najviac po šírku najdlhšieho obsahu",
      "Skryjú sa",
    ],
    answer: 1,
    explain: "`flex-shrink` je 1 a `min-width: auto` nedovolí zmenšiť pod min-content.",
  },
]

export const tahak = `.lista {
  display: flex;
  flex-direction: row;            /* hlavná os */
  flex-wrap: wrap;                /* zalamovanie */
  justify-content: space-between; /* hlavná os */
  align-items: center;            /* priečna os */
  gap: 16px;
}
.polozka { flex: 1; }             /* 1 1 0% */
.kontakt { margin-left: auto; }`
