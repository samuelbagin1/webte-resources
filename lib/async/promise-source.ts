/** Zdroj karty stavu Promise. Panel ho zobrazuje a stránka ho spúšťa. */
export const PROMISE_SOURCE = `let resolve, reject;
const p = new Promise((ok, zle) => {
  resolve = ok;
  reject = zle;
});

p.then((v) => console.log("then", v))
  .catch((e) => console.log("catch",
    e.message))
  .finally(() =>
    console.log("finally"));`
