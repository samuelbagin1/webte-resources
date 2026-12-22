/** Zdroj ukážky `Promise.all` a `Promise.race` podľa zvolených možností. */

/** Kombinátor v ukážke. */
export type Combinator = "all" | "race"

/** Tri paralelné úlohy a ich trvanie v ms. */
export const TASKS = [
  { name: "A", ms: 1200 },
  { name: "B", ms: 600 },
  { name: "C", ms: 1800 },
] as const

/** Kód, ktorý sa zobrazí aj spustí; `failing` je meno úlohy, ktorá zlyhá. */
export function combinatorSource(kind: Combinator, failing?: string): string {
  const calls = TASKS.map(
    ({ name, ms }) => `  uloha("${name}", ${ms}${name === failing ? ", true" : ""}),`
  ).join("\n")
  const value = kind === "all" ? "v.join()" : "v"
  return `function uloha(meno, ms, zlyha) {
  return new Promise((ok, zle) => {
    setTimeout(() => {
      if (zlyha) zle(new Error(meno));
      else ok(meno);
    }, ms);
  });
}

const ulohy = [
${calls}
];

Promise.${kind}(ulohy)
  .then((v) => console.log("then",
    ${value}))
  .catch((e) => console.log("catch",
    e.message));`
}
