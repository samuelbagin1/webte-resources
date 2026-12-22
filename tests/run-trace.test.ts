import { describe, expect, it } from "vitest"

import type { TraceData } from "@/lib/scenario/trace"
import { runTrace } from "@/lib/trace/run-trace"

/** Výpisy behu v poradí. */
const run = (source: string) =>
  runTrace({ source } as TraceData, false).console.map((o) => o.text).join(" ")

describe("poradie behu ako v prehliadači", () => {
  it("microtasky a vnorené microtasky predbehnú časovač", () => {
    expect(
      run(`setTimeout(() => console.log("t"), 0);
Promise.resolve().then(() => {
  console.log("m1");
  Promise.resolve().then(() => console.log("m3"));
  queueMicrotask(() => console.log("m4"));
});
queueMicrotask(() => console.log("m2"));
console.log("s");`)
    ).toBe("s m1 m2 m3 m4 t")
  })

  it("po každom tasku sa vyprázdnia microtasky", () => {
    expect(
      run(`setTimeout(() => {
  console.log("t1");
  queueMicrotask(() => console.log("m1"));
  setTimeout(() => console.log("t3"));
}, 0);
setTimeout(() => {
  console.log("t2");
  Promise.resolve().then(() => console.log("m2"));
}, 0);`)
    ).toBe("t1 m1 t2 m2 t3")
  })

  it("časovače idú podľa času, pri zhode podľa naplánovania, aj vnorené", () => {
    expect(
      run(`setTimeout(() => console.log("c"), 20);
setTimeout(() => {
  console.log("a");
  setTimeout(() => console.log("d"), 30);
  setTimeout(() => console.log("b"), 5);
}, 10);
setTimeout(() => console.log("c2"), 20);`)
    ).toBe("a b c c2 d")
  })

  it("async funkcie, await splneného Promise a then po vyrovnaní sú asynchrónne", () => {
    expect(
      run(`const p = Promise.resolve("v");
async function f() {
  console.log("1");
  await p;
  console.log("3");
  await new Promise((r) => setTimeout(r, 5));
  console.log("6");
}
f();
p.then(() => console.log("4"));
setTimeout(() => console.log("5"), 0);
console.log("2");`)
    ).toBe("1 2 3 4 5 6")
  })

  it("funkcia odovzdaná priamo do then beží vo fronte kontextu", () => {
    expect(
      run(`setTimeout(console.log, 0, );
Promise.resolve("m").then(console.log);
console.log("s");`).startsWith("s m")
    ).toBe(true)
  })

  it("zaznamenávanie callbackov nemení poradie", () => {
    const source = `Promise.resolve(1).then((v) => v).finally(() => console.log("f")).then((v) => console.log(v));
Promise.resolve().then(() => console.log("a")).then(() => console.log("b")).then(() => console.log("c"));`
    const texts = (record: boolean) => runTrace({ source } as TraceData, false, record).console.map((o) => o.text)
    expect(texts(true)).toEqual(texts(false))
  })

  it("nekonečné plánovanie skončí chybou v ohraničenom čase", () => {
    expect(() => run("function f() { setTimeout(f) }\nf()")).toThrow("taskov")
    expect(() => run("function f() { queueMicrotask(f) }\nf()")).toThrow(/timed out/)
    expect(() => run("while (true) {}")).toThrow(/timed out/)
  })

  it("chyba v časovači a v queueMicrotask sa neprehltne", () => {
    expect(() => run('setTimeout(() => { throw new Error("t") })')).toThrow("t")
    expect(() => run('queueMicrotask(() => { throw new Error("m") })')).toThrow("m")
  })
})
