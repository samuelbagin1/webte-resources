export const kviz = [
  {
    question: "Obrázok má `float: left`. Čo urobí text za ním?",
    options: ["Začne až pod obrázkom", "Obteká obrázok sprava", "Prekryje obrázok"],
    answer: 1,
    explain: "Obrázok ide k ľavému okraju, text vyplní miesto vedľa neho a pod ním.",
  },
  {
    question: "Odsek má začať až pod plávajúcim obrázkom. Čo mu nastavíš?",
    options: ["`float: none`", "`clear: both`", "`position: relative`"],
    answer: 1,
    explain: "`clear` patrí odseku, nie obrázku. `float: none` na odseku nič nezmení, lebo pláva obrázok.",
  },
  {
    question: "Čo ostane v toku po `position: absolute`?",
    options: ["Prázdne miesto v pôvodnej veľkosti", "Nič, ostatné prvky sa posunú", "Iba margin prvku"],
    answer: 1,
    explain: "Pôvodné miesto si necháva iba `position: relative` (a `sticky`).",
  },
  {
    question: "Čo urobí `position: sticky` s `top: 0` pri posúvaní stránky?",
    options: [
      "Drží prvok v rohu okna od začiatku",
      "Prvok ide s textom, kým nepríde k hornému okraju, potom sa prilepí",
      "Prvok sa meria od najbližšieho pozicovaného predka",
    ],
    answer: 1,
    explain: "Od začiatku sa okna drží `fixed`. Od predka sa meria `absolute`.",
  },
]

export const tahak = `.obrazok { float: left; }          /* text ho obteká sprava */
.odsek { clear: both; }           /* začne až pod obrázkom */
.obal { position: relative; }     /* od tohto rodiča sa meria absolute */
.stitok { position: absolute; top: 0; right: 0; }
.tlacidlo { position: fixed; bottom: 0; } /* drží sa okna */
.menu { position: sticky; top: 0; }       /* prilepí sa hore */`
