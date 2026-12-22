/**
 * Zdroje štyroch únikov pamäte. Panel zobrazuje `setup` a `loop` a ukážka
 * spúšťa presne tieto reťazce: `setup` raz, `loop` pri každom „Spusti 10×“.
 */

/** Druh úniku. */
export type LeakId = "listener" | "interval" | "detached" | "global"

/** Chybný alebo opravený kód. */
export type LeakVariant = "unik" | "oprava"

/** Jeden spustiteľný zdroj. */
export interface LeakSource {
  setup: string
  loop: string
  /** Funkcia, ktorú volá `loop`. */
  fn: string
  /** Meno poľa, ktoré drží odpojené prvky (iba únik `detached`). */
  held?: string
}

/** Kód oboch variantov zobrazený ako jeden súbor. */
export const leakCode = ({ setup, loop }: LeakSource) => `${setup}\n\n${loop}`

/** Počet volaní `fn` v jednom `loop`. */
export const RUNS_PER_LOOP = 10

/** Najviac volaní v jednom okne ukážky; potom treba vynulovať. */
export const MAX_RUNS = 100

const loopOf = (fn: string) => `for (let i = 0; i < ${RUNS_PER_LOOP}; i++)\n  ${fn}();`

const source = (fn: string, setup: string, held?: string): LeakSource => ({
  setup,
  loop: loopOf(fn),
  fn,
  held,
})

/** Zdroje všetkých únikov a ich opráv. */
export const LEAK_SOURCES: Record<LeakId, Record<LeakVariant, LeakSource>> = {
  listener: {
    unik: source("otvorZatvor", `function otvorZatvor() {
  const pole = Array(1000).fill(0);
  function obsluha() {
    pole[0] = window.innerWidth;
  }
  window.addEventListener(
    "resize", obsluha);
  // zatvorenie nič nezruší
}`),
    oprava: source("otvorZatvor", `function otvorZatvor() {
  const pole = Array(1000).fill(0);
  const ac = new AbortController();
  function obsluha() {
    pole[0] = window.innerWidth;
  }
  window.addEventListener("resize",
    obsluha, { signal: ac.signal });
  ac.abort(); // zatvorenie
}`),
  },
  interval: {
    unik: source("spustiZastav", `function spustiZastav() {
  const pole = Array(1000).fill(0);
  const id = setInterval(() => {
    pole[0] = Date.now();
  }, 1000);
  // chýba clearInterval(id)
}`),
    oprava: source("spustiZastav", `function spustiZastav() {
  const pole = Array(1000).fill(0);
  const id = setInterval(() => {
    pole[0] = Date.now();
  }, 1000);
  clearInterval(id); // zastavenie
}`),
  },
  detached: {
    unik: source("pridajOdober", `const odstranene = [];
function pridajOdober() {
  const li =
    document.createElement("li");
  document.body.append(li);
  li.remove();
  odstranene.push(li);
}`, "odstranene"),
    oprava: source("pridajOdober", `const udaje = new WeakMap();
function pridajOdober() {
  const li =
    document.createElement("li");
  udaje.set(li, Date.now());
  document.body.append(li);
  li.remove();
}`),
  },
  global: {
    unik: source("nacitaj", `function nacitaj() {
  // chýba let
  data = Array(1000).fill(0);
}`),
    oprava: source("nacitaj", `"use strict";
function nacitaj() {
  let data = Array(1000).fill(0);
}`),
  },
}
