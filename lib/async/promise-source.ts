/** Zdroje ukážky Promise. Panel ich zobrazuje a stránka ich spúšťa. */

/** Ako načítanie dopadne. */
export type PromiseOutcome = "ok" | "fail"

/** Posledný výpis v oboch prípadoch. */
export const PROMISE_END = "koniec"

const source = (settle: string) => `const nacitaj = (h) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      ${settle}
    }, 1000);
  });

const p = nacitaj("Anna");
p.then((meno) => console.log(meno))
  .catch((e) => console.log(e.message))
  .finally(() => console.log("${PROMISE_END}"));`

/** Zdroje sa líšia iba riadkom, ktorý Promise vyrovná. */
export const PROMISE_SOURCE: Record<PromiseOutcome, string> = {
  ok: source("resolve(h);"),
  fail: source('reject(new Error("chyba"));'),
}
