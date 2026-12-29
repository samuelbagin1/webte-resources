/** Zdroje ukážky zamrznutého vlákna. Panel ich zobrazuje a stránka ich spúšťa. */

/** Spôsob vykonania toho istého výpočtu. */
export type FreezeMode = "block" | "chunks" | "worker"

/** `id` skutočného tlačidla ukážky, na ktoré zdroj pripojí obsluhu. */
export const CLICK_ID = "klikni"
/** Posledný výpis každého spôsobu; znamená koniec výpočtu. */
export const DONE = "hotovo"

const CLICK = `const button =
  document.querySelector("#${CLICK_ID}");
button.addEventListener("click", () => {
  console.log("klik");
});
`

const WORK = `function pocitaj(ms) {
  const koniec = performance.now() + ms;
  while (performance.now() < koniec) {}
}
`

/** Kód hlavného vlákna pre každý spôsob; výpočet trvá 2 s. */
export const FREEZE_SOURCE: Record<FreezeMode, string> = {
  block: `${CLICK}
${WORK}
pocitaj(2000);
console.log("hotovo");`,
  chunks: `${CLICK}
${WORK}
function poKuskoch(ms) {
  pocitaj(10);
  if (ms <= 10) {
    console.log("hotovo");
    return;
  }
  setTimeout(poKuskoch, 0, ms - 10);
}

poKuskoch(2000);`,
  worker: `${CLICK}
const worker = new Worker("worker.js");

worker.onmessage = (udalost) => {
  console.log(udalost.data);
  worker.terminate();
};
worker.postMessage(2000);`,
}

/** Obsah súboru `worker.js`; beží vo vlastnom vlákne. */
export const WORKER_SOURCE = `onmessage = (udalost) => {
  const koniec =
    performance.now() + udalost.data;
  while (performance.now() < koniec) {}
  postMessage("hotovo");
};`
