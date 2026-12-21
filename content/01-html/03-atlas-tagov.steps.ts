export const tip = {
  question:
    "Text potrebuje vyjadriť, že je dôležitý. Ktorý zápis to povie aj čítačke obrazovky a vyhľadávaču?",
  options: ["`<b>`", "`<strong>`", '`<span style="font-weight: bold">`'],
  answer: 1,
}

export const kviz = [
  {
    question:
      "„Formulár musíte **odoslať** do piatku.“ Ktorý tag patrí na zvýraznené slovo, ak je dôležité?",
    options: ["`strong`", "`em`", "`mark`", "`cite`"],
    answer: 0,
    explain: "`strong` vyjadruje dôležitosť.",
  },
  {
    question:
      "„Ja som to **neurobil**.“ Dôraz na slove mení zmysel vety. Ktorý tag?",
    options: ["`i`", "`em`", "`strong`", "`mark`"],
    answer: 1,
    explain: "`em` je dôraz v reči.",
  },
  {
    question: "Vyhľadávanie zvýrazní v texte hľadané slovo. Ktorý tag?",
    options: ["`strong`", "`em`", "`mark`", "`kbd`"],
    answer: 2,
  },
  {
    question: "„Stlač **Enter**.“ Ktorý tag?",
    options: ["`code`", "`kbd`", "`cite`", "`em`"],
    answer: 1,
    explain: "`kbd` označuje vstup používateľa.",
  },
  {
    question: "„Vlastnosť **display** mení tok prvku.“ Ktorý tag?",
    options: ["`code`", "`kbd`", "`mark`", "`cite`"],
    answer: 0,
  },
]

export const tahak = `<p><strong>dôležité</strong> <em>dôraz</em> <mark>zvýraznené</mark></p>
<p><code>kód</code> <kbd>Tab</kbd> <cite>Názov diela</cite></p>
<a href="https://example.com/">absolútna adresa</a>
<a href="../img/logo.png">relatívna adresa o priečinok vyššie</a>
<img src="foto.jpg" alt="Popis obrázka" width="300" height="200">`
